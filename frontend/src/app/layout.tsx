import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aurelia Estates | LeadPulse Luxury Real Estate Intelligence",
  description:
    "Bespoke Luxury Real Estate Portfolio, Predictive Buyer Intent Engine & Gemini AI Concierge",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-background text-foreground antialiased min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}
