import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { OfflineBanner } from "@/components/OfflineBanner";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#1e5a22",
};

export const metadata: Metadata = {
  title: "Kisan Saathi — Digital Farming Companion | किसान साथी",
  description: "Digital farming companion for Indian farmers: AI advice, weather advisories, crop scanning, affordable technology discovery, and farm economics.",
  keywords: ["farming", "agriculture", "kisan", "crop disease", "weather advisory", "solar pump", "drip irrigation", "India"],
  authors: [{ name: "Kisan Saathi Team" }],
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="icon" href="/favicon.ico" sizes="any" />
      </head>
      <body className="min-h-full flex flex-col bg-[#fbfbf9] text-[#1c261e] antialiased">
        <LanguageProvider>
          <AuthProvider>
            <OfflineBanner />
            <Suspense fallback={<header className="h-16 bg-white border-b border-neutral-200" />}>
              <Navigation />
            </Suspense>
            <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
              {children}
            </main>
            <Footer />
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
