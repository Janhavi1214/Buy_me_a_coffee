import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "The Praise Board — Buy Ifeoma a Coffee",
  description:
    "Support Ifeoma's open-source bus timetable site. Send a tip with a note and see it on the live wall of supporters — decentralized, no middleman.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${nunito.variable} h-full antialiased dark`}>
      <body className="min-h-full flex flex-col bg-[#0C0705]">{children}</body>
    </html>
  );
}
