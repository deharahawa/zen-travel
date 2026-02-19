import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: '%s | ZenTravel',
    default: 'ZenTravel | Your Dynamic Itinerary',
  },
  description: "AI-powered, collaborative travel planner that adapts to your vibe.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ZenTravel",
  },
  openGraph: {
    title: 'ZenTravel',
    description: 'AI-powered, collaborative travel planner that adapts to your vibe.',
    url: 'https://zen-travel.vercel.app', // Placeholder
    siteName: 'ZenTravel',
    locale: 'en_US',
    type: 'website',
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false, 
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
