'use client';

import { useChat } from '@ai-sdk/react';
import { useState, useRef, useEffect } from 'react';

function messageText(message: { parts?: Array<{ type: string; text?: string }> }) {
  return message.parts?.filter((part) => part.type === 'text').map((part) => part.text).join('') ?? '';
}

export default function Chat() {
  const [input, setInput] = useState('');
  const { messages, sendMessage, status } = useChat();
  const isBusy = status === 'submitted' || status === 'streaming';
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="paper-texture min-h-screen flex flex-col md:flex-row">
      <aside className="relative hidden overflow-hidden bg-[#24211d] text-[#fff8ea] md:flex md:w-[46%] md:flex-col md:justify-between md:p-12 lg:p-16">
        <div className="absolute -right-24 top-20 h-72 w-72 rounded-full border-[28px] border-[#e8482e] opacity-90" />
        <div className="absolute -bottom-20 -left-16 h-72 w-72 rounded-full border-[28px] border-[#f5bd3f]" />
        <div className="relative z-10 flex items-center justify-between text-xs font-bold uppercase tracking-[0.22em] text-[#f5bd3f]">
          <span>Tasty&apos;s Joint</span>
          <span>Sausalito, CA</span>
        </div>

        <div className="relative z-10 max-w-xl py-10">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.28em] text-[#e8482e]">Good food. Good people.</p>
          <h1 className="display-font text-6xl leading-[0.92] text-[#fff8ea] lg:text-8xl">
            Tasty&apos;s<br /><span className="text-[#f5bd3f]">Joint.</span>
          </h1>
          <p className="mt-8 max-w-md text-lg leading-relaxed text-[#d9cdbb]">
            Your neighborhood burger joint, now with a digital host. Ask about the menu, hours, or your next catering spread.
          </p>
          <div className="mt-10 flex flex-wrap gap-3 text-xs font-bold uppercase tracking-[0.16em]">
            <span className="border border-[#fff8ea]/30 px-4 py-2">Burgers</span>
            <span className="border border-[#fff8ea]/30 px-4 py-2">Shakes</span>
            <span className="border border-[#fff8ea]/30 px-4 py-2">Catering</span>
          </div>
        </div>

        <div className="relative z-10 grid grid-cols-[1fr_112px] items-end gap-6">
          <p className="text-xs leading-relaxed text-[#b9ad9e]">Open daily<br /><strong className="text-[#fff8ea]">11 AM — 11 PM</strong><br />43 Caledonia St.</p>
          <div className="photo-grain h-32 rotate-3 border-[6px] border-[#fff8ea] bg-[#e8482e] shadow-[8px_8px_0_#e8482e]">
            <img src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=85" alt="A stacked cheeseburger" className="h-full w-full object-cover" />
          </div>
        </div>
      </aside>

      <main className="relative flex h-[100dvh] w-full flex-1 flex-col overflow-hidden bg-[#fff8ea] md:max-w-2xl md:border-l-4 md:border-[#24211d]">
        <div className="flex items-center justify-between border-b-4 border-[#24211d] bg-[#f5bd3f] px-5 py-4 md:hidden">
          <h1 className="display-font text-xl">Tasty&apos;s Joint</h1>
          <span className="text-[10px] font-bold uppercase tracking-[0.16em]">AI host</span>
        </div>

        <div className="menu-dots flex items-center justify-between border-b-2 border-[#24211d] px-6 py-4">
          <div>
            <p className="display-font text-lg leading-none">Ask away.</p>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.12em] text-[#728476]">Your digital host is ready</p>
          </div>
          <div className="hidden rounded-full bg-[#e8482e] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#fff8ea] sm:block">Open today 11—11</div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto bg-[#fff8ea] p-4 scroll-smooth md:p-7">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center space-y-5 text-center">
              <div className="photo-grain h-36 w-36 rotate-[-4deg] border-8 border-[#24211d] bg-[#e8482e] shadow-[10px_10px_0_#f5bd3f]">
                <img src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=500&q=85" alt="Warm restaurant dining room" className="h-full w-full object-cover" />
              </div>
              <div>
                <h3 className="display-font text-3xl text-[#24211d]">Hey, hungry?</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-[#728476]">
                  Ask me about burgers, today&apos;s hours, or catering your next big event.
                </p>
              </div>
            </div>
          ) : null}

          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] border-2 border-[#24211d] px-5 py-3.5 text-[15px] leading-relaxed shadow-[4px_4px_0_#24211d] ${
                m.role === 'user'
                  ? 'bg-[#e8482e] text-[#fff8ea]'
                  : 'bg-[#f5bd3f] text-[#24211d]'
              }`}>
                {messageText(m)}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="z-10 border-t-4 border-[#24211d] bg-[#f4ead7] p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const text = input.trim();
              if (!text || isBusy) return;
              sendMessage({ text });
              setInput('');
            }}
            className="relative flex items-center max-w-xl mx-auto"
          >
            <input
              name="prompt"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="What can we get you?"
              className="w-full border-2 border-[#24211d] bg-[#fff8ea] py-4 pl-5 pr-14 text-[#24211d] shadow-[4px_4px_0_#24211d] outline-none transition focus:bg-white focus:shadow-[2px_2px_0_#24211d]"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={isBusy || !input.trim()}
              aria-label="Send message"
              className="absolute right-2 bg-[#e8482e] p-3 text-[#fff8ea] transition hover:bg-[#24211d] disabled:opacity-40 active:translate-y-0.5"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94l16.5-8.25a.75.75 0 000-1.356l-16.5-8.25z" />
              </svg>
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
