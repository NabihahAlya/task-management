import type { Metadata } from "next";
import { Lexend } from "next/font/google";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-family-base",
});

export const metadata: Metadata = {
  title: "Task Management",
  description: "Aplikasi web fullstack untuk manajemen proyek dan tugas tim.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${lexend.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}

