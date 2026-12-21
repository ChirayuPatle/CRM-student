import type { Metadata, Viewport } from "next";
import { Fraunces } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Apex Coaching Centre — Student",
  description: "Mobile-first student companion app for Apex Coaching Centre.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Apex Student",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#005c47",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={fraunces.variable}>
      <body className="font-sans antialiased bg-page text-ink min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
