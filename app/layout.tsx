import type { Metadata } from "next";
import { Bowlby_One_SC, DM_Sans } from "next/font/google";
import "./globals.css";

const displayFont = Bowlby_One_SC({
  weight: "400",
  variable: "--font-display",
  subsets: ["latin"],
});

const bodyFont = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tasty's Joint AI Assistant",
  description: "Functional demo of a custom AI operating system for Tasty's Joint.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
