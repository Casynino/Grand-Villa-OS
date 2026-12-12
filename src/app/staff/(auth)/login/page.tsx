import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { NINO_URL } from "@/lib/nino";
import { redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getCurrentUser } from "@/server/auth";
import { getSettings } from "@/server/settings";
import { addressLines } from "@/components/public/contact";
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
const FORM_WORDS = [msg("Email"), msg("name@example.com"), msg("Password"), msg("Hide password"), msg("Show password"), msg("Signing in…"), msg("Sign in"), msg("Close"), ...INSTALL_WORDS];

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
      <header className="flex items-center justify-between gap-4 px-5 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 sm:pt-6 lg:px-12">
        <Link href="/" className={`flex items-center gap-2.5 ${focus}`}>
          <Image src="/brand/logo-192.png" alt="" width={48} height={48} loading="eager" className="size-10 lg:size-12" />
          <span className="font-display text-[0.95rem] leading-[1.08] tracking-[-0.03em] lg:text-[1.05rem]">{settings.hotelName}</span>
        </Link>
        <Link href="/" className={`inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-white/85 hover:text-white ${focus}`}>
          <ArrowLeft className="size-4" aria-hidden="true" /> {t("Website")}
        </Link>
      </header>

      <I18nProvider locale={t.locale} catalog={formWords}>
        <LoginScene
          welcome={
            <>
              <h1 className="font-display text-[clamp(2.5rem,1.4rem+4.6vw,5.5rem)] leading-[0.96] tracking-[-0.045em]">{t("Welcome back.")}</h1>
              <p className="mt-3 max-w-[26rem] text-balance text-[15px] [@media(max-height:30rem)]:hidden leading-relaxed text-white/85 sm:text-base">{t("Staff access only")}. {t("Your dashboard opens for your role.")}</p>
            </>
          }
        >
          <div className="mt-6">
            <LoginForm />
            <LoginInstall />
          </div>
          <p className="mt-5 border-t border-[#10172a]/12 pt-4 text-sm leading-relaxed text-[#10172a]/70">{t("Forgot your password? Ask the hotel administrator.")}</p>
        </LoginScene>
      </I18nProvider>

      <footer className="flex flex-wrap items-center justify-center gap-x-6 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-[13px] text-white/75 sm:justify-between sm:px-8 sm:pb-5 lg:px-12">
        <p className="hidden sm:block">{addressLines(settings).join(" · ")}</p>
        {/* Who made the system — one quiet line to Nino's page and work (only here, on the sign-in page). */}
        <p className="flex items-center gap-x-1.5">
          <span>{t("Hotel Management System")}</span>
          <a href={NINO_URL} target="_blank" rel="noopener noreferrer" aria-label={`${t("Hotel Management System")} by Nino`} className={`inline-flex min-h-11 items-center gap-1 hover:text-white ${focus}`}>
            by <span className="font-semibold">Nino</span>
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
        </p>
      </footer>
    </div>
  );
}
