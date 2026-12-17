"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { BedDouble, ChevronDown, ChevronLeft, ChevronRight, Search, ShoppingBag, UtensilsCrossed, Wine, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass } from "./kit/button";
import { typeScale } from "./kit/tokens";
import { Amount, CELL, Food, isHot, Plate, Shelf, SHELF, Table } from "./menu-table";
import { AddControl, BasketPill, OrderDrawer, SHEET, useMenuOrder, WhoDialog, type MenuOrder } from "./menu-order";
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
const available = (e: MenuEntry) => e.sizes.some((s) => s.available);
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ARROW = "grid size-12 shrink-0 place-items-center rounded-full text-white/70 hover:text-white focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold";
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The public menu as a table in the evening: a screen of glass floats over it with the dishes lifted out of their photographs; touch
 * one and it comes out of the menu and lands on the plate, with its name, its price and the button to order it. The screen has two
 * levels — the sections, and one section's dishes. Everything can be ordered right here (the same live menu and restaurant flow as the
 * table and room QR codes). Links: /menu?item=… opens a dish, /menu#<section> a section.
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
  /** The glass shows the sections instead of one section's dishes. */
  const [choosing, setChoosing] = useState(false);
  /** The dish on the plate, and where on the glass it comes from (null: it is simply served). */
  const [served, setServed] = useState<{ key: string; from: DOMRect | null } | null>(null);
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

  // A link to one section (/menu#wine) opens it; the choice is kept in the address, so it can be shared and survives a reload.
  const go = useCallback((slug: string) => {
    setActive(slug);
    setChoosing(false);
    setServed(null);
    const url = new URL(window.location.href);
    url.hash = slug;
    window.history.replaceState(null, "", url);
  }, []);
  useEffect(() => {
    const read = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      if (!slug || !english.some((x) => x.slug === slug)) return;
      setActive(slug);
      setChoosing(false);
      setServed(null);
      top.current?.scrollIntoView({ block: "start" });
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [english]);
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
  const kind = sections.find((x) => x.slug === active)?.kind ?? "FOOD";
  const side = sections.filter((x) => x.kind === kind);
  const firstOf = (k: MenuSection["kind"]) => sections.find((x) => x.kind === k);
  const sides = (["FOOD", "DRINK"] as const).filter((k) => firstOf(k));
  const lastBar = [...sections].reverse().find((x) => x.bar)?.slug;

  const section = sections.find((x) => x.slug === active) ?? sections[0];
  const at = side.findIndex((x) => x.slug === active);
  const beside = (d: number) => side[(at + d + side.length) % side.length]?.slug ?? active;
  const everyEntry = sections.flatMap((x) => x.entries.map((e) => ({ s: x, e })));
  // What was touched; else the section's first dish with a photograph.
  const plate = everyEntry.find((x) => x.e.key === served?.key) ?? (section ? { s: section, e: section.entries.find((e) => e.image) ?? section.entries[0] } : null);
  const serve = (key: string, from: DOMRect) => {
    setServed({ key, from });
    if (top.current && top.current.getBoundingClientRect().top < -80) top.current.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  };

  return (
    <>
      <Table top={top} plate={plate?.e ? <Plate key="plate" entry={plate.e} hot={isHot(plate.s, plate.e)} drink={plate.s.kind === "DRINK"} from={served?.from ?? null} order={order} onOpen={setOpen} /> : null}>
        <div className="flex h-12 items-center gap-5 px-4 sm:px-5">
          <div role="group" aria-label={t("Food or drinks")} className={cn("flex gap-5", searchOpen && "hidden")}>
            {sides.map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => go(kind === k ? active : firstOf(k)!.slug)}
                className={cn("h-12 text-[15px] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold motion-reduce:transition-none", kind === k ? "text-gold" : "text-white/60 hover:text-white")}>
                {k === "FOOD" ? t("Food") : t("Drinks")}
              </button>
            ))}
          </div>
          <label id="menu-search" className={cn("min-w-0 flex-1", !searchOpen && "hidden")}>
            <span className="sr-only">{t("Search the menu")}</span>
            <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={t("Find a dish or drink")}
              className="h-11 w-full bg-transparent text-base text-white placeholder:text-white/55 focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
          </label>
          <button type="button" aria-expanded={searchOpen} aria-controls="menu-search"
            onClick={() => { if (searchOpen) { setSearching(false); setQ(""); } else setSearching(true); }}
            className="-mr-2.5 ml-auto grid size-11 shrink-0 place-items-center rounded-full text-white/75 hover:text-white focus-visible:outline-2 focus-visible:outline-gold">
            {searchOpen ? <X className="size-5" strokeWidth={1.6} aria-hidden="true" /> : <Search className="size-5" strokeWidth={1.6} aria-hidden="true" />}
            <span className="sr-only">{searchOpen ? t("Close search") : t("Search the menu")}</span>
          </button>
        </div>

        {needle ? (
          <section aria-label={t("Search the menu")} aria-live="polite" className="px-3 pb-4 pt-1 sm:px-4 lg:min-h-0 lg:overflow-y-auto">
            {flat.length === 0
              ? <p className="px-1 py-6 text-[15px] leading-relaxed text-white/70">{t("Nothing on the menu matches “{q}”. Try “chicken”, “fish”, “beer” or “whisky”.", { q })}</p>
              : <Shelf entries={flat.map((x) => x.e)} on={plate?.e?.key} order={order} onServe={serve} onOpen={setOpen} />}
          </section>
        ) : (
          <>
            <div className="flex items-center border-y border-white/10 px-1 sm:px-2">
              <button type="button" onClick={() => go(beside(-1))} aria-label={t("Previous")} className={ARROW}><ChevronLeft className="size-5" strokeWidth={1.6} aria-hidden="true" /></button>
              <button type="button" aria-expanded={choosing} aria-controls="menu-glass" onClick={() => setChoosing((v) => !v)}
                className="flex h-14 min-w-0 flex-1 items-center justify-center gap-2 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold">
                <span className={cn(typeScale.subheading, "truncate text-[1.375rem]")}>{section?.name}</span>
                <ChevronDown className={cn("size-5 shrink-0 text-gold transition-transform duration-200 motion-reduce:transition-none", choosing && "rotate-180")} strokeWidth={1.8} aria-hidden="true" />
              </button>
              <button type="button" onClick={() => go(beside(1))} aria-label={t("Next")} className={ARROW}><ChevronRight className="size-5" strokeWidth={1.6} aria-hidden="true" /></button>
            </div>
            <div id="menu-glass" key={choosing ? "sections" : active} className="px-3 pb-4 pt-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-300 sm:px-4 lg:min-h-0 lg:overflow-y-auto">
              {choosing ? (
                <nav aria-label={t("Menu sections")}>
                  <ul className={SHELF}>
                    {side.map((x) => {
                      const face = x.entries.find((e) => e.image);
                      return (
                        <li key={x.id}>
                          <a href={`#${x.slug}`} aria-current={x.slug === active ? "true" : undefined} onClick={(e) => { e.preventDefault(); go(x.slug); }} className={cn(CELL, "group", x.slug === active && "border-gold/70 bg-white/10")}>
                            <Food entry={face ?? null} kind={x.kind} className="aspect-[4/3] w-full" sizes="8rem" lift />
                            <span className="mt-2 block text-center text-[13px] font-semibold leading-tight text-balance text-white">{x.name}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              ) : section && (
                <section aria-label={section.name}>
                  <Shelf entries={section.entries} on={plate?.e?.key} order={order} onServe={serve} onOpen={setOpen} />
                  {(section.bar || section.slug === lastBar) && <p className="mt-4 px-1 text-[13px] leading-snug text-white/60">{t("Alcohol is served only to guests aged 18 and over — please drink responsibly.")}</p>}
                </section>
              )}
            </div>
          </>
        )}
      </Table>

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

/** One dish or drink, opened: big photo, what it is, the price or sizes, and how to order. */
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

  const multi = !!entry && entry.sizes.length > 1;
  const wa = entry ? whatsappOrder(t("Hello, I would like to order {name}.", { name: entry.name })) : null;
  const overPhoto = "grid size-11 place-items-center rounded-full border border-white/20 bg-black/45 text-white backdrop-blur-md transition-colors duration-200 hover:border-gold/70 hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none";
  return (
    <dialog ref={ref} aria-labelledby="dish-title" data-tone="paper"
      onClose={() => { onClose(); opener.current?.focus(); }}
      onClick={(e) => { if (e.target === e.currentTarget) ref.current?.close(); }}
      onKeyDown={(e) => { if (!onMove) return; if (e.key === "ArrowRight") { e.preventDefault(); onMove(1); } if (e.key === "ArrowLeft") { e.preventDefault(); onMove(-1); } }}
      className={cn(SHEET, "max-w-[40rem]")}>
      {entry && section && (
        <div className="flex max-h-[92dvh] flex-col">
          <div className="relative aspect-[16/11] shrink-0 bg-[#141926] sm:aspect-[4/3]" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <span key={entry.key} className="absolute inset-0 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
              <Photo entry={entry} sizes="(min-width: 640px) 640px, 100vw" eager />
            </span>
            <span className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/45 to-transparent" aria-hidden="true" />
            {entry.image?.stock && <StockTag className="absolute left-4 top-4" />}
            <button type="button" onClick={() => ref.current?.close()} aria-label={t("Close")} autoFocus className={cn(overPhoto, "absolute right-3 top-3")}>
              <X className="size-5" strokeWidth={1.6} aria-hidden="true" />
            </button>
            {onMove && (
              <span className="absolute bottom-3 right-3 flex gap-2">
                <button type="button" onClick={() => onMove(-1)} aria-label={t("Previous")} className={overPhoto}><ChevronLeft className="size-5" strokeWidth={1.6} aria-hidden="true" /></button>
                <button type="button" onClick={() => onMove(1)} aria-label={t("Next")} className={overPhoto}><ChevronRight className="size-5" strokeWidth={1.6} aria-hidden="true" /></button>
              </span>
            )}
          </div>
          <div className="overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-8 sm:pb-8 sm:pt-7">
            <p className={cn(typeScale.eyebrow, "flex items-center gap-2 text-pub-eyebrow")}>
              {section.kind === "DRINK" ? <Wine className="size-3.5" strokeWidth={1.6} aria-hidden="true" /> : <UtensilsCrossed className="size-3.5" strokeWidth={1.6} aria-hidden="true" />}
              {section.name}{entry.subcategory && entry.subcategory !== section.name ? ` · ${entry.subcategory}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <h2 id="dish-title" className="font-display text-[clamp(1.875rem,1.6rem+1vw,2.375rem)] font-medium leading-[1.05] text-balance">{entry.name}</h2>
              {!multi && <Amount value={entry.sizes[0].price} large />}
            </div>
            {entry.description && <p className={cn(typeScale.body, "mt-3 text-pub-muted")}>{entry.description}</p>}

            {multi && (
              <ul className="mt-5 border-t border-pub-line">
                {entry.sizes.map((x) => (
                  <li key={x.id} className={cn("flex items-center gap-3 border-b border-pub-line py-2.5", !x.available && "opacity-55")}>
                    <span className={cn(typeScale.meta, "mr-auto text-pub-fg min-[380px]:mr-0")}>{x.label}</span>
                    <span aria-hidden="true" className="mb-1 hidden min-w-6 flex-1 self-end border-b border-dotted border-pub-fg/25 min-[380px]:block" />
                    <Amount value={x.price} />
                    <AddControl qty={order.qty(x.id)} name={`${entry.name} ${x.label}`} size="sm" disabled={!x.available} onChange={(q) => order.setQty(x.id, q)} />
                  </li>
                ))}
              </ul>
            )}
            {!available(entry) && <p className="mt-4 border-l-2 border-gold/60 pl-4 text-sm font-medium text-pub-fg">{t("Not available today — ask the restaurant what's fresh.")}</p>}

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {!multi && available(entry) && (
                <div className="flex items-center gap-3">
                  <AddControl qty={order.qty(entry.sizes[0].id)} name={entry.name} onChange={(q) => order.setQty(entry.sizes[0].id, q)} />
                  {order.qty(entry.sizes[0].id) > 0 && <span className="text-sm tabular-nums text-pub-muted">{t("In your order · {amount}", { amount: `TZS ${n(entry.sizes[0].price * order.qty(entry.sizes[0].id))}` })}</span>}
                </div>
              )}
              {wa && <a href={wa} target="_blank" rel="noopener" className="inline-flex min-h-11 items-center self-start text-[13px] font-medium text-pub-muted underline decoration-pub-line underline-offset-4 transition-colors duration-200 hover:text-pub-fg hover:decoration-gold motion-reduce:transition-none sm:self-auto">{t("Or ask on WhatsApp")}</a>}
            </div>
            {order.count > 0 && (
              <button type="button" onClick={onReview} className={buttonClass({ variant: "primary", size: "md", full: true, className: "mt-5 justify-between px-5" })}>
                <span className="flex min-w-0 items-center gap-2.5">
                  <ShoppingBag className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />
                  <span className="truncate">{t("View your order · {n}", { n: order.count })}<span className="sr-only"> {t.plural(order.count, "item", "items")}</span></span>
                </span>
                <span className="shrink-0 font-display text-[1.125rem] font-medium normal-case tracking-normal tabular-nums lining-nums">TZS {n(order.subtotal)}</span>
              </button>
            )}
            <p className="mt-5 flex items-start gap-2.5 border-t border-pub-line pt-4 text-[13px] leading-relaxed text-pub-muted">
              <BedDouble className="mt-0.5 size-4 shrink-0 text-pub-eyebrow" strokeWidth={1.6} aria-hidden="true" />
              {t("Staying with us? Scan the QR card in your room — we bring it up and add it to your room bill ({amount} delivery).", { amount: `TZS ${n(roomServiceFee)}` })}
            </p>
          </div>
        </div>
      )}
    </dialog>
  );
}
