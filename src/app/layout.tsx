import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomCursor from "@/components/CustomCursor";
import SecurityProvider from "@/components/SecurityProvider";

export const metadata: Metadata = {
  title: "UDAY — Premium Cinematic Photography",
  description: "Capturing timeless love stories. Premium cinematic photography for weddings, engagements, portraits, and events in Virginia and beyond.",
  keywords: "wedding photography, cinematic photography, engagement photographer, portrait photographer, Virginia photographer, luxury wedding photographer",
  openGraph: {
    title: "UDAY — Premium Cinematic Photography",
    description: "Capturing timeless love stories. Premium cinematic photography for weddings, engagements, portraits, and events.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "UDAY — Premium Cinematic Photography",
    description: "Capturing timeless love stories.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased grain-overlay" suppressHydrationWarning>
        <SecurityProvider>
          <CustomCursor />
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
        </SecurityProvider>
      </body>
    </html>
  );
}
