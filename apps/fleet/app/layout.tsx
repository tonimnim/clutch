import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Clutch — Fleet",
  description: "Clutch fleet management app",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
