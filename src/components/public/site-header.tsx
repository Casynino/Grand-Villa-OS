import Image from "next/image";
import Link from "next/link";
import type { HotelSettings } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";
import { HeaderShell } from "./header-shell";
import { containers } from "./kit/tokens";
import { MobileNav } from "./mobile-nav";
import { NavLink } from "./nav-link";
import { PRIMARY_NAV } from "./site-config";
import { StaffLink } from "./staff-link";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";

/** Crest and name · navigation · language, theme, staff door, Book now. Phones keep the crest, Book now and the menu. */
export async function SiteHeader({ settings, hidden }: { settings: HotelSettings; hidden?: readonly string[] }) {
  const t = await getT();
  return (
    <HeaderShell>
      <div
        className={cn(
          containers.wide,
          "grid h-16 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 lg:h-[5.25rem] lg:grid-cols-[minmax(0,1fr)_auto_auto] lg:gap-8",
        )}
      >
        <Link
          href="/"
          aria-label={t("{hotel} — home", { hotel: settings.hotelName })}
          className="flex min-w-0 items-center gap-2.5 justify-self-start rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        >
          <Image src="/brand/logo-192.png" alt="" width={56} height={56} loading="eager" className="size-9 shrink-0 lg:size-12" />
          <span className="font-display text-[0.95rem] leading-[1.08] tracking-[-0.03em] text-pub-fg lg:text-[1.05rem]">
            {settings.hotelName.replace(/ Hotel$/, "")}
            {/ Hotel$/.test(settings.hotelName) && <span className="max-lg:hidden"> <br />Hotel</span>}
          </span>
        </Link>

        <nav aria-label={t("Main")} className="hidden lg:block">
          <ul className="flex items-center gap-5 xl:gap-7">
            {PRIMARY_NAV.map((l) => (
              <li key={l.href}>
                <NavLink href={l.href} match={l.match} className="whitespace-nowrap text-[15px]">
                  {t(l.label)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-1.5 min-[360px]:gap-2 sm:gap-3">
          <ThemeToggle compact className="hidden xl:inline-grid" />
          <LanguageSwitch variant="text" tone="light" className="hidden text-[13px] xl:inline-flex" languages={settings.enabledLanguages} />
          <LanguageSwitch variant="toggle" tone="light" className="hidden sm:inline-flex xl:hidden" languages={settings.enabledLanguages} />
          <StaffLink iconOnly labels={{ signedIn: msg("Staff dashboard"), signedOut: msg("Staff login") }}
            className="hidden h-10 w-9 justify-center sm:inline-flex rounded-sm text-pub-muted transition-colors duration-200 hover:text-pub-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none [&_svg]:size-[19px]" />
          <Link href="/book" className="pub-book inline-flex min-h-11 items-center rounded-sm px-2 text-[15px] font-semibold text-pub-eyebrow underline-offset-[6px] transition-colors duration-200 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none">
            {t("Book now")}
          </Link>
          <MobileNav hidden={hidden} hotelName={settings.hotelName} phone={settings.phone} whatsapp={settings.whatsapp} className="lg:hidden" />
        </div>
      </div>
    </HeaderShell>
  );
}
