import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { HotelSettings } from "@/generated/prisma/client";
import { DEFAULT_CONTENT } from "./content";
import { FacebookIcon, InstagramIcon, TikTokIcon } from "./social-icons";
import { cn } from "@/lib/utils";
import { addressLines, telHref, whatsappHref } from "./contact";
import { containers, typeScale } from "./kit/tokens";
import { FOOTER_NAV, MAP_LINK_URL } from "./site-config";
import { NINO_URL } from "@/lib/nino";
import { StaffLink } from "./staff-link";
import { ThemeToggle } from "./theme-toggle";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";

const focus = "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/** The hotel and one line about it, grouped links, contact from Settings (only what is set), then ©, language, theme, staff door. */
export async function SiteFooter({ settings, blurb = DEFAULT_CONTENT.pages.footer.blurb, hidden = [] }: { settings: HotelSettings; blurb?: string; hidden?: readonly string[] }) {
  const t = await getT();
  const address = addressLines(settings);
  const year = new Date().getFullYear();
  const place = [settings.city, settings.country].filter(Boolean).join(", ");
  const socials = [
    settings.instagramUrl ? { label: "Instagram", href: settings.instagramUrl, Icon: InstagramIcon } : null,
    settings.tiktokUrl ? { label: "TikTok", href: settings.tiktokUrl, Icon: TikTokIcon } : null,
    settings.facebookUrl ? { label: "Facebook", href: settings.facebookUrl, Icon: FacebookIcon } : null,
  ].filter((s) => s !== null);
  const link = cn(
    "inline-flex min-h-11 items-center text-[15px] text-white/70 transition-colors duration-200 hover:text-white sm:min-h-10 lg:min-h-9 lg:text-sm motion-reduce:transition-none",
    focus,
  );
  const contactLink = cn(
    "inline-flex min-h-11 items-start gap-3 py-2.5 text-[15px] leading-snug text-white/70 transition-colors duration-200 hover:text-white lg:min-h-0 lg:py-1.5 lg:text-sm motion-reduce:transition-none",
    focus,
  );
  const icon = "mt-0.5 size-4 shrink-0 text-gold";
  // Phones: one flowing list — Book your stay and Contact are already in the header and the contact rows.
  const groups = FOOTER_NAV.map((g) => ({ ...g, links: g.links.filter((l) => !hidden.includes(l.href)) }));
  const phoneLinks = groups.flatMap((g) => g.links).filter((l) => l.href !== "/book" && l.href !== "/contact");

  return (
    <footer
      id="site-footer"
      data-tone="night"
      aria-labelledby="footer-heading"
      className="pub-footer relative isolate overflow-hidden bg-night text-pub-fg"
    >
      <h2 id="footer-heading" className="sr-only">
        {t("Hotel information")}
      </h2>

      <div className={cn(containers.wide, "pt-10 sm:pt-14 lg:pt-16")}>
        <div className="grid gap-8 sm:gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <Link href="/" className={cn("inline-flex items-center gap-3", focus)}>
              <Image src="/brand/logo-192.png" alt="" width={72} height={72} className="size-16" />
              <span className="font-display text-2xl text-pub-fg">{settings.hotelName}</span>
            </Link>
            {settings.tagline && <p className={cn(typeScale.eyebrow, "mt-6 text-white/70")}>{t(settings.tagline)}</p>}
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">{blurb}</p>
          </div>

          {/* Phones: one list that flows over a few lines; from 640px, three tidy columns. */}
          <nav aria-label={t("Footer")} className="min-w-0 lg:col-span-5">
            <div className="sm:hidden">
              <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{t("Explore")}</p>
              <ul className="mt-1.5 grid grid-cols-2 gap-x-5">
                {phoneLinks.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className={link}>
                      {t(l.label)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="hidden sm:grid sm:grid-cols-3 sm:gap-x-6">
              {groups.map((group) => (
                <div key={group.title} className="min-w-0">
                  <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{t(group.title)}</p>
                  <ul className="mt-3 lg:mt-4">
                    {group.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className={link}>
                          {t(l.label)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </nav>

          <address className="not-italic lg:col-span-3">
            <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{t("Contact")}</p>
            {/* Below 1024px the address takes a line and phone, WhatsApp and email share the next ones. */}
            <ul className="mt-1.5 flex flex-wrap gap-x-6 lg:mt-4 lg:block">
              {address.length > 0 && (
                <li className="basis-full">
                  <a href={MAP_LINK_URL} target="_blank" rel="noopener noreferrer" className={contactLink}>
                    <MapPin className={icon} strokeWidth={1.6} aria-hidden="true" />
                    <span>
                      {address.map((l) => (
                        <span key={l} className="block">
                          {l}
                        </span>
                      ))}
                      <span className="sr-only"> {t("(opens Google Maps in a new tab)")}</span>
                    </span>
                  </a>
                </li>
              )}
              {settings.phone && (
                <li>
                  <a href={telHref(settings.phone)} className={contactLink}>
                    <Phone className={icon} strokeWidth={1.6} aria-hidden="true" />
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.whatsapp && (
                <li>
                  <a href={whatsappHref(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className={contactLink}>
                    <MessageCircle className={icon} strokeWidth={1.6} aria-hidden="true" />
                    {t("WhatsApp us")}<span className="sr-only"> {t("(opens in a new tab)")}</span>
                  </a>
                </li>
              )}
              {settings.email && (
                <li>
                  <a href={`mailto:${settings.email}`} className={cn(contactLink, "break-all")}>
                    <Mail className={icon} strokeWidth={1.6} aria-hidden="true" />
                    {settings.email}
                  </a>
                </li>
              )}
            </ul>
            {socials.length > 0 && (
              // Follow us: just the networks' own marks — no boxes, few words (owner, 2026-10-06).
              <div className="mt-7">
                <p className={cn(typeScale.eyebrow, "text-pub-eyebrow")}>{t("Follow us")}</p>
                <ul className="-ml-2.5 mt-1.5 flex items-center gap-1">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" title={s.label} aria-label={t("{network} (opens in a new tab)", { network: s.label })}
                        className={cn(focus, "grid size-11 place-items-center text-white/75 transition-[color,transform] duration-200 hover:-translate-y-0.5 hover:text-gold motion-reduce:transition-none")}>
                        <s.Icon className="size-[22px]" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </address>
        </div>
      </div>

      <div className="relative mt-12 border-t border-white/10 sm:mt-16">
        <div
          className={cn(
            containers.wide,
            "flex flex-wrap items-center justify-between gap-x-6 gap-y-1 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 sm:pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:pt-5",
          )}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <p className="py-2 text-xs leading-relaxed text-white/65">
              © {year} {settings.hotelName}
              {place && <span> · {place}</span>}
            </p>
            {/* Who made the site — one quiet line to Nino's page and work. */}
            <a href={NINO_URL} target="_blank" rel="noopener noreferrer" className={cn(focus, "group inline-flex min-h-11 items-center gap-1 text-xs text-white/65 transition-colors hover:text-white")}>
              {t.rich("Developed by <b>Nino</b>", { b: (c) => <span className="font-semibold text-white/75 transition-colors group-hover:text-[#d1ba71]">{c}</span> })}
              <ArrowUpRight className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </a>
          </div>
          <div className="-mr-2 flex items-center gap-3">
            <LanguageSwitch variant="text" languages={settings.enabledLanguages} />
            <ThemeToggle compact />
            <StaffLink
              withIcon
              labels={{ signedIn: msg("Staff dashboard"), signedOut: msg("Staff login") }}
              className={cn("min-h-11 px-1 text-xs text-white/60 transition-colors hover:text-white", focus)}
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
