import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "TerraLive · Real-Scene Earth Learning & Travel",
  description: "Explore Earth in stunning 3D. Discover attractions, plan your travels, and learn about our planet through an interactive globe visualization.",
  keywords: ["Earth", "3D Globe", "Travel", "Tourism", "Geography", "Interactive", "Three.js", "React"],
  authors: [{ name: "TerraLive Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "TerraLive · Real-Scene Earth Learning & Travel",
    description: "Explore Earth in stunning 3D. Discover attractions, plan your travels, and learn about our planet.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TerraLive · Real-Scene Earth Learning & Travel",
    description: "Explore Earth in stunning 3D. Discover attractions, plan your travels, and learn about our planet.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#000510",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#000510] text-white overflow-hidden`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
