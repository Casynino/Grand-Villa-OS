import { publicMeetingRoom } from "@/server/services/booking-requests";
import { transportServices } from "@/server/services/transport";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { LOCALES, LOCALE_META, localeFromSegment } from "@/i18n/config";
import { clientCatalog, getT, pageLocale, setRequestLocale } from "@/i18n/server";
import { I18nProvider } from "@/i18n/client";
import { Toaster } from "@/components/ui/sonner";
import { getSettings } from "@/server/settings";
import { getSiteContent } from "@/server/services/site-content";
import { MotionProvider } from "@/components/public/motion";
import { HotelSky } from "@/components/public/hotel-sky";
import { PubRuntime } from "@/components/public/kit/runtime";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";

// Public pages are regenerated at most every 60 s so staff changes to
// settings, rooms and prices appear quickly while pages stay fast.
export const revalidate = 60;

// One cached version of every page per language (/en/…, /zh/…); the proxy picks the visitor's (src/proxy.ts).
export function generateStaticParams() {
  return LOCALES.map((l) => ({ lang: LOCALE_META[l].segment }));
}

/**
 * The website's defaults (any page without its own title, description or link card) in the visitor's language — the
 * root layout's, translated. Only the page's language is read here (no cookies), so the pages stay cached.
 */
export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  await pageLocale(params);
  const t = await getT();
  return {
    title: {
      default: t("The Grand Villa Hotel — Makumbusho, Dar es Salaam"),
      template: "%s | The Grand Villa Hotel",
    },
    description: t(
      "A 22-room villa hotel in Makumbusho, Dar es Salaam, with its own restaurant and bar. See live prices and book your room direct.",
    ),
    openGraph: {
      type: "website",
      siteName: "The Grand Villa Hotel",
      locale: t.locale === "zh-CN" ? "zh_CN" : "en_TZ",
      images: [{ url: "/og/hotel", width: 1200, height: 630, alt: t("The Grand Villa Hotel, Makumbusho"), type: "image/jpeg" }],
    },
  };
}

export const viewport: Viewport = {
  themeColor: [{ media: "(prefers-color-scheme: dark)", color: "#111725" }, { color: "#f4f2ef" }],
};

/**
 * Public site shell. `.pub-site` scopes the design system (globals.css); the header is fixed
 * and first blocks clear var(--pub-header-h). PubRuntime is one tiny client island for reveals.
 */
export default async function PublicLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  const locale = localeFromSegment(lang);
  if (!locale) notFound();
  setRequestLocale(locale);
  const [settings, content, catalog, t, meeting, transport] = await Promise.all([
    getSettings(), getSiteContent(), clientCatalog(locale, ["public"]), getT(), publicMeetingRoom(), transportServices({ publicOnly: true }),
  ]);
  // Links to these pages show only while the hotel offers them.
  const hidden = [meeting ? null : "/meeting-room", transport.length ? null : "/transport"].filter((x) => x !== null);
  return (
    <I18nProvider locale={locale} catalog={catalog}>
    <MotionProvider>
      <div lang={LOCALE_META[locale].html} className="pub-site relative isolate flex min-h-svh flex-1 flex-col text-tone">
        <HotelSky />
        <a
          href="#main"
          className="sr-only z-50 rounded-[14px] bg-night px-5 py-2.5 text-sm font-medium text-[#f4f2ef] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t("Skip to content")}
        </a>
        <SiteHeader settings={settings} hidden={hidden} />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col focus:outline-none">
          {children}
        </main>
        <SiteFooter settings={settings} hidden={hidden} blurb={content.pages.footer.blurb} />
        <PubRuntime />
      </div>
    </MotionProvider>
    <Toaster richColors position="top-center" />
    </I18nProvider>
  );
}
