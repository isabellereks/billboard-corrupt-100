import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono, DM_Sans, Anton } from "next/font/google";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

// Sister sans of DM Serif — used *only* for the "Billboard" wordmark
const dmSans = DM_Sans({
  variable: "--font-display-brand",
  subsets: ["latin"],
  weight: ["500", "700"],
  display: "swap",
});

// Condensed industrial display — used *only* for "CORRUPT 100"
const anton = Anton({
  variable: "--font-cond",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Billboard Corrupt 100",
  description:
    "The corruption index for US politicians. Ranked by the data — and by you.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f5f7" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} ${dmSans.variable} ${anton.variable}`}
    >
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
        {process.env.NODE_ENV === "development" && (
          <Script
            src="//unpkg.com/react-grab/dist/index.global.js"
            crossOrigin="anonymous"
            strategy="beforeInteractive"
          />
        )}
      </body>
    </html>
  );
}
