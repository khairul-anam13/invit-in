import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Noto_Sans_Javanese } from "next/font/google";
import { BRAND } from "@/lib/brand";
import "./globals.css";

const body = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--f-body",
  display: "swap",
});

const jawa = Noto_Sans_Javanese({
  weight: "400",
  subsets: ["javanese"],
  variable: "--f-jawa",
  display: "swap",
  preload: false,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { default: `${BRAND}, undangan pernikahan digital`, template: `%s` },
  description: "Undangan pernikahan digital dengan link pribadi untuk setiap tamu.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${body.variable} ${jawa.variable}`}>
      <body>{children}</body>
    </html>
  );
}
