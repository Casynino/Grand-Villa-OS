"use client";

import { Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { MediaFrame, buttonClass, containers } from "@/components/public/kit";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { WebsiteLink } from "@/components/ordering/website-link";
import { useT } from "@/i18n/client";
import { telHref } from "./lib";

interface HeroSlide { src: string; alt: string; caption: string; mobileSrc?: string }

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

/** The opening: the house edge to edge, the words on its foot, and a small header lying on the picture. */
export function Opening({ hero, hotel, onBook, children }: {
  hero: QrHero; hotel: { name: string; phone: string | null }; onBook: (() => void) | null; children: React.ReactNode;
}) {
  const t = useT();
  const quiet = "inline-flex h-10 items-center rounded-2xl transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none";
  return (
    <div className="relative">
      <header data-tone="night" className="absolute inset-x-0 top-0 z-20 h-(--pub-header-h)">
        <div className={cn(containers.wide, "flex h-full items-center justify-between gap-3")}>
          <span className="flex min-w-0 items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element -- the tiny brand mark, same file as the website header */}
            <img src="/brand/logo-192.png" alt="" width={48} height={48} className="size-10 shrink-0 lg:size-12" />
            <span className="truncate font-display text-base leading-none tracking-[-0.03em] text-pub-fg lg:text-lg">{hotel.name}</span>
          </span>
          <span className="flex shrink-0 items-center gap-2 sm:gap-3">
            <LanguageSwitch variant="toggle" tone="dark" languages={hero.languages} />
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
      <section data-tone="night" aria-labelledby="qr-hero-title" className="relative isolate flex min-h-[max(34rem,92svh)] flex-col justify-end overflow-hidden bg-night text-pub-fg">
        <MediaFrame src={hero.slides[0].mobileSrc ?? hero.slides[0].src} alt={hero.slides[0].alt} ratio="fill" sizes="100vw" preload className="sm:hidden" />
        <MediaFrame src={hero.slides[0].src} alt={hero.slides[0].alt} ratio="fill" sizes="100vw" className="max-sm:hidden" />
        <div aria-hidden="true" className="pic-shade absolute inset-0" />
        <div className={cn(containers.wide, "relative pb-9 pt-[calc(var(--pub-header-h)+8rem)] sm:pb-12 lg:pb-16")}>{children}</div>
      </section>
    </div>
  );
}
