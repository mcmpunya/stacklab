import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "StackLab — Build a Todo App with Next.js, Prisma & PostgreSQL",
  description:
    "An interactive, step-by-step course where you build a real full-stack todo app with Next.js, PostgreSQL, and Prisma.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
