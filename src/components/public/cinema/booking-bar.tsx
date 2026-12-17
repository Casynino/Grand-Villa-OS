"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Minus, Plus, X } from "lucide-react";
import { addDays, isBusinessDate } from "@/lib/time/business-date";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { buttonClass, lineLink } from "../kit/button";
import { SHEET } from "@/components/public/kit/sheet";
import { useBackToClose } from "../use-back-to-close";

/**
 * The home page's "Check availability" search — a plain GET form to /book (the one booking
 * flow), so it works before hydration and gives a shareable URL. Field names are the /book
 * contract: checkIn, checkOut, adults, children, type.
 * - Desktop (lg+): HeroBookingBar, one slim glass bar at the foot of the hero.
 * - Phones and tablets: BookingSheet, a slim button that opens the same search in a bottom
 *   sheet (without JS it is a link to /book, which has its own search).
 */
export interface StaySearchProps {
  minDate: string;
  maxDate: string;
  maxNights: number;
  roomTypes: { slug: string; name: string }[];
  defaultCheckIn: string;
}

const LIMITS = { adults: [1, 12], children: [0, 6] } as const;

function useStay({ defaultCheckIn, minDate, maxNights }: StaySearchProps) {
  const t = useT();
  const [checkIn, setCheckIn] = useState(defaultCheckIn);
  const [checkOut, setCheckOut] = useState(addDays(defaultCheckIn, 1));
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);

  const validIn = isBusinessDate(checkIn);
  const minOut = validIn ? addDays(checkIn, 1) : addDays(minDate, 1);
  const maxOut = validIn ? addDays(checkIn, maxNights) : undefined;

  function onCheckIn(v: string) {
    setCheckIn(v);
    if (isBusinessDate(v) && (!isBusinessDate(checkOut) || checkOut <= v)) setCheckOut(addDays(v, 1));
  }

  const adultsLabel = t.plural(adults, "{n} adult", "{n} adults");
  const guestsLabel = kids ? t("{adults}, {children}", { adults: adultsLabel, children: t.plural(kids, "{n} child", "{n} children") }) : adultsLabel;
  return { checkIn, checkOut, setCheckOut, onCheckIn, minOut, maxOut, adults, setAdults, kids, setKids, guestsLabel };
}

/** − 2 + : a guest count with 44px buttons. `fewer` / `more` name the two buttons ("Fewer adults"). */
function Stepper({
  label,
  fewer,
  more,
  value,
  onChange,
  min,
  max,
  tone = "sheet",
}: {
  label: string;
  fewer: string;
  more: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  tone?: "sheet" | "bar";
}) {
  const btn = cn(
    "grid size-9 place-items-center rounded-full border transition-colors duration-200 disabled:opacity-30 motion-reduce:transition-none",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
    tone === "bar" ? "border-white/20 hover:border-gold" : "border-pub-line hover:border-pub-fg/50",
  );
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-[15px]">{label}</span>
      <span className="flex items-center gap-3">
        <button type="button" className={btn} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={fewer}>
          <Minus className="size-4" strokeWidth={1.6} aria-hidden="true" />
        </button>
        <span className="w-5 text-center text-base tabular-nums" aria-live="polite">
          {value}
        </span>
        <button type="button" className={btn} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={more}>
          <Plus className="size-4" strokeWidth={1.6} aria-hidden="true" />
        </button>
      </span>
    </div>
  );
}

/**
 * Desktop: one slim bar — dates, guests, room type and a slim "Check availability" button.
 * The guests panel opens upward (the bar sits at the foot of the hero).
 */
export function HeroBookingBar({ className, submitLabel, ...search }: StaySearchProps & { className?: string; submitLabel?: string }) {
  const t = useT();
  const s = useStay(search);
  const id = useId();
  const [guestsOpen, setGuestsOpen] = useState(false);
  const guestsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!guestsOpen) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !guestsRef.current?.contains(e.target as Node)) setGuestsOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [guestsOpen]);

  const cell =
    "relative flex min-w-0 flex-col justify-center px-5 py-3 transition-colors duration-200 hover:bg-pub-fg/[0.03] focus-within:bg-pub-fg/[0.05] motion-reduce:transition-none";
  const divider = "before:absolute before:inset-y-3 before:left-0 before:w-px before:bg-pub-line";
  const label = "text-[13px] font-medium text-pub-muted";
  const value = "mt-1 w-full min-w-0 truncate bg-transparent text-base font-semibold text-pub-fg outline-none";

  return (
    <form
      action="/book"
      method="get"
      role="search"
      aria-label={t("Check availability")}
      className={cn(
        "grid grid-cols-[1fr_1fr_1fr_1.1fr_auto] items-stretch rounded-[20px] border border-pub-line bg-pub-raised text-pub-fg",
        className,
      )}
    >
      <div className={cell}>
        <label htmlFor={`${id}-in`} className={label}>
          {t("Check-in")}
        </label>
        <input id={`${id}-in`} name="checkIn" type="date" required min={search.minDate} max={search.maxDate} value={s.checkIn} onChange={(e) => s.onCheckIn(e.target.value)} className={value} />
      </div>
      <div className={cn(cell, divider)}>
        <label htmlFor={`${id}-out`} className={label}>
          {t("Check-out")}
        </label>
        <input id={`${id}-out`} name="checkOut" type="date" required min={s.minOut} max={s.maxOut} value={s.checkOut} onChange={(e) => s.setCheckOut(e.target.value)} className={value} />
      </div>

      <div ref={guestsRef} className={cn(cell, divider)}>
        <span id={`${id}-gl`} className={label}>
          {t("Guests")}
        </span>
        <button
          type="button"
          aria-labelledby={`${id}-gl ${id}-gv`}
          aria-expanded={guestsOpen}
          aria-controls={`${id}-gp`}
          onClick={() => setGuestsOpen((o) => !o)}
          className={cn(value, "text-left after:absolute after:inset-0  focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-gold")}
        >
          <span id={`${id}-gv`}>{s.guestsLabel}</span>
        </button>
        <input type="hidden" name="adults" value={s.adults} />
        <input type="hidden" name="children" value={s.kids} />
        {guestsOpen && (
          <div
            id={`${id}-gp`}
            role="group"
            aria-label={t("Guests")}
            className="absolute bottom-full left-0 z-30 mb-3 w-72 rounded-[20px] border border-pub-line bg-pub-raised p-4 text-pub-fg shadow-[0_16px_40px_-16px_rgb(20_28_47/0.35)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-200"
          >
            <Stepper label={t("Adults")} fewer={t("Fewer adults")} more={t("More adults")} value={s.adults} onChange={s.setAdults} min={LIMITS.adults[0]} max={LIMITS.adults[1]} />
            <Stepper label={t("Children")} fewer={t("Fewer children")} more={t("More children")} value={s.kids} onChange={s.setKids} min={LIMITS.children[0]} max={LIMITS.children[1]} />
            <button type="button" onClick={() => setGuestsOpen(false)} className={buttonClass({ variant: "secondary", size: "sm", full: true, className: "mt-2" })}>
              {t("Done")}
            </button>
          </div>
        )}
      </div>

      <div className={cn(cell, divider)}>
        <label htmlFor={`${id}-type`} className={label}>
          {t("Room")}
        </label>
        <select id={`${id}-type`} name="type" defaultValue="" className={cn(value, "cursor-pointer appearance-none [&>option]:bg-pub-raised")}>
          <option value="">{t("Any room type")}</option>
          {search.roomTypes.map((rt) => (
            <option key={rt.slug} value={rt.slug}>
              {t(rt.name)}
            </option>
          ))}
        </select>
      </div>

      <button type="submit" className={buttonClass({ full: true, className: "mx-2.5 min-h-12 w-auto self-center" })}>
        {submitLabel ? t(submitLabel) : t("Check availability")}
      </button>
    </form>
  );
}

/**
 * Phones and tablets: the slim "Check availability" button opens the search in a bottom sheet
 * (native <dialog>: focus stays inside, Escape, a tap outside and the phone's Back close it).
 * A visit to /#availability opens it too. Without JS the button is a plain link to /book.
 */
export function BookingSheet({ label, className, ...search }: StaySearchProps & { label: string; className?: string }) {
  const t = useT();
  const s = useStay(search);
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const { opened, closed } = useBackToClose(() => ref.current?.close());

  const open = useCallback(() => {
    const d = ref.current;
    if (!d || d.open) return;
    d.showModal();
    document.documentElement.style.overflow = "hidden";
    opened();
  }, [opened]);

  // Deep link: /#availability on a phone or tablet opens the sheet.
  useEffect(() => {
    const check = () => {
      if (window.location.hash === "#availability" && window.matchMedia("(max-width: 1023.98px)").matches) open();
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, [open]);

  // Never leave the page locked if the sheet unmounts while open.
  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
    },
    [],
  );

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a plain link on purpose: it opens the sheet, and goes to /book only without JS */}
      <a
        href="/book"
        aria-haspopup="dialog"
        onClick={(e) => {
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          open();
        }}
        className={cn(lineLink, className)}
      >
        <span className="inline-flex items-center gap-2.5">{t(label)} <ArrowRight strokeWidth={1.6} aria-hidden="true" /></span>
      </a>

      <dialog
        ref={ref}
        aria-labelledby={`${id}-title`}
        data-tone="night"
        onClose={() => {
          document.documentElement.style.overflow = "";
          closed();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className={cn(
          SHEET,
          "max-h-[92svh] overflow-y-auto overscroll-contain bg-[#0d1530]! text-white sm:max-w-md",
          "max-sm:rounded-t-[22px] sm:rounded-[22px]",
        )}
      >
        {/* A thin gold line at the top edge: the hotel's mark on the night-blue card. */}
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,#ffbe6b_30%,#ffbe6b_70%,transparent)] opacity-60" />
        {/* Focus lands here, not on the close button, so no ring shows when the sheet opens. */}
        <div tabIndex={-1} autoFocus className="px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] outline-none sm:px-7 sm:pb-7 sm:pt-6">
          <span aria-hidden="true" className="mx-auto mt-2.5 block h-1 w-10 rounded-full bg-white/15 sm:hidden" />
          <div className="mt-4 flex items-center justify-between gap-4 sm:mt-0">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#ffc979]">{t("The Grand Villa")}</p>
              <h2 id={`${id}-title`} className="mt-1 font-display text-[1.375rem] font-semibold leading-tight">{t("Check availability")}</h2>
            </div>
            <button type="button" onClick={() => ref.current?.close()} aria-label={t("Close")}
              className="-mr-1.5 grid size-10 shrink-0 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-[#ffbe6b]">
              <X className="size-5" strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>

          <form action="/book" method="get" role="search" aria-labelledby={`${id}-title`} className="mt-5 grid gap-3">
            {/* The two dates as one card, split down the middle. */}
            <div className="grid grid-cols-2 divide-x divide-white/10 rounded-xl bg-white/[0.04] ring-1 ring-white/10">
              <label className="min-w-0 px-4 py-3">
                <span className="block text-[11.5px] text-white/55">{t("Check-in")}</span>
                <input name="checkIn" type="date" required min={search.minDate} max={search.maxDate} value={s.checkIn}
                  onChange={(e) => s.onCheckIn(e.target.value)} aria-label={t("Check-in")}
                  className="mt-0.5 block w-full min-w-0 appearance-none bg-transparent p-0 text-left text-[15px] font-medium text-white outline-none [color-scheme:dark]" />
              </label>
              <label className="min-w-0 px-4 py-3">
                <span className="block text-[11.5px] text-white/55">{t("Check-out")}</span>
                <input name="checkOut" type="date" required min={s.minOut} max={s.maxOut} value={s.checkOut}
                  onChange={(e) => s.setCheckOut(e.target.value)} aria-label={t("Check-out")}
                  className="mt-0.5 block w-full min-w-0 appearance-none bg-transparent p-0 text-left text-[15px] font-medium text-white outline-none [color-scheme:dark]" />
              </label>
            </div>

            <fieldset className="min-w-0 rounded-xl bg-white/[0.04] px-4 ring-1 ring-white/10">
              <legend className="sr-only">{t("Guests")}</legend>
              <div className="divide-y divide-white/10">
                <Stepper tone="bar" label={t("Adults")} fewer={t("Fewer adults")} more={t("More adults")} value={s.adults} onChange={s.setAdults} min={LIMITS.adults[0]} max={LIMITS.adults[1]} />
                <Stepper tone="bar" label={t("Children")} fewer={t("Fewer children")} more={t("More children")} value={s.kids} onChange={s.setKids} min={LIMITS.children[0]} max={LIMITS.children[1]} />
              </div>
              <input type="hidden" name="adults" value={s.adults} />
              <input type="hidden" name="children" value={s.kids} />
            </fieldset>

            <label className="relative block min-w-0 rounded-xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/10">
              <span className="block text-[11.5px] text-white/55">{t("Room type")}</span>
              <select name="type" defaultValue="" aria-label={t("Room type")}
                className="mt-0.5 block w-full cursor-pointer appearance-none bg-transparent p-0 pr-6 text-[15px] font-medium text-white outline-none [&>option]:bg-[#0d1530]">
                <option value="">{t("Any room type")}</option>
                {search.roomTypes.map((rt) => (
                  <option key={rt.slug} value={rt.slug}>
                    {t(rt.name)}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-white/50" strokeWidth={1.6} />
            </label>

            <button type="submit"
              className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#ffbe6b] text-[15px] font-semibold text-[#10172a] transition hover:bg-[#ffd08f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffbe6b]">
              {t("Show me the rooms")} <ArrowRight className="size-4" strokeWidth={2} aria-hidden="true" />
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
