"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronLeft, ChevronRight, Minus, Plus, Search, UtensilsCrossed, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SHEET, SheetClose, SheetHandle } from "./kit/sheet";
import { BoardSection } from "./menu-board";
import { BasketPill, OrderDrawer, useMenuOrder, WhoDialog, type MenuOrder } from "./menu-order";
import { useT } from "@/i18n/client";

export type MenuSize = { id: string; label: string | null; price: number; available: boolean };
export type MenuEntry = {
  /** Stable, readable key for links (?item=…). */
  key: string;
  name: string;
  description: string | null;
  subcategory: string | null;
  /** `stock`: a licensed stock photo — shown with the "Illustrative" tag where it is large. */
  image: { src: string; alt: string; stock?: boolean; /** The food alone, lifted out of the photo. */ cut?: string | null } | null;
  /** One entry per size of the same drink (Jameson 750ML / 500ML / 250ML); a single entry for everything else. */
  sizes: MenuSize[];
};
export type MenuSection = { id: string; slug: string; name: string; description: string | null; kind: "FOOD" | "DRINK"; bar: boolean; entries: MenuEntry[] };

const n = (v: number) => v.toLocaleString("en-US");
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const STEP = "grid size-11 place-items-center rounded-full text-pub-fg hover:bg-pub-fg/[0.08] focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-40";

/**
 * The public menu, like a printed one, over the evening sky of the site: all the food (or all the drinks) open on one page, section after section, every
 * dish on its plate with its price beside it. A slim bar (a column on a computer) jumps to a section, switches food and drinks and
 * searches. Everything can be ordered right here (the same live menu and restaurant flow as the table and room QR codes).
 * Links: /menu?item=… opens a dish, /menu#<section> goes to a section.
 */
export function MenuBrowser({ sections: english, whatsapp, roomServiceFee, initialItem = null, online, start = "FOOD" }: {
  sections: MenuSection[]; whatsapp: string | null; roomServiceFee: number;
  /** Paying now by mobile money (nTZS) is on for the restaurant. */
  online: boolean;
  /** From a shared link (/menu?item=…): open that dish or drink straight away. */
  initialItem?: string | null;
  /** Which side of the menu is open first (the bar page opens on the drinks). */
  start?: "FOOD" | "DRINK";
}) {
  const t = useT();
  // The hotel's dishes and sections in the visitor's language (the saved translation, else the default, else English).
  const sections = useMemo(() => english.map((s) => ({
    ...s, name: t(s.name), description: s.description ? t(s.description) : null,
    entries: s.entries.map((e) => ({ ...e, name: t(e.name), description: e.description ? t(e.description) : null, subcategory: e.subcategory ? t(e.subcategory) : null })),
  })), [english, t]);
  // Search finds a dish by its English AND by what this visitor reads (a Chinese visitor types Chinese).
  const findText = useMemo(() => new Map(english.flatMap((s, si) => s.entries.map((e, ei) => {
    const shown = sections[si].entries[ei];
    return [e.key, norm(`${e.name} ${e.description ?? ""} ${e.subcategory ?? ""} ${s.name} ${shown.name} ${shown.description ?? ""} ${shown.subcategory ?? ""} ${sections[si].name}`)] as const;
  }))), [english, sections]);
  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);
  /** On a phone: the list of sections is open under the bar. */
  const [choosing, setChoosing] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(() => (sections.find((x) => initialItem && x.entries.some((e) => e.key === initialItem)) ?? sections.find((x) => x.kind === start) ?? sections[0])?.slug ?? "");
  const top = useRef<HTMLDivElement>(null);
  const [openKey, setOpenKey] = useState<string | null>(() => (initialItem && sections.some((s) => s.entries.some((e) => e.key === initialItem)) ? initialItem : null));
  // Ordering: every size of every dish or drink is one menu item the restaurant takes orders with.
  const orderItems = useMemo(() => sections.flatMap((s) => s.entries.flatMap((e) => e.sizes.map((x) => ({
    id: x.id, name: x.label ? `${e.name} ${x.label}` : e.name, price: x.price, available: x.available, image: e.image?.src ?? null,
  })))), [sections]);
  const order = useMenuOrder(orderItems);
  const [reviewing, setReviewing] = useState(false);
  const closeReview = useCallback(() => setReviewing(false), []);

  // Search: name, description, kind of drink or section.
  const needle = norm(q.trim());
  const shown = useMemo(() => {
    if (!needle) return sections;
    return sections
      .map((s) => ({ ...s, entries: s.entries.filter((e) => findText.get(e.key)?.includes(needle)) }))
      .filter((s) => s.entries.length);
  }, [sections, needle, findText]);
  const flat = useMemo(() => shown.flatMap((s) => s.entries.map((e) => ({ s, e }))), [shown]);
  const openAt = flat.findIndex((x) => x.e.key === openKey);
  const current = openAt >= 0 ? flat[openAt] : null;

  // A link to one section (/menu#wine) goes there; the choice is kept in the address, so it can be shared and survives a reload.
  const goTo = useRef<string | null>(null);
  const [jump, setJump] = useState(0);
  const go = useCallback((slug: string) => {
    goTo.current = slug;
    setActive(slug);
    setChoosing(false);
    setSearching(false);
    setQ("");
    setJump((v) => v + 1);
    const url = new URL(window.location.href);
    url.hash = slug;
    window.history.replaceState(null, "", url);
  }, []);
  useEffect(() => {
    const slug = goTo.current;
    goTo.current = null;
    if (slug) document.getElementById(`menu-${slug}`)?.scrollIntoView({ block: "start" });
  }, [jump]);
  useEffect(() => {
    const read = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      if (slug && english.some((x) => x.slug === slug)) go(slug);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [english, go]);
  // The bar follows the reading: the section under it is the one it names.
  const kind = sections.find((x) => x.slug === active)?.kind ?? "FOOD";
  useEffect(() => {
    const board = top.current;
    if (!board || needle) return;
    const seen = new IntersectionObserver((hits) => {
      const hit = hits.find((x) => x.isIntersecting);
      if (hit) setActive((hit.target as HTMLElement).dataset.menuSection!);
    }, { rootMargin: "-30% 0px -69% 0px" });
    board.querySelectorAll("[data-menu-section]").forEach((x) => seen.observe(x));
    return () => seen.disconnect();
  }, [kind, needle]);
  useEffect(() => { if (searching) searchRef.current?.focus(); }, [searching]);

  // Shareable cards: the open dish or drink is kept in the address (?item=…).
  const setOpen = useCallback((key: string | null) => {
    setOpenKey(key);
    const url = new URL(window.location.href);
    if (key) url.searchParams.set("item", key); else url.searchParams.delete("item");
    window.history.replaceState(null, "", url);
  }, []);

  const whatsappOrder = (text: string) => (whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}` : null);
  const searchOpen = searching || q !== "";
  const side = sections.filter((x) => x.kind === kind);
  const firstOf = (k: MenuSection["kind"]) => sections.find((x) => x.kind === k);
  const sides = (["FOOD", "DRINK"] as const).filter((k) => firstOf(k));
  const lastBar = [...sections].reverse().find((x) => x.bar)?.slug;

  const section = sections.find((x) => x.slug === active) ?? sections[0];
  const alcohol = t("Alcohol is served only to guests aged 18 and over — please drink responsibly.");
  const focus = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold";

  return (
    <>
      <div ref={top} id="menu" data-tone="night" className="tone-night relative pt-[var(--pub-header-h)] text-pub-fg">
        <span className="pointer-events-none absolute inset-x-0 top-0 h-[60rem] max-h-full bg-[radial-gradient(70%_60%_at_18%_0%,rgb(255_214_160/0.13),transparent)]" aria-hidden="true" />
        <div className="relative mx-auto max-w-[84rem] lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16 lg:px-10">
          <div className="sticky top-[var(--pub-header-h)] z-20 border-b border-white/12 bg-[#0a1122]/95 backdrop-blur-md lg:top-[calc(var(--pub-header-h)+2.5rem)] lg:mt-10 lg:self-start lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
            <div className="flex h-[3.25rem] items-center gap-4 px-5 sm:px-8 lg:px-0">
              <div role="group" aria-label={t("Food or drinks")} className={cn("flex shrink-0 gap-4 lg:gap-5", searchOpen && "hidden")}>
                {sides.map((k) => (
                  <button key={k} type="button" aria-pressed={kind === k} onClick={() => go(firstOf(k)!.slug)}
                    className={cn("h-11 text-[15px] font-semibold transition-colors duration-200 motion-reduce:transition-none lg:text-lg", focus, kind === k ? "text-gold" : "text-white/60 hover:text-white")}>
                    {k === "FOOD" ? t("Food") : t("Drinks")}
                  </button>
                ))}
              </div>
              <button type="button" aria-expanded={choosing} aria-controls="menu-sections" onClick={() => setChoosing((v) => !v)}
                className={cn("ml-auto flex h-11 min-w-0 items-center gap-1.5 text-[15px] font-medium text-white lg:hidden", focus, searchOpen && "hidden")}>
                <span className="truncate">{section?.name}</span>
                <ChevronDown className={cn("size-4 shrink-0 text-gold transition-transform duration-200 motion-reduce:transition-none", choosing && "rotate-180")} strokeWidth={2} aria-hidden="true" />
              </button>
              <label id="menu-search" className={cn("min-w-0 flex-1", !searchOpen && "hidden")}>
                <span className="sr-only">{t("Search the menu")}</span>
                <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={t("Find a dish or drink")}
                  className="h-11 w-full bg-transparent text-base text-white placeholder:text-white/55 focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
              </label>
              <button type="button" aria-expanded={searchOpen} aria-controls="menu-search"
                onClick={() => { setChoosing(false); if (searchOpen) { setSearching(false); setQ(""); } else setSearching(true); }}
                className={cn("-mr-2.5 grid size-11 shrink-0 place-items-center rounded-full text-white/75 hover:text-white lg:ml-auto", focus)}>
                {searchOpen ? <X className="size-5" strokeWidth={1.6} aria-hidden="true" /> : <Search className="size-5" strokeWidth={1.6} aria-hidden="true" />}
                <span className="sr-only">{searchOpen ? t("Close search") : t("Search the menu")}</span>
              </button>
            </div>
            <nav id="menu-sections" aria-label={t("Menu sections")} className={cn("absolute inset-x-0 top-full max-h-[calc(100svh-var(--pub-header-h)-3.25rem)] overflow-y-auto border-b border-white/12 bg-[#0a1122] px-5 pb-4 pt-1 shadow-[0_30px_40px_-10px_rgb(0_0_0/0.8)] sm:px-8 lg:static lg:mt-2 lg:block lg:max-h-[calc(100svh-var(--pub-header-h)-8rem)] lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none", !choosing && "hidden")}>
              <ul className="grid grid-cols-2 gap-x-6 lg:block">
                {side.map((x) => (
                  <li key={x.id}>
                    <a href={`#${x.slug}`} aria-current={x.slug === active ? "true" : undefined} onClick={(e) => { e.preventDefault(); go(x.slug); }}
                      className={cn("flex min-h-11 items-center py-1 text-[15px] leading-snug transition-colors duration-200 motion-reduce:transition-none lg:min-h-9", focus, x.slug === active ? "font-semibold text-gold" : "text-white/70 hover:text-white")}>
                      {x.name}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="min-w-0 px-5 pb-16 sm:px-8 lg:px-0 lg:pb-28" aria-live={needle ? "polite" : undefined}>
            {needle && flat.length === 0 && <p className="min-h-[50svh] pt-8 text-[15px] leading-relaxed text-white/70">{t("Nothing on the menu matches “{q}”. Try “chicken”, “fish”, “beer” or “whisky”.", { q })}</p>}
            {(needle ? shown : side).map((x) => (
              <BoardSection key={x.id} section={x} order={order} onOpen={setOpen} note={x.bar || x.slug === lastBar ? alcohol : null} />
            ))}
          </div>
        </div>
      </div>

      <DishCard entry={current?.e ?? null} section={current?.s ?? null} roomServiceFee={roomServiceFee} whatsappOrder={whatsappOrder} order={order}
        onReview={() => { setOpen(null); setReviewing(true); }}
        onClose={() => setOpen(null)}
        onMove={flat.length > 1 ? (d) => { const x = flat[(openAt + d + flat.length) % flat.length]; if (x) setOpen(x.e.key); } : null} />

      <BasketPill order={order} onOpen={() => { setOpen(null); setReviewing(true); }} />
      <OrderDrawer open={reviewing} order={order} onClose={closeReview} online={online} />
      <WhoDialog order={order} />
    </>
  );
}

/** The honest label on a stock photo (same look as the kit's IllustrativeTag). */
function StockTag({ className }: { className?: string }) {
  const t = useT();
  return (
    <span className={cn("pointer-events-none inline-flex items-center rounded-full bg-black/50 px-2.5 py-1 text-[13px] font-medium leading-none text-white/85 backdrop-blur-sm", className)}>
      {t("Illustrative")}
    </span>
  );
}

/** A dish or drink photo filling its frame; an espresso tile with a quiet mark when there is none. */
function Photo({ entry, sizes, className, decorative, eager }: { entry: MenuEntry; sizes: string; className?: string; decorative?: boolean; eager?: boolean }) {
  const t = useT();
  if (!entry.image) {
    return (
      <span className={cn("grid size-full place-items-center bg-[color-mix(in_oklab,var(--pub-tone)_8%,transparent)] text-pub-faint", className)}>
        <UtensilsCrossed className="size-5" strokeWidth={1.3} aria-hidden="true" />
      </span>
    );
  }
  return <Image src={entry.image.src} alt={decorative ? "" : t(entry.image.alt)} fill sizes={sizes} loading={eager ? "eager" : undefined} className={cn("object-cover", className)} />;
}

/** One dish or drink, opened: its photo beside the name and price, the sizes to touch, then the two ways on — add it, or order now. */
function DishCard({ entry, section, roomServiceFee, whatsappOrder, order, onReview, onClose, onMove }: {
  entry: MenuEntry | null; section: MenuSection | null; roomServiceFee: number; whatsappOrder: (text: string) => string | null; order: MenuOrder;
  onReview: () => void; onClose: () => void; onMove: ((d: number) => void) | null;
}) {
  const t = useT();
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (entry && !d.open) { opener.current = document.activeElement as HTMLElement | null; d.showModal(); }
    if (!entry && d.open) d.close();
  }, [entry]);

  // A sideways swipe on the photo moves to the next or previous dish.
  function onTouchStart(e: React.TouchEvent) {
    const p = e.touches[0];
    touch.current = p ? { x: p.clientX, y: p.clientY } : null;
  }
  function onTouchEnd(e: React.TouchEvent) {
    const start = touch.current;
    const p = e.changedTouches[0];
    touch.current = null;
    if (!start || !p || !onMove) return;
    const dx = p.clientX - start.x;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(p.clientY - start.y) * 1.4) onMove(dx < 0 ? 1 : -1);
  }

  // The size they touched; else the first one there is today.
  const [picked, setPicked] = useState<string | null>(null);
  const size = entry ? entry.sizes.find((x) => x.id === picked) ?? entry.sizes.find((x) => x.available) ?? entry.sizes[0] : null;
  const qty = size ? order.qty(size.id) : 0;
  // "Order now" goes on to the order as soon as the item is in it (someone new says who they are first).
  const goOn = useRef<string | null>(null);
  useEffect(() => { if (size && goOn.current === size.id && qty > 0) { goOn.current = null; onReview(); } }, [size, qty, onReview]);
  const wa = entry ? whatsappOrder(t("Hello, I would like to order {name}.", { name: entry.name })) : null;
  const round = "grid size-9 place-items-center rounded-full bg-black/40 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none";
  return (
    <dialog ref={ref} aria-labelledby="dish-title" data-tone="paper"
      onClose={() => { onClose(); opener.current?.focus(); }}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}
      onKeyDown={(e) => { if (!onMove) return; if (e.key === "ArrowRight") { e.preventDefault(); onMove(1); } if (e.key === "ArrowLeft") { e.preventDefault(); onMove(-1); } }}
      className={cn(SHEET, "max-w-[35rem]")}>
      {entry && section && size && (
        <div className="max-h-[92dvh] overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-7 sm:pb-7 sm:pt-7">
          <SheetHandle />
          <div className="relative mt-4 sm:mt-0" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[22px] bg-pub-fg/[0.06] shadow-[0_24px_50px_-30px_rgba(0,0,0,0.9)]">
              <span key={entry.key} className="absolute inset-0 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300"><Photo entry={entry} sizes="(min-width: 640px) 560px, 100vw" eager /></span>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/45 to-transparent" />
              {entry.image?.stock && <StockTag className="absolute bottom-3 left-3" />}
              {onMove && (
                <span className="absolute bottom-3 right-3 flex gap-2">
                  <button type="button" onClick={() => onMove(-1)} aria-label={t("Previous")} className={round}><ChevronLeft className="size-[1.125rem]" strokeWidth={1.8} aria-hidden="true" /></button>
                  <button type="button" onClick={() => onMove(1)} aria-label={t("Next")} className={round}><ChevronRight className="size-[1.125rem]" strokeWidth={1.8} aria-hidden="true" /></button>
                </span>
              )}
            </div>
            <SheetClose onClick={() => ref.current?.close()} autoFocus className="absolute right-3 top-3 m-0 size-9 bg-black/40 text-white backdrop-blur-sm hover:bg-black/60 hover:text-white [&>svg]:size-[1.125rem]" />
          </div>
          <p className="mt-5 text-[12.5px] font-medium text-gold">{section.name}</p>
          <div className="mt-1 flex items-start justify-between gap-4">
            <h2 id="dish-title" className="font-display text-[1.375rem] font-semibold leading-tight text-balance sm:text-[1.625rem]">{entry.name}</h2>
            <p className="shrink-0 pt-1 text-[16px] font-semibold tabular-nums text-gold">TZS {n(size.price)}</p>
          </div>
          {entry.description && <p className="mt-3 text-[14px] leading-relaxed text-pub-muted">{entry.description}</p>}

          {entry.sizes.length > 1 && (
            <div role="group" aria-labelledby="dish-size" className="mt-5">
              <p id="dish-size" className="text-[13px] text-pub-muted">{t("Choose a size")}</p>
              <div className="mt-2.5 flex flex-wrap gap-2.5">
                {entry.sizes.map((x) => (
                  <button key={x.id} type="button" aria-pressed={x.id === size.id} disabled={!x.available} onClick={() => setPicked(x.id)}
                    className={cn("min-h-10 rounded-full border px-4 text-[14px] font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:line-through disabled:opacity-45 motion-reduce:transition-none",
                      x.id === size.id ? "border-gold bg-gold text-[#1a1206] shadow-[0_8px_20px_-8px_rgba(255,170,70,0.8)]" : "border-pub-fg/20 hover:border-pub-fg/60")}>
                    {x.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {size.available ? (
            <div className="mt-6 flex items-center gap-3">
              {qty > 0 ? (
                <div className="flex h-12 shrink-0 items-center gap-1">
                  <button type="button" onClick={() => order.setQty(size.id, qty - 1)} aria-label={t("One less {name}", { name: entry.name })} className={cn(STEP, "size-10 bg-pub-fg/[0.08]")}><Minus className="size-4" aria-hidden="true" /></button>
                  <span className="w-7 text-center text-[16px] font-semibold tabular-nums" aria-live="polite">{qty}</span>
                  <button type="button" disabled={qty >= 20} onClick={() => order.setQty(size.id, qty + 1)} aria-label={t("One more {name}", { name: entry.name })} className={cn(STEP, "size-10 bg-pub-fg/[0.08]")}><Plus className="size-4" aria-hidden="true" /></button>
                </div>
              ) : (
                <button type="button" onClick={() => { goOn.current = null; order.setQty(size.id, 1); }} aria-label={t("Add to order")} title={t("Add to order")}
                  className="grid size-12 shrink-0 place-items-center rounded-full border border-pub-fg/25 text-pub-fg transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"><Plus className="size-5" aria-hidden="true" /></button>
              )}
              <button type="button" onClick={() => { if (qty > 0) onReview(); else { goOn.current = size.id; order.setQty(size.id, 1); } }}
                className="flex h-12 min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-gold px-5 text-[14.5px] font-semibold text-[#1a1206] shadow-[0_12px_28px_-12px_rgba(255,170,70,0.9)] transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                <span className="truncate">{qty > 0 ? t("View your order") : t("Order now")}</span>
                <span className="shrink-0 border-l border-[#1a1206]/20 pl-3 tabular-nums">TZS {n(size.price * Math.max(1, qty))}</span>
              </button>
            </div>
          ) : <p className="mt-6 text-[15px] font-medium">{t("Not available today — ask the restaurant what's fresh.")}</p>}

          {wa && <a href={wa} target="_blank" rel="noopener" className="mt-3 inline-flex min-h-10 items-center text-[13.5px] font-medium underline decoration-gold underline-offset-[6px] hover:decoration-current focus-visible:outline-2 focus-visible:outline-gold">{t("Or ask on WhatsApp")}</a>}
          <p className="mt-1 text-[12px] leading-relaxed text-pub-muted">
            {t("Staying with us? Scan the QR card in your room — we bring it up and add it to your room bill ({amount} delivery).", { amount: `TZS ${n(roomServiceFee)}` })}
          </p>
        </div>
      )}
    </dialog>
  );
}
