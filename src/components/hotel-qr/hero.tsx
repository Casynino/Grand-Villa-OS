"use client";

import { Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { VillaHero, type HeroSlide } from "@/components/public/cinema/hero";
import { buttonClass, containers } from "@/components/public/kit";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { WebsiteLink } from "@/components/ordering/website-link";
import { useT } from "@/i18n/client";
import { telHref } from "./lib";

/** The website's own opening (its photos, words, local time and weather), read on the server for the QR page. */
export interface QrHero {
  slides: HeroSlide[];
  /** "Makumbusho · Dar es Salaam" */
  eyebrow: string;
  /** "Your stay," + "elevated." */
  title: string;
  accent: string;
  place: string;
  initialTime: string;
  temp: string | null;
  /** "29°C · Partly cloudy" for the computer's readout. */
  weather: string | null;
  /** The languages the hotel offers (Settings → Languages) — the EN / 中文 switch in the header. */
  languages?: readonly string[];
}

/** The opening: the website's own front door (the house under its arch) with a small header. */
export function Opening({ hero, hotel, onBook, children }: {
  hero: QrHero; hotel: { name: string; phone: string | null }; onBook: (() => void) | null; children: React.ReactNode;
}) {
  const t = useT();
  const quiet = "inline-flex h-10 items-center rounded-sm transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none";
  return (
    <div className="relative">
      <header data-tone="paper" className="pub-header absolute inset-x-0 top-0 z-20 h-(--pub-header-h)">
        <div className={cn(containers.wide, "flex h-full items-center justify-between gap-3")}>
          <span className="flex min-w-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- the tiny brand mark, same file as the website header */}
            <img src="/brand/logo-192.png" alt="" width={48} height={48} className="size-10 shrink-0 lg:size-12" />
            <span className="truncate font-display text-[1.05rem] leading-none text-pub-fg min-[390px]:text-[1.2rem] lg:text-[1.4rem]">{hotel.name}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitch variant="toggle" tone="light" languages={hero.languages} />
            <WebsiteLink hotel={hotel.name} word={false} className="text-pub-muted hover:text-pub-fg max-[359px]:hidden" />
            {hotel.phone && (
              <a href={telHref(hotel.phone)} aria-label={t("Call {name}", { name: hotel.name })} className={cn(quiet, "w-9 justify-center text-pub-muted hover:text-pub-fg")}>
                <Phone className="size-[18px]" strokeWidth={1.8} />
              </a>
            )}
            {onBook && (
              <button type="button" onClick={onBook} className={buttonClass({ size: "sm" })}>
                {t("Book now")}
              </button>
            )}
          </span>
        </div>
      </header>
      <VillaHero labelledBy="qr-hero-title" picture={hero.slides[0]}>
        {children}
      </VillaHero>
    </div>
  );
}
