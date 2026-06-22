import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ANTIGRAVITY // Water Quality Analytics",
  description: "Multiparameter decision classification engine and environmental safety telemetry for Chennai water systems.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-black text-white selection:bg-white selection:text-black">
        <div className="scanlines"></div>
        {children}
      </body>
    </html>
  );
}
