import type { Metadata } from "next";
import { Geist_Mono, Plus_Jakarta_Sans, Outfit, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const instrumentSerifInstrument = Instrument_Serif({subsets:['latin'],weight:['400'],variable:'--font-instrument'});

const outfitOutfit = Outfit({subsets:['latin'],variable:'--font-outfit'});

const plusJakartaSans = Plus_Jakarta_Sans({
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Plantisia",
  description: "Online Plant Store",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", plusJakartaSans.variable, geistMono.variable, outfitOutfit.variable, instrumentSerifInstrument.variable)}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
