import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Architecture Concierge & Project Estimator | Cynbit Technologies",
  description:
    "Interactive project scope estimator, AI architecture concierge, and technical blueprint generator for Cynbit Technologies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="min-h-screen antialiased selection:bg-[#0d5c63] selection:text-white">
        {children}
      </body>
    </html>
  );
}
