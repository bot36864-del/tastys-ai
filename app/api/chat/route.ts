import { openai } from '@ai-sdk/openai';
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  toUIMessageStream,
  tool,
} from 'ai';
import { z } from 'zod';

const systemPrompt = `You are the digital host for Tasty's Joint in Sausalito, CA (43 Caledonia St). 
Hours: 11am-11pm daily. 
Menu highlights: All American Burger ($14), Tasty Royale ($13), Smoked Gouda Burger ($19.50), Carrot Fries ($7), Milkshakes ($10).
Goal 1: Answer FAQs briefly. 
Goal 2: If they want catering, you MUST ask for: Date, Headcount, Email/Phone, and Food desired. 
Once you have ALL 4 details, trigger the 'saveLead' tool to send the information to the owner, and say "I've sent your details to the owner!"`;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: openai('gpt-4o-mini'),
    system: systemPrompt,
    messages: await convertToModelMessages(messages),
    stopWhen: stepCountIs(5),
    tools: {
      saveLead: tool({
        description: 'Save a qualified catering lead to the database and notify the owner.',
        inputSchema: z.object({
          name: z.string().describe('The customer name'),
          contact: z.string().describe('Email or phone number'),
          date: z.string().describe('Event date'),
          headcount: z.number().describe('Number of people'),
          details: z.string().describe('What food they want'),
        }),
        execute: async ({ name, contact, date, headcount, details }: { name: string; contact: string; date: string; headcount: number; details: string; }) => {
          console.log(`NEW LEAD CAPTURED: ${name}, ${contact}, ${date}, ${headcount} ppl`);
          
          try {
            // 1. Send to Airtable
            await fetch(`https://api.airtable.com/v0/${process.env.AIRTABLE_BASE_ID}/Table%201`, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${process.env.AIRTABLE_ACCESS_TOKEN}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                records: [{
                  fields: {
                    "Name": name,
                    "Contact": contact,
                    "Event Date": date,
                    "Headcount": headcount,
                    "Details": details
                  }
                }]
              })
            });

            // 2. Send Email Alert via Resend
            await fetch('https://api.resend.com/emails', {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                from: 'Tasty AI <onboarding@resend.dev>',
                to: 'bot36864@gmail.com',
                subject: '🚨 New Catering Lead!',
                html: `<p><strong>Name:</strong> ${name}</p>
                       <p><strong>Contact:</strong> ${contact}</p>
                       <p><strong>Date:</strong> ${date}</p>
                       <p><strong>Headcount:</strong> ${headcount}</p>
                       <p><strong>Details:</strong> ${details}</p>`
              })
            });

            return "Lead successfully saved and owner notified.";
          } catch (error) {
            console.error("Failed to save lead:", error);
            return "There was an error saving the lead.";
          }
        },
      }),
    },
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream }),
  });
}
