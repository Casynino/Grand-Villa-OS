"use client";

import { useRef } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus, UtensilsCrossed, Wine } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass } from "./kit/button";
import { typeScale } from "./kit/tokens";
import { AddControl, type MenuOrder } from "./menu-order";
import type { MenuEntry, MenuSection } from "./menu-browser";
import { useT } from "@/i18n/client";

const n = (v: number) => v.toLocaleString("en-US");
const available = (e: MenuEntry) => e.sizes.some((s) => s.available);

/** Sections served cold: no steam over the plate. */
const COLD = new Set(["salads", "sandwiches"]);
const COLD_DISHES = /toast|coleslaw|karanga/;
export const isHot = (s: MenuSection, e: MenuEntry) => s.kind === "FOOD" && !COLD.has(s.slug) && !COLD_DISHES.test(e.key);

/** "TZS 9,000" — the currency small; "from" when sizes differ. */
export function Amount({ entry, value, className, large }: { entry?: MenuEntry; value?: number; className?: string; large?: boolean }) {
  const t = useT();
  const from = !!entry && entry.sizes.length > 1;
  const amount = value ?? (entry ? Math.min(...entry.sizes.map((s) => s.price)) : 0);
  return (
    <span className={cn("inline-flex shrink-0 items-baseline gap-1 whitespace-nowrap", className)}>
      {from && <span className="text-[13px] font-medium text-pub-muted">{t("from")}</span>}
      <span className="text-[13px] font-medium text-pub-muted">TZS</span>
      <span className={cn(typeScale.price, large ? "text-[1.625rem]" : "text-base", "leading-none text-pub-fg")}>{n(amount)}</span>
    </span>
  );
}

/** The food lifted out of its photograph; a photo uploaded in the app has no cut-out and shows as a round plate. */
export function Food({ entry, kind = "FOOD", sizes, className, lift, eager }: { entry: MenuEntry | null; kind?: MenuSection["kind"]; sizes: string; className?: string; lift?: boolean; eager?: boolean }) {
  const img = entry?.image;
  const Icon = kind === "DRINK" ? Wine : UtensilsCrossed;
  return (
    <span className={cn("relative grid place-items-center", lift && "transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.07] motion-reduce:transition-none", className)}>
      {!img ? <Icon className="size-6 text-white/40" strokeWidth={1.2} aria-hidden="true" />
        : img.cut ? <Image src={img.cut} alt="" fill sizes={sizes} loading={eager ? "eager" : undefined} draggable={false} className="object-contain drop-shadow-[0_10px_10px_rgb(0_0_0/0.55)]" />
        : <span className="relative aspect-square h-full overflow-hidden rounded-full"><Image src={img.src} alt="" fill sizes={sizes} className="object-cover" /></span>}
    </span>
  );
}

/** The evening table: the hotel's own restaurant out of focus behind it, the plate on the wood, and the glass screen (children). */
export function Table({ top, plate, children }: { top: React.Ref<HTMLDivElement>; plate: React.ReactNode; children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <div ref={top} id="menu" data-tone="night" className="relative isolate overflow-clip bg-[#0c0807] pt-[var(--pub-header-h)] text-pub-fg [--edge:calc(var(--pub-header-h)+9.5rem)] sm:[--edge:calc(var(--pub-header-h)+15rem)] lg:h-svh lg:min-h-[42rem] lg:[--edge:calc(var(--pub-header-h)+48%)]">
      <div className="absolute inset-x-0 top-0 -z-10 h-[var(--edge)]" aria-hidden="true">
        <Image src="/images/menu/evening-room.webp" alt="" fill priority sizes="100vw" className="object-cover object-[50%_35%]" />
        <span className="absolute inset-0 bg-linear-to-b from-black/25 via-transparent to-black/45" />
      </div>
      <div className="absolute inset-x-0 bottom-0 top-[var(--edge)] -z-10 border-t border-[#8a5a38]/45 bg-[linear-gradient(180deg,#2c1c14_0,#1a110d_7rem,#0c0807_22rem)]" aria-hidden="true" />
      <div className="mx-auto grid h-full max-w-[82rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-12 lg:px-8">
        <div className="relative z-10 min-w-0 lg:flex lg:h-full lg:flex-col lg:justify-center">{plate}</div>
        <div className="min-w-0 px-3 pb-10 sm:px-8 lg:flex lg:h-full lg:min-h-0 lg:items-start lg:px-0 lg:py-7 lg:[perspective:90rem]">
          <motion.div initial={reduced ? false : { opacity: 0, rotateX: 24, y: 60 }} animate={{ opacity: 1, rotateX: 0, y: 0 }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
            className="w-full rounded-[18px] border border-white/20 bg-[#1b1412]/60 shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9),inset_0_1px_0_rgb(255_255_255/0.18)] backdrop-blur-xl lg:flex lg:max-h-full lg:flex-col lg:overflow-hidden">
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

/** The plate: the chosen dish comes out of the menu in an arc, lands with a ring of light and — when it is a hot dish — steams. */
export function Plate({ entry, hot, drink, from, order, onOpen }: { entry: MenuEntry; hot: boolean; drink: boolean; from: DOMRect | null; order: MenuOrder; onOpen: (key: string) => void }) {
  const t = useT();
  const reduced = useReducedMotion();
  const spot = useRef<HTMLDivElement>(null);
  const single = entry.sizes.length === 1;
  // From its place on the glass to the plate, whatever the page is scrolled to.
  const start = () => {
    const to = spot.current?.getBoundingClientRect();
    if (!from || !to) return null;
    return { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), scale: from.width / to.width };
  };
  return (
    <div className="mx-auto w-full max-w-[34rem]">
      <div className="relative mx-auto h-[14.5rem] w-full max-w-[21rem] sm:h-[22rem] sm:max-w-[31rem] lg:h-[26rem] lg:max-w-[34rem]">
        {/* A black stoneware plate seen from the chair. */}
        <div className="absolute inset-x-[4%] bottom-0 aspect-[2.7/1]" aria-hidden="true">
          <span className="absolute inset-x-[4%] -bottom-[9%] h-1/2 rounded-[50%] bg-black/80 blur-xl" />
          <span className="absolute inset-0 rounded-[50%] bg-[linear-gradient(180deg,#4a4441_0%,#231f1d_38%,#0f0d0c_100%)] shadow-[inset_0_2px_1px_rgb(255_255_255/0.3),inset_0_-3px_4px_rgb(255_214_160/0.14)]" />
          <span className="absolute inset-x-[13%] bottom-[17%] top-[13%] rounded-[50%] bg-[radial-gradient(60%_80%_at_50%_30%,#2b2725,#151211_75%)] shadow-[inset_0_5px_10px_rgb(0_0_0/0.8),0_1px_0_rgb(255_255_255/0.14)]" />
          <span key={entry.key} className="absolute inset-[6%] rounded-[50%] border-2 border-gold opacity-0 motion-safe:animate-[menu-land_1.15s_ease-out]" />
        </div>
        <div ref={spot} className={cn("absolute", drink ? "inset-x-[24%] bottom-[15%] top-6" : "inset-x-[12%] bottom-[12%] top-2")}>
          <AnimatePresence initial={false}>
            <Landing key={entry.key} start={start} reduced={!!reduced}>
              <button type="button" onClick={() => onOpen(entry.key)} aria-haspopup="dialog" aria-label={entry.name} className="relative block size-full focus-visible:rounded-[12px] focus-visible:outline-2 focus-visible:outline-gold">
                {/* The small picture is already loaded from the glass, so the dish is never blank on its way. */}
                <Food entry={entry} sizes="8rem" className="absolute! inset-0" eager />
                {entry.image?.cut && <Image src={entry.image.cut} alt="" fill sizes="(min-width: 640px) 30rem, 80vw" loading="eager" draggable={false} className="object-contain" />}
              </button>
            </Landing>
          </AnimatePresence>
          {hot && !reduced && entry.image && (
            <span key={`steam-${entry.key}`} className="pointer-events-none absolute inset-x-[30%] top-[16%] flex justify-between" aria-hidden="true">
              {[0, 1, 2].map((i) => <i key={i} className="block h-16 w-5 rounded-full bg-white/55 opacity-0 blur-[9px]" style={{ animation: `menu-steam ${3.4 + i * 0.5}s ease-out ${0.9 + i * 0.8}s infinite` }} />)}
            </span>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 px-5 pb-6 pt-5 sm:px-8 lg:flex-col lg:gap-4 lg:px-0 lg:pb-0 lg:pt-7 lg:text-center" aria-live="polite">
        <div className="min-w-0">
          <p className={cn(typeScale.subheading, "text-balance")}>{entry.name}</p>
          {entry.description && <p className="mx-auto mt-2 hidden max-w-[26rem] text-[15px] leading-snug text-pub-muted lg:line-clamp-2">{entry.description}</p>}
          <Amount entry={entry} className="mt-2 lg:mt-3" />
        </div>
        {!available(entry) ? <span className="shrink-0 text-[15px] text-pub-muted">{t("Not today")}</span>
          : single ? <AddControl qty={order.qty(entry.sizes[0].id)} name={entry.name} onChange={(q) => order.setQty(entry.sizes[0].id, q)} />
          : <button type="button" onClick={() => onOpen(entry.key)} aria-haspopup="dialog" aria-label={t("Choose a size of {name}", { name: entry.name })} className={buttonClass({ variant: "primary", size: "md" })}>{t("Add")}</button>}
      </div>
    </div>
  );
}

function Landing({ start, reduced, children }: { start: () => { x: number; y: number; scale: number } | null; reduced: boolean; children: React.ReactNode }) {
  return (
    <motion.div className="absolute inset-0 origin-center"
      initial={reduced ? false : "menu"} animate="plate" exit={{ opacity: 0, scale: 0.82, y: 26, transition: { duration: reduced ? 0 : 0.22 } }}
      variants={{
        menu: () => { const a = start(); return a ? { x: a.x, y: a.y, scale: a.scale, rotate: -10, opacity: 1 } : { x: 0, y: -46, scale: 0.9, rotate: 0, opacity: 0 }; },
        plate: { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1, transition: reduced ? { duration: 0 } : { x: { duration: 0.7, ease: [0.3, 0, 0.2, 1] }, y: { type: "spring", duration: 0.85, bounce: 0.22 }, scale: { duration: 0.75, ease: [0.5, 0, 0.1, 1.25] }, rotate: { duration: 0.7 }, opacity: { duration: 0.3 } } },
      }}>
      {children}
    </motion.div>
  );
}

export const SHELF = "grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-2.5 lg:grid-cols-3 xl:grid-cols-4";
export const CELL = "relative flex h-full w-full flex-col items-center rounded-[12px] border border-transparent bg-white/[0.045] px-2 pb-3 pt-2.5 transition-colors duration-200 hover:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-gold motion-reduce:transition-none";

/** The dishes on the glass: touch one to have it on the plate; the plus orders it at once. Those without a photograph follow by name. */
export function Shelf({ entries, on, order, onServe, onOpen }: { entries: MenuEntry[]; on?: string; order: MenuOrder; onServe: (key: string, from: DOMRect) => void; onOpen: (key: string) => void }) {
  const pictured = entries.filter((e) => e.image);
  const plain = entries.filter((e) => !e.image);
  return (
    <>
      {pictured.length > 0 && (
        <ul className={pictured.length <= 4 ? "grid grid-cols-2 gap-2 sm:gap-2.5" : pictured.length <= 9 ? "grid grid-cols-3 gap-2 sm:gap-2.5" : SHELF}>
          {pictured.map((e) => (
            <li key={e.key} className="relative">
              <button type="button" aria-pressed={on === e.key} onClick={(ev) => onServe(e.key, (ev.currentTarget.firstElementChild ?? ev.currentTarget).getBoundingClientRect())}
                className={cn(CELL, "group", on === e.key && "border-gold/70 bg-white/10", !available(e) && "opacity-50")}>
                <Food entry={e} className="aspect-[4/3] w-full" sizes={pictured.length <= 4 ? "18rem" : pictured.length <= 9 ? "13rem" : "8rem"} lift />
                <span className="mt-2 line-clamp-2 text-center text-[13px] font-semibold leading-tight text-balance text-white">{e.name}</span>
                <Amount entry={e} className="mt-1 [&>span:last-child]:text-[13px] [&>span:not(:last-child)]:text-[13px]" />
              </button>
              <Quick e={e} order={order} onOpen={onOpen} className="absolute right-0 top-0" />
            </li>
          ))}
        </ul>
      )}
      {plain.length > 0 && (
        <ul className={cn("px-1", pictured.length > 0 && "mt-3")}>
          {plain.map((e) => (
            <li key={e.key} className="flex items-center gap-2 border-b border-white/10">
              <button type="button" onClick={() => onOpen(e.key)} aria-haspopup="dialog" className={cn("flex min-h-12 min-w-0 flex-1 items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-gold", !available(e) && "opacity-50")}>
                <span className="text-[15px] font-semibold leading-snug">{e.name}</span><Amount entry={e} />
              </button>
              <Quick e={e} order={order} onOpen={onOpen} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** A small plus: one more of this dish (or, when it comes in sizes, its card). It shows how many are in the order. */
function Quick({ e, order, onOpen, className }: { e: MenuEntry; order: MenuOrder; onOpen: (key: string) => void; className?: string }) {
  const t = useT();
  if (!available(e)) return null;
  const single = e.sizes.length === 1;
  const qty = e.sizes.reduce((sum, x) => sum + order.qty(x.id), 0);
  return (
    <button type="button" onClick={() => (single ? order.setQty(e.sizes[0].id, Math.min(20, qty + 1)) : onOpen(e.key))} aria-haspopup={single ? undefined : "dialog"}
      aria-label={!single ? t("Choose a size of {name}", { name: e.name }) : qty ? t("One more {name}", { name: e.name }) : t("Add {name}", { name: e.name })}
      className={cn("grid size-11 shrink-0 place-items-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold", className)}>
      <span className={cn("grid size-7 place-items-center rounded-full text-[13px] font-bold transition-colors duration-200", qty ? "bg-gold text-[#10172a]" : "border border-white/30 bg-black/35 text-white")}>
        {qty || <Plus className="size-3.5" strokeWidth={2.2} aria-hidden="true" />}
      </span>
    </button>
  );
}
