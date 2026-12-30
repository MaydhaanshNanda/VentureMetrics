import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, Corinthia } from "next/font/google";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-display",
  subsets: ["latin"],
});

const corinthia = Corinthia({
  variable: "--font-corinthia",
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Venture Metrics | Claim-Verified Pitch Evaluation",
  description: "Break a startup pitch into verifiable claims, check them against live web sources, and review a deterministic readiness score.",
  keywords: ["startup evaluation", "claim verification", "pitch analysis", "Venture Metrics"],
  openGraph: {
    title: "Venture Metrics",
    description: "Claim-verified startup pitch evaluation with deterministic scoring.",
    type: "website",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable} ${corinthia.variable} h-full antialiased dark`}
      style={{ colorScheme: 'dark' }}
    >
      <body className="min-h-full flex flex-col bg-[#060706] text-[#F2F2EE] selection:bg-[#D8C78E]/25 selection:text-white">
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}
