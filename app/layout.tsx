import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NaveedX — Learn Beyond Limits",
  description:
    "AI-powered Computer Science study hub, flashcards, quizzes, and board-pattern paper generator for BISE Lahore (ICS, FA-IT) and PBTE (DIT).",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#0f766e",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
