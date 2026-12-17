import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Geist_Mono, Instrument_Serif, Inter, Mona_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { UpdateBanner } from "@/components/update-banner";

/* One family for the whole house: normal width for reading, wide for titles (.font-display in globals.css). */
const body = Mona_Sans({ variable: "--font-body", subsets: ["latin"], axes: ["wdth"] });
// The staff screens keep the Vegas staff type (Inter, Cormorant titles); not preloaded, so the public site does not fetch them.
const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });
const cormorant = Cormorant_Garamond({ variable: "--font-cormorant", subsets: ["latin"], weight: ["400", "500", "600", "700"], preload: false });
// The one slanted line in the opening title (Nino, 2026-12-17: arranged like JOVA — strong capitals, then a soft italic).
const italic = Instrument_Serif({ variable: "--font-italic", subsets: ["latin"], weight: "400", style: "italic" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "The Grand Villa Hotel — Makumbusho, Dar es Salaam",
    template: "%s | The Grand Villa Hotel",
  },
  description:
    "A 22-room villa hotel in Makumbusho, Dar es Salaam, with its own restaurant and bar. See live prices and book your room direct.",
  // Any page without its own: the hotel's designed link card (WhatsApp & co use the page's own title and description).
  openGraph: { type: "website", siteName: "The Grand Villa Hotel", locale: "en_TZ", images: [{ url: "/og/hotel", width: 1200, height: 630, alt: "The Grand Villa Hotel, Makumbusho", type: "image/jpeg" }] },
  twitter: { card: "summary_large_image", images: ["/og/hotel"] },
  // iPhone Safari turns numbers into phone/date links before the page wakes up — which breaks it; we link numbers ourselves.
  formatDetection: { telephone: false, date: false, email: false, address: false },
};

const THEME_SCRIPT = `try{var t=localStorage.getItem("gvh-theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.pubTheme=t}catch(e){}`;

export const viewport: Viewport = {
  themeColor: "#141c2f",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${body.variable} ${inter.variable} ${cormorant.variable} ${italic.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Public-site visitor theme, applied before first paint (saved choice, else device setting). */}
        <Script id="gvh-theme" strategy="beforeInteractive">{THEME_SCRIPT}</Script>
        {children}
        <UpdateBanner />
      </body>
    </html>
  );
}
