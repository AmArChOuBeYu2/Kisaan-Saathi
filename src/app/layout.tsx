import type { Metadata, Viewport } from "next";
import "./globals.css";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { OfflineBanner } from "@/components/OfflineBanner";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#1E4D2B",
};

export const metadata: Metadata = {
  title: "Kisan Saathi — Digital Farming Companion | किसान साथी",
  description: "Digital farming companion for Indian farmers: AI advice, weather advisories, crop scanning, affordable technology discovery, and farm economics.",
  keywords: ["farming", "agriculture", "kisan", "crop disease", "weather advisory", "solar pump", "drip irrigation", "India"],
  authors: [{ name: "Kisan Saathi Team" }],
  manifest: "/manifest.json",
  icons: {
    icon: "/logo.svg",
    apple: "/logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="icon" href="/logo.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-full flex flex-col bg-[#F7F8F5] dark:bg-[#0E1410] text-[#1C221D] dark:text-[#EFF5EE] antialiased selection:bg-[#EDF4E9] dark:selection:bg-[#1E3325] selection:text-[#1E4D2B] dark:selection:text-[#7AD692] transition-colors">
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>
              <OfflineBanner />
              <Navigation />
              <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-28 md:pb-12">
                {children}
              </main>
              <Footer />
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
