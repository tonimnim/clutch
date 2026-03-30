import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Clutch — Never stranded.",
  description:
    "Clutch connects drivers with verified mechanics for fast, transparent roadside assistance across Africa.",
  metadataBase: new URL("https://clutch.africa"),
  openGraph: {
    title: "Clutch — Never stranded.",
    description:
      "Clutch connects drivers with verified mechanics for fast, transparent roadside assistance across Africa.",
    url: "https://clutch.africa",
    siteName: "Clutch",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Clutch — Never stranded.",
    description:
      "Clutch connects drivers with verified mechanics for fast, transparent roadside assistance across Africa.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={cn("font-sans", plusJakarta.variable)}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
