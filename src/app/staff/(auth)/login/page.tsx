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

export async function generateMetadata(): Promise<Metadata> {
  await guestLocale();
  const t = await getT();
  return { title: t("Staff sign in"), robots: { index: false, follow: false } };
}

/** The words the sign-in form shows — the browser gets only these here (the staff app's strings come after sign-in). */
const FORM_WORDS = [msg("Email"), msg("name@example.com"), msg("Password"), msg("Hide password"), msg("Show password"), msg("Signing in…"), msg("Sign in"), ...INSTALL_WORDS];

/**
 * The staff door: the hotel's own building on one side, a plain paper page with the form on the other. One form for every role; the
 * right dashboard opens after sign-in. On a phone the photograph sits on top and the form is right below it — nothing to open first.
 */
export default async function LoginPage() {
  await guestLocale();
  if (await getCurrentUser()) redirect("/staff");
  const settings = await getSettings();
  // Before sign-in: the visitor's own language choice on this device, else a Chinese phone → Chinese, else English.
  const t = await getT();
  const formWords = t.locale === DEFAULT_LOCALE ? null : Object.fromEntries(FORM_WORDS.map((w) => [w, t(w)]));
  const focus = "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a6d2f]";

  return (
    <div className="grid min-h-svh flex-1 bg-[#f7f3ea] text-[#1d2a21] [color-scheme:light] lg:grid-cols-[minmax(0,1.15fr)_minmax(26rem,1fr)]">
      {/* the browser's own bars (top and bottom of a phone) take the staff app's colour */}
      <style>{STAFF_PAINT}</style>
      <div className="relative h-[30svh] min-h-44 overflow-hidden bg-[#1d2a21] lg:h-auto">
        <Image src="/images/hotel/entrance.webp" alt="" fill priority sizes="(min-width: 1024px) 54vw, 100vw" className="object-cover object-[50%_30%]" />
      </div>

      <div className="flex flex-col px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-6 sm:px-12 lg:py-10">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className={`flex items-center gap-3 ${focus}`}>
            <Image src="/brand/logo-192.png" alt="" width={48} height={48} className="size-11" />
            <span className="font-display text-lg leading-tight">{settings.hotelName}</span>
          </Link>
          <Link href="/" className={`inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-[#1d2a21]/75 hover:text-[#1d2a21] ${focus}`}>
            <ArrowLeft className="size-4" aria-hidden="true" /> {t("Website")}
          </Link>
        </header>

        <main className="my-auto w-full max-w-[25rem] self-center py-9">
          <h1 className="font-display text-[2rem] leading-tight sm:text-4xl">{t("Welcome back.")}</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#1d2a21]/70">{t("Staff access only")}. {t("Your dashboard opens for your role.")}</p>
          <div className="mt-7">
            <I18nProvider locale={t.locale} catalog={formWords}>
              <LoginForm />
              <LoginInstall />
            </I18nProvider>
          </div>
          <p className="mt-6 border-t border-[#1d2a21]/12 pt-4 text-sm leading-relaxed text-[#1d2a21]/65">{t("Forgot your password? Ask the hotel administrator.")}</p>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-x-6 text-[13px] text-[#1d2a21]/65">
          <p>{addressLines(settings).join(" · ")}</p>
          {/* Who made the system — one quiet line to Nino's page and work (only here, on the sign-in page). */}
          <p className="flex items-center gap-x-1.5">
            <span>{t("Hotel Management System")}</span>
            <a href={NINO_URL} target="_blank" rel="noopener noreferrer" aria-label={`${t("Hotel Management System")} by Nino`} className={`inline-flex min-h-11 items-center gap-1 hover:text-[#1d2a21] ${focus}`}>
              by <span className="font-semibold">Nino</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
