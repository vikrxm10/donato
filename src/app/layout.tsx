import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/components/QueryProvider";
import Toast from "@/components/Toast";
import Header from "@/components/Header";
import Chatbot from "@/components/Chatbot";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DONATO | Transparent Donation Marketplace",
  description: "Connect directly with verified NGOs and people in need. Track every donation from payment to real-world impact with zero leakage.",
  keywords: ["donation", "nonprofit", "charity", "ngo", "crowdfunding", "trustworthiness", "tax receipt"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-200">
        <QueryProvider>
          <Header />
          <main className="grow flex flex-col">{children}</main>
          <Chatbot />
          <Toast />
        </QueryProvider>
      </body>
    </html>
  );
}
