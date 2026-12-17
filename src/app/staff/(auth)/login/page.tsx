import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NINO_URL } from "@/lib/nino";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getCurrentUser } from "@/server/auth";
import { getSettings } from "@/server/settings";
import { I18nProvider } from "@/i18n/client";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { msg } from "@/i18n/msg";
import { getT, guestLocale } from "@/i18n/server";
import { LoginForm } from "./login-form";
import { STAFF_PAINT } from "@/lib/staff-viewport";
import { INSTALL_WORDS } from "@/components/staff/install-words";
import { LoginInstall } from "./login-install";
import { LoginScene } from "./login-scene";

export async function generateMetadata(): Promise<Metadata> {
  await guestLocale();
  const t = await getT();
  return { title: t("Staff sign in"), robots: { index: false, follow: false } };
}

/** The words the sign-in form shows — the browser gets only these here (the staff app's strings come after sign-in). */
const FORM_WORDS = [msg("Email"), msg("name@example.com"), msg("Password"), msg("Hide password"), msg("Show password"), msg("Signing in…"), msg("Sign in"), msg("Close"), msg("Back"), msg("Standard Room"), msg("Premium Room"), msg("Restaurant"), msg("Reception"), ...INSTALL_WORDS];

/**
 * The staff door: the hotel's front door at night, moving, and one button. The form opens over it (a sheet on a phone). One form for
 * every role; the right dashboard opens after sign-in.
 */
export default async function LoginPage() {
  await guestLocale();
  if (await getCurrentUser()) redirect("/staff");
  const settings = await getSettings();
  // Before sign-in: the visitor's own language choice on this device, else a Chinese phone → Chinese, else English.
  const t = await getT();
  const formWords = t.locale === DEFAULT_LOCALE ? null : Object.fromEntries(FORM_WORDS.map((w) => [w, t(w)]));
  const focus = "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffbe6b]";

  return (
    <div className="relative isolate flex min-h-svh flex-1 flex-col text-white [color-scheme:light]">
      {/* the browser's own bars (top and bottom of a phone) take the night's colour; without JS the form simply stands open */}
      <style>{STAFF_PAINT}</style>
      <noscript><style>{".login-panel{visibility:visible!important;opacity:1!important;translate:none!important}.login-welcome{display:none!important}"}</style></noscript>
      {/* The way back in the corner, the hotel's crest and name in the middle — they stay above the sign-in card. */}
      <header className="relative z-[1] flex flex-col items-center px-5 pt-[max(0.5rem,env(safe-area-inset-top))] text-center sm:px-8 sm:pt-4">
        <Link href="/" className={`inline-flex min-h-11 items-center gap-2 self-start text-[15px] font-medium text-white/85 hover:text-white lg:absolute lg:left-12 lg:top-6 ${focus}`}>
          <ArrowLeft className="size-[18px]" aria-hidden="true" /> {t("Website")}
        </Link>
        <Image src="/brand/logo-192.png" alt="" width={96} height={96} loading="eager" className="mt-1 size-[4.5rem] lg:size-20 [@media(max-height:44rem)]:size-14" />
        <span className="mt-2 font-display text-[1.05rem] leading-tight tracking-[-0.02em]">{settings.hotelName}</span>
      </header>

      <I18nProvider locale={t.locale} catalog={formWords}>
        <LoginScene
          welcome={
            <>
              <h1 className="font-display text-[clamp(3.25rem,2rem+6vw,5.25rem)] leading-none tracking-[-0.045em] [@media(max-height:44rem)]:text-[2.75rem]">
                Karibu<span className="text-[#ffbe6b]">.</span>
              </h1>
              <p className="sr-only">{t("Staff access only")}. {t("Your dashboard opens for your role.")}</p>
            </>
          }
          install={<LoginInstall />}
        >
          <div className="mt-2">
            <LoginForm />
          </div>
          <p className="mt-2 text-center text-xs leading-relaxed text-white/45">{t("Forgot your password? Ask the hotel administrator.")}</p>
        </LoginScene>
      </I18nProvider>

      <footer className="pointer-events-none relative z-[1] flex flex-wrap items-center justify-center gap-x-6 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-[13px] text-white/70 sm:justify-between sm:px-8 sm:pb-5 lg:px-12">
        <p className="flex items-center gap-3 text-[13px] font-medium text-[#ffc979] max-sm:hidden"><span aria-hidden="true" className="film-hint-dot" />{t("Tap a window to look inside")}</p>
        {/* Who made the system — one quiet line to Nino's page and work (only here, on the sign-in page). */}
        <p className="flex items-center gap-x-1.5">
          <span>{t("Hotel Management System")}</span>
          <a href={NINO_URL} target="_blank" rel="noopener noreferrer" aria-label={`${t("Hotel Management System")} by Nino`} className={`pointer-events-auto inline-flex min-h-11 items-center gap-1 hover:text-white ${focus}`}>
            by <span className="font-semibold">Nino</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </p>
      </footer>
    </div>
  );
}
