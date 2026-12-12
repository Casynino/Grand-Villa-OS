"use client";

import Image from "next/image";
import { useT } from "@/i18n/client";

/**
 * The main restaurant screen's banner: the restaurant's name and what is happening now on solid green, with the hotel's own
 * dining room beside it and the restaurant's QR within reach.
 */
export function MainBanner({ ready, fresh, serving, time, aside }: {
  ready: number; fresh: number; serving: number;
  /** "20:14" — the screen's live clock. */
  time: string;
  /** The restaurant's QR button. */
  aside?: React.ReactNode;
}) {
  const t = useT();
  const bold = (c: React.ReactNode) => <strong className="font-semibold text-white">{c}</strong>;
  const dot = (c: React.ReactNode) => <span className="mx-1.5 text-white/35">{c}</span>;
  return (
    <section aria-label={t("The Grand Villa Restaurant & Bar")} className="grid overflow-hidden rounded-lg bg-[#1d2a21] text-[#f7f3ea] md:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-5 sm:px-7">
        <div className="min-w-0">
          <h1 className="font-display text-2xl leading-tight sm:text-[1.75rem]">{t("The Grand Villa Restaurant & Bar")}</h1>
          <p className="mt-2 text-sm text-white/80" suppressHydrationWarning>
            {t.rich("<b>{ready}</b> ready to serve<s>·</s><b>{fresh}</b> new<s>·</s><b>{serving}</b> serving", { b: bold, s: dot }, { ready, fresh, serving })}
          </p>
          <p className="mt-1 text-sm tabular-nums text-white/65" suppressHydrationWarning>{t("Live · {time}", { time })}</p>
        </div>
        {aside}
      </div>
      <div aria-hidden className="relative hidden min-h-32 md:block">
        <Image src="/images/hotel/restaurant-corner.webp" alt="" fill sizes="18rem" className="object-cover" priority />
      </div>
    </section>
  );
}
