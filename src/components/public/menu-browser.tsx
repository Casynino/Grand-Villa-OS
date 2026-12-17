"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { BedDouble, ChevronDown, ChevronLeft, ChevronRight, Plus, Search, ShoppingBag, UtensilsCrossed, Wine, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonClass } from "./kit/button";
import { typeScale } from "./kit/tokens";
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
  image: { src: string; alt: string; stock?: boolean } | null;
  /** One entry per size of the same drink (Jameson 750ML / 500ML / 250ML); a single entry for everything else. */
  sizes: MenuSize[];
};
export type MenuSection = { id: string; slug: string; name: string; description: string | null; kind: "FOOD" | "DRINK"; bar: boolean; entries: MenuEntry[] };

const n = (v: number) => v.toLocaleString("en-US");
const minPrice = (e: MenuEntry) => Math.min(...e.sizes.map((s) => s.price));
const available = (e: MenuEntry) => e.sizes.some((s) => s.available);
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The public menu, told in photographs: Food or Drinks, every section as a round picture, then the chosen section's dishes as large
 * photographs with the name, the price and a plus to order. A drink without a photograph is a plain line under the pictures. Any dish
 * opens its own card; everything can be ordered right here (the same live menu and restaurant flow as the table and room QR codes).
 * Links: /menu?item=… opens a dish, /menu#<section> a section.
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
  /** Phones: every section's picture is showing, not just the first ones. */
  const [allSections, setAllSections] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(() => (sections.find((x) => initialItem && x.entries.some((e) => e.key === initialItem)) ?? sections.find((x) => x.kind === start) ?? sections[0])?.slug ?? "");
  const top = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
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
  const go = useCallback((slug: string, to: "dishes" | "top" = "dishes") => {
    setActive(slug);
    setAllSections(false);
    const url = new URL(window.location.href);
    url.hash = slug;
    window.history.replaceState(null, "", url);
    // After the new section is on the page, so the scroll lands on its first dish.
    requestAnimationFrame(() => (to === "top" ? top : list).current?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" }));
  }, []);
  useEffect(() => {
    const read = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      if (!slug || !english.some((x) => x.slug === slug)) return;
      setActive(slug);
      requestAnimationFrame(() => list.current?.scrollIntoView({ block: "start" }));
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
  // Phones show two rows of sections (the open one always among them) and the rest behind "More".
  const folds = side.length > 8;
  const first = side.slice(0, 7);
  const upFront = new Set((first.some((x) => x.slug === active) ? first : [...side.slice(0, 6), ...side.filter((x) => x.slug === active)]).map((x) => x.slug));
  const firstOf = (k: MenuSection["kind"]) => sections.find((x) => x.kind === k);
  const sides = (["FOOD", "DRINK"] as const).filter((k) => firstOf(k));
  const lastBar = [...sections].reverse().find((x) => x.bar)?.slug;

  return (
    <>
      <div ref={top} id="menu" className="scroll-mt-header mx-auto w-full max-w-[76rem] px-5 text-pub-fg sm:px-8">
        <div className="sticky top-header z-30 -mx-5 border-b border-pub-line bg-[var(--pub-paper)] px-5 shadow-[0_0_0_100vmax_var(--pub-paper)] [clip-path:inset(0_-100vmax)] sm:-mx-8 sm:px-8">
          <div className="flex h-14 items-center justify-between gap-4">
            <div role="group" aria-label={t("Food or drinks")} className={cn("flex gap-7", searchOpen && "max-md:hidden")}>
              {sides.map((k) => (
                <button key={k} type="button" aria-pressed={kind === k && !needle} onClick={() => { setQ(""); setSearching(false); go(kind === k ? active : firstOf(k)!.slug, "top"); }}
                  className={cn(typeScale.subheading, "h-14 border-b-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none",
                    kind === k && !needle ? "border-gold text-pub-fg" : "border-transparent text-pub-muted hover:text-pub-fg")}>
                  {k === "FOOD" ? t("Food") : t("Drinks")}
                </button>
              ))}
            </div>
            <label id="menu-search" className={cn("relative min-w-0 flex-1 md:max-w-72", !searchOpen && "max-md:hidden")}>
              <span className="sr-only">{t("Search the menu")}</span>
              <Search className="pointer-events-none absolute left-0 top-1/2 size-4 -translate-y-1/2 text-pub-muted" strokeWidth={1.6} aria-hidden="true" />
              <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={t("Find a dish or drink")}
                className="h-11 w-full bg-transparent pl-7 pr-10 text-base text-pub-fg placeholder:text-pub-muted focus:outline-none focus-visible:shadow-[0_1px_0_var(--color-gold)] [&::-webkit-search-cancel-button]:hidden" />
              {q && (
                <button type="button" onClick={() => { setQ(""); searchRef.current?.focus(); }} aria-label={t("Clear search")}
                  className="absolute -right-2 top-0 hidden size-11 place-items-center text-pub-muted hover:text-pub-fg focus-visible:outline-2 focus-visible:outline-gold md:grid">
                  <X className="size-4" strokeWidth={1.8} aria-hidden="true" />
                </button>
              )}
            </label>
            <button type="button" aria-expanded={searchOpen} aria-controls="menu-search"
              onClick={() => { if (searchOpen) { setSearching(false); setQ(""); } else setSearching(true); }}
              className="-mr-3 grid size-11 shrink-0 place-items-center rounded-full text-pub-muted hover:text-pub-fg focus-visible:outline-2 focus-visible:outline-gold md:hidden">
              {searchOpen ? <X className="size-5" strokeWidth={1.6} aria-hidden="true" /> : <Search className="size-5" strokeWidth={1.6} aria-hidden="true" />}
              <span className="sr-only">{searchOpen ? t("Close search") : t("Search the menu")}</span>
            </button>
          </div>
        </div>

        {!needle && (
          <nav aria-label={t("Menu sections")} className="pt-5 md:pt-8">
            <ul className={cn("grid grid-cols-4 gap-x-2 gap-y-4 md:gap-y-6", side.length > 10 ? "md:grid-cols-8" : "md:grid-cols-5 lg:grid-cols-10")}>
              {side.map((x) => {
                const on = x.slug === active;
                const face = x.entries.find((e) => e.image);
                return (
                  <li key={x.id} className={cn(folds && !allSections && !upFront.has(x.slug) && "max-md:hidden")}>
                    <a href={`#${x.slug}`} aria-current={on ? "true" : undefined} onClick={(e) => { e.preventDefault(); go(x.slug); }}
                      className="group flex flex-col items-center gap-2 rounded-[6px] text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                      <span className={cn("relative block size-[4.25rem] overflow-hidden rounded-full ring-2 ring-offset-2 ring-offset-[var(--pub-paper)] transition-shadow duration-200 motion-reduce:transition-none md:size-20 lg:size-[5.5rem]", on ? "ring-gold" : "ring-transparent group-hover:ring-pub-line")}>
                        {face ? <Photo entry={face} sizes="6rem" decorative eager className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" /> : <Blank kind={x.kind} />}
                      </span>
                      <span className={cn("text-[13px] leading-tight text-balance md:text-sm", on ? "font-semibold text-pub-fg" : "text-pub-muted group-hover:text-pub-fg")}>{x.name}</span>
                    </a>
                  </li>
                );
              })}
              {folds && !allSections && (
                <li className="md:hidden">
                  <button type="button" aria-expanded={false} onClick={() => setAllSections(true)}
                    className="flex w-full flex-col items-center gap-2 rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold">
                    <span className="grid size-[4.25rem] place-items-center rounded-full border border-pub-line text-pub-fg">
                      <ChevronDown className="size-5" strokeWidth={1.6} aria-hidden="true" />
                    </span>
                    <span className="text-[13px] leading-tight text-pub-muted">{t("All")}</span>
                  </button>
                </li>
              )}
            </ul>
          </nav>
        )}

        <div ref={list} className="min-h-[60svh] scroll-mt-[calc(var(--pub-header-h)+3.5rem)] pb-4 pt-7 md:pt-10">
          {needle ? (
            <section aria-label={t("Search the menu")} aria-live="polite">
              {flat.length === 0
                ? <p className={cn(typeScale.lede, "max-w-xl py-6 text-pub-muted")}>{t("Nothing on the menu matches “{q}”. Try “chicken”, “fish”, “beer” or “whisky”.", { q })}</p>
                : <Dishes entries={flat.map((x) => x.e)} order={order} onOpen={setOpen} />}
            </section>
          ) : sections.map((x) => {
            const mates = sections.filter((y) => y.kind === x.kind);
            return <Panel key={x.id} s={x} open={x.slug === active} order={order} onOpen={setOpen} next={mates[mates.indexOf(x) + 1] ?? null} onNext={go} adults={x.slug === lastBar || x.bar} />;
          })}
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

/** "TZS 9,000" — the amount in the serif, the currency small; "from" when sizes differ. */
function Amount({ entry, value, className, large }: { entry?: MenuEntry; value?: number; className?: string; large?: boolean }) {
  const t = useT();
  const from = !!entry && entry.sizes.length > 1;
  const amount = value ?? (entry ? minPrice(entry) : 0);
  return (
    <span className={cn("inline-flex shrink-0 items-baseline gap-1 whitespace-nowrap", className)}>
      {from && <span className="text-[13px] font-medium text-pub-muted">{t("from")}</span>}
      <span className="text-[13px] font-medium text-pub-muted">TZS</span>
      <span className={cn(typeScale.price, large ? "text-[1.625rem]" : "text-base", "leading-none text-pub-fg")}>{n(amount)}</span>
    </span>
  );
}

/** The round of a section none of whose items has a photograph. */
function Blank({ kind }: { kind: MenuSection["kind"] }) {
  const Icon = kind === "DRINK" ? Wine : UtensilsCrossed;
  return <span className="grid size-full place-items-center bg-[color-mix(in_oklab,var(--pub-tone)_8%,transparent)] text-pub-muted"><Icon className="size-5" strokeWidth={1.3} aria-hidden="true" /></span>;
}

/** One section of the menu: its name, its dishes in photographs, and the way to the next one. */
function Panel({ s, open, order, onOpen, next, onNext, adults }: {
  s: MenuSection; open: boolean; order: MenuOrder; onOpen: (key: string) => void; next: MenuSection | null; onNext: (slug: string) => void; adults: boolean;
}) {
  const t = useT();
  const face = next?.entries.find((e) => e.image);
  return (
    <section id={s.slug} hidden={!open} aria-labelledby={`${s.slug}-title`} className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
      <h2 id={`${s.slug}-title`} className={typeScale.heading}>{s.name}</h2>
      {s.description && <p className="mt-1 text-[15px] text-pub-muted">{s.description}</p>}
      <div className="mt-4 md:mt-6"><Dishes entries={s.entries} order={order} onOpen={onOpen} /></div>
      {adults && <p className={cn(typeScale.small, "mt-6 max-w-xl text-pub-muted")}>{t("Alcohol is served only to guests aged 18 and over — please drink responsibly.")}</p>}
      {next && (
        <button type="button" onClick={() => onNext(next.slug)} className="group mt-8 flex w-full items-center gap-4 border-t border-pub-line pt-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold md:w-auto md:border-0 md:pt-2">
          <span className="relative block size-14 shrink-0 overflow-hidden rounded-full">{face ? <Photo entry={face} sizes="3.5rem" decorative /> : <Blank kind={next.kind} />}</span>
          <span className="min-w-0 flex-1"><span className="block text-[13px] text-pub-muted">{t("Next")}</span><span className="block text-base font-semibold text-pub-fg group-hover:text-pub-eyebrow">{next.name}</span></span>
          <ChevronRight className="size-5 shrink-0 text-pub-eyebrow" strokeWidth={1.8} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

/**
 * Dishes as photographs, two across on a phone and up to four on a wide screen; an odd number opens on one large photograph, so no
 * picture is left alone at the end (wide screens drop to three across for the same reason). Whatever has no photograph follows as a short list.
 */
function Dishes({ entries, order, onOpen }: { entries: MenuEntry[]; order: MenuOrder; onOpen: (key: string) => void }) {
  const pictured = entries.filter((e) => e.image);
  const plain = entries.filter((e) => !e.image);
  const count = pictured.length;
  return (
    <>
      {count > 0 && (
        <ul className={cn("grid grid-cols-2 gap-x-3.5 gap-y-6 md:gap-x-6 md:gap-y-9", count === 2 ? "max-sm:grid-cols-1 lg:max-w-[52rem]" : "md:grid-cols-3", count > 3 && count % 4 !== 1 && "lg:grid-cols-4")}>
          {pictured.map((e, i) => <Dish key={e.key} e={e} order={order} onOpen={onOpen} large={count === 2 || (i === 0 && count % 2 === 1)} />)}
        </ul>
      )}
      {plain.length > 0 && (
        <ul className={cn("md:grid md:grid-cols-2 md:gap-x-12", count > 0 && "mt-6 border-t border-pub-line")}>
          {plain.map((e) => <Line key={e.key} e={e} order={order} onOpen={onOpen} />)}
        </ul>
      )}
    </>
  );
}

/** A plus to order one dish, or — when it comes in sizes — to open its card and choose. */
function OrderButton({ e, order, onOpen, solid }: { e: MenuEntry; order: MenuOrder; onOpen: (key: string) => void; solid?: boolean }) {
  const t = useT();
  const inOrder = e.sizes.reduce((sum, x) => sum + order.qty(x.id), 0);
  if (!available(e)) return <span className={cn(typeScale.meta, "shrink-0 text-pub-muted", solid && "rounded-full bg-[var(--pub-paper)] px-2.5 py-1")}>{t("Not today")}</span>;
  return (
    <span className={cn("flex shrink-0", solid && "[&>button]:border-transparent [&>button]:bg-gold [&>button]:text-[#10172a] [&>button]:shadow-[0_6px_18px_-6px_rgb(0_0_0/0.6)] [&>button:hover]:bg-gold [&>button:hover]:text-[#10172a]")}>
      {e.sizes.length === 1
        ? <AddControl qty={order.qty(e.sizes[0].id)} name={e.name} size="icon" onChange={(q) => order.setQty(e.sizes[0].id, q)} />
        : (
          <button type="button" onClick={() => onOpen(e.key)} aria-haspopup="dialog"
            aria-label={inOrder ? t("Choose a size of {name} — {n} in your order", { name: e.name, n: inOrder }) : t("Choose a size of {name}", { name: e.name })}
            className={cn("grid size-10 shrink-0 place-items-center rounded-full border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold", inOrder ? "border-gold bg-gold text-sm font-bold text-[#10172a]" : "border-pub-fg/25 text-pub-fg hover:border-gold hover:text-pub-eyebrow")}>
            {inOrder || <Plus className="size-4" strokeWidth={2} aria-hidden="true" />}
          </button>
        )}
    </span>
  );
}

/** One dish: its photograph, with the plus on the corner, and under it the name and the price. `large`: across the whole phone. */
function Dish({ e, order, onOpen, large }: { e: MenuEntry; order: MenuOrder; onOpen: (key: string) => void; large: boolean }) {
  return (
    <li className={cn("relative min-w-0", large && "max-sm:col-span-full")}>
      <button type="button" onClick={() => onOpen(e.key)} aria-haspopup="dialog"
        className={cn("group block w-full rounded-[8px] text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold", !available(e) && "opacity-60")}>
        <span className={cn("relative block w-full overflow-hidden rounded-[8px] bg-pub-raised sm:aspect-[5/4]", large ? "aspect-[16/10]" : "aspect-[8/7]")}>
          <Photo entry={e} decorative sizes={large ? "(min-width: 1024px) 18rem, (min-width: 640px) 33vw, 92vw" : "(min-width: 1024px) 18rem, (min-width: 768px) 31vw, 46vw"} className="transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none" />
        </span>
        <span className={cn("mt-2.5 block font-semibold leading-snug text-pub-fg transition-colors duration-200 group-hover:text-pub-eyebrow motion-reduce:transition-none sm:text-base", large ? "text-[17px]" : "text-[15px]")}>{e.name}</span>
        {e.description && <span className={cn("mt-0.5 line-clamp-2 text-[13px] leading-snug text-pub-muted", !large && "max-sm:hidden")}>{e.description}</span>}
        <span className="mt-1.5 block"><Amount entry={e} /></span>
      </button>
      {/* On the photograph's corner: a layer of the photograph's own shape, so the plus stays there whatever the text below. */}
      <span className={cn("pointer-events-none absolute inset-x-0 top-0 flex items-end justify-end p-2 sm:aspect-[5/4]", large ? "aspect-[16/10]" : "aspect-[8/7]")}>
        <span className="pointer-events-auto"><OrderButton e={e} order={order} onOpen={onOpen} solid /></span>
      </span>
    </li>
  );
}

/** A drink without a photograph: its name, its price and a plus, on one line. */
function Line({ e, order, onOpen }: { e: MenuEntry; order: MenuOrder; onOpen: (key: string) => void }) {
  return (
    <li className="flex min-w-0 items-center gap-4 border-b border-pub-line py-2">
      <button type="button" onClick={() => onOpen(e.key)} aria-haspopup="dialog"
        className={cn("group flex min-h-11 min-w-0 flex-1 items-center justify-between gap-4 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold", !available(e) && "opacity-60")}>
        <span className="text-base font-semibold leading-snug text-pub-fg group-hover:text-pub-eyebrow">{e.name}</span>
        <Amount entry={e} />
      </button>
      <OrderButton e={e} order={order} onOpen={onOpen} />
    </li>
  );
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
