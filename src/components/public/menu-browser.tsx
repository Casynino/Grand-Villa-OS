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
 * The public menu, one section at a time: Food or Drinks, the sections by name, and only the chosen section's dishes beside a
 * photograph, so a guest never scrolls through the whole kitchen. Phones and tablets: the section's name is a button that opens the
 * whole list of sections; the section opens on one large photograph, and every other dish carries its own small one. Any dish opens its own card; everything can be ordered right here (the same live menu and
 * restaurant flow as the table and room QR codes). Links: /menu?item=… opens a dish, /menu#<section> a section.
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
  /** Phones and tablets: the list of sections is open. */
  const [choosing, setChoosing] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [active, setActive] = useState(() => (sections.find((x) => initialItem && x.entries.some((e) => e.key === initialItem)) ?? sections.find((x) => x.kind === start) ?? sections[0])?.slug ?? "");
  const top = useRef<HTMLDivElement>(null);
  const [openKey, setOpenKey] = useState<string | null>(() => (initialItem && sections.some((s) => s.entries.some((e) => e.key === initialItem)) ? initialItem : null));
  const chipsRef = useRef<HTMLDivElement>(null);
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
  const go = useCallback((slug: string, jump = false) => {
    setActive(slug);
    setChoosing(false);
    const url = new URL(window.location.href);
    url.hash = slug;
    window.history.replaceState(null, "", url);
    const y = top.current?.getBoundingClientRect().top ?? 0;
    if (jump || y < 0) top.current?.scrollIntoView({ behavior: reduceMotion() ? "auto" : "smooth", block: "start" });
  }, []);
  useEffect(() => {
    const read = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      if (!slug || !english.some((x) => x.slug === slug)) return;
      setActive(slug);
      top.current?.scrollIntoView({ block: "start" });
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, [english]);
  useEffect(() => {
    const box = chipsRef.current;
    const chip = box?.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    if (box && chip) box.scrollTo({ left: chip.offsetLeft - box.clientWidth / 2 + chip.clientWidth / 2, behavior: reduceMotion() ? "auto" : "smooth" });
  }, [active]);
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
  const activeName = sections.find((x) => x.slug === active)?.name ?? "";
  const firstOf = (k: MenuSection["kind"]) => sections.find((x) => x.kind === k);
  const sides = (["FOOD", "DRINK"] as const).filter((k) => firstOf(k));
  const lastBar = [...sections].reverse().find((x) => x.bar)?.slug;

  return (
    <>
      <div ref={top} id="menu" className="scroll-mt-header mx-auto w-full max-w-[76rem] px-5 text-pub-fg sm:px-8 lg:grid lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-14">
        {/* The names: a bar under the header on phones and tablets, a column that stays beside the dishes on wide screens. */}
        <div className="sticky top-header z-30 -mx-5 border-b border-pub-line bg-[var(--pub-paper)] px-5 sm:-mx-8 sm:px-8 lg:static lg:z-auto lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0">
          <div className="lg:sticky lg:top-[calc(var(--pub-header-h)+1.5rem)] lg:flex lg:max-h-[calc(100svh-var(--pub-header-h)-2.5rem)] lg:flex-col">
            <div className="flex items-center justify-between gap-4 lg:block">
              <div role="group" aria-label={t("Food or drinks")} className="flex gap-6">
                {sides.map((k) => (
                  <button key={k} type="button" aria-pressed={kind === k && !needle} onClick={() => { setQ(""); go(firstOf(k)!.slug); }}
                    className={cn(typeScale.subheading, "min-h-11 border-b-2 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none",
                      kind === k && !needle ? "border-gold text-pub-fg" : "border-transparent text-pub-muted hover:text-pub-fg")}>
                    {k === "FOOD" ? t("Food") : t("Drinks")}
                  </button>
                ))}
              </div>
              <button type="button" aria-expanded={searchOpen} aria-controls="menu-search"
                onClick={() => { setChoosing(false); if (searchOpen) { setSearching(false); setQ(""); } else setSearching(true); }}
                className="-mr-3 grid size-11 shrink-0 place-items-center rounded-full text-pub-muted hover:text-pub-fg focus-visible:outline-2 focus-visible:outline-gold lg:hidden">
                {searchOpen ? <X className="size-5" strokeWidth={1.6} aria-hidden="true" /> : <Search className="size-5" strokeWidth={1.6} aria-hidden="true" />}
                <span className="sr-only">{searchOpen ? t("Close search") : t("Search the menu")}</span>
              </button>
            </div>
            <label id="menu-search" className={cn("relative mb-3 mt-1 block lg:mb-0 lg:mt-5", !searchOpen && "max-lg:hidden")}>
              <span className="sr-only">{t("Search the menu")}</span>
              <Search className="pointer-events-none absolute left-0 top-1/2 size-4 -translate-y-1/2 text-pub-muted" strokeWidth={1.6} aria-hidden="true" />
              <input ref={searchRef} value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={t("Find a dish or drink")}
                className="h-11 w-full border-b border-pub-line bg-transparent pl-7 pr-10 text-base text-pub-fg placeholder:text-pub-muted focus:border-gold focus:outline-none lg:text-sm [&::-webkit-search-cancel-button]:hidden" />
              {q && (
                <button type="button" onClick={() => { setQ(""); searchRef.current?.focus(); }} aria-label={t("Clear search")}
                  className="absolute -right-2 top-0 grid size-11 place-items-center text-pub-muted hover:text-pub-fg focus-visible:outline-2 focus-visible:outline-gold">
                  <X className="size-4" strokeWidth={1.8} aria-hidden="true" />
                </button>
              )}
            </label>
            {/* Phones and tablets: where you are, and one tap to every section — no row of names cut at the edge. */}
            <div className={cn("lg:hidden", searchOpen && "hidden")} onKeyDown={(e) => { if (e.key === "Escape") setChoosing(false); }}>
              <button type="button" aria-expanded={choosing} aria-controls="menu-sections" onClick={() => setChoosing((v) => !v)}
                className="flex h-12 w-full items-center justify-between gap-4 border-t border-pub-line text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold">
                <span className="truncate text-base font-semibold">{activeName}</span>
                <ChevronDown className={cn("size-5 shrink-0 text-pub-eyebrow transition-transform duration-200 motion-reduce:transition-none", choosing && "rotate-180")} strokeWidth={1.6} aria-hidden="true" />
              </button>
              {choosing && (
                <>
                  <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => setChoosing(false)} className="absolute inset-x-0 top-full h-dvh cursor-default bg-black/55" />
                  <nav id="menu-sections" aria-label={t("Menu sections")} className="absolute inset-x-0 top-full max-h-[calc(100svh-var(--pub-header-h)-8rem)] overflow-y-auto overscroll-contain border-t border-pub-line bg-[var(--pub-paper)] px-5 pb-5 pt-2 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200 sm:px-8">
                    <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
                      {side.map((x) => (
                        <li key={x.id}>
                          <a href={`#${x.slug}`} aria-current={x.slug === active ? "true" : undefined} onClick={(e) => { e.preventDefault(); go(x.slug); }}
                            className={cn("flex min-h-11 items-center text-[15px] leading-snug focus-visible:outline-2 focus-visible:outline-gold", x.slug === active ? "font-semibold text-pub-eyebrow" : "text-pub-fg")}>{x.name}</a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </>
              )}
            </div>
            <nav aria-label={t("Menu sections")} className="max-lg:hidden lg:mt-4 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain no-bar">
              <div ref={chipsRef} className="no-bar relative -mx-5 flex gap-5 overflow-x-auto border-b border-pub-line px-5 sm:-mx-8 sm:px-8 lg:mx-0 lg:flex-col lg:gap-0 lg:border-0 lg:px-0">
                {side.map((x) => {
                  const on = active === x.slug && !needle;
                  return (
                    <a key={x.id} href={`#${x.slug}`} data-chip={x.slug} aria-current={on ? "true" : undefined}
                      onClick={(e) => { e.preventDefault(); setQ(""); setSearching(false); go(x.slug); }}
                      className={cn("flex h-12 shrink-0 items-center whitespace-nowrap border-b-2 text-[15px] transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold motion-reduce:transition-none lg:h-[2.125rem] lg:border-b-0 lg:border-l-2 lg:pl-4",
                        on ? "border-gold font-semibold text-pub-fg" : "border-transparent text-pub-muted hover:text-pub-fg lg:border-pub-line")}>
                      {x.name}
                    </a>
                  );
                })}
              </div>
            </nav>
          </div>
        </div>

        <div className="min-w-0 pb-4 pt-5 lg:min-h-[38rem] lg:pt-1">
          {needle ? (
            <section aria-label={t("Search the menu")} aria-live="polite">
              {flat.length === 0
                ? <p className={cn(typeScale.lede, "max-w-xl py-10 text-pub-muted")}>{t("Nothing on the menu matches “{q}”. Try “chicken”, “fish”, “beer” or “whisky”.", { q })}</p>
                : <ul className="grid md:grid-cols-2 md:gap-x-12">{flat.map(({ s: from, e }) => <Row key={e.key} e={e} note={from.name} order={order} onOpen={setOpen} picture="always" />)}</ul>}
            </section>
          ) : sections.map((x) => {
            const mates = sections.filter((y) => y.kind === x.kind);
            const at = mates.indexOf(x);
            return <Panel key={x.id} s={x} at={at} open={x.slug === active} order={order} onOpen={setOpen} next={mates[at + 1] ?? null} onNext={(slug) => go(slug, true)} adults={x.slug === lastBar || x.bar} />;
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

/** The hotel's own photographs, for a section whose dishes have none yet. */
const HOUSE = {
  FOOD: ["plate", "table-set", "restaurant-corner", "restaurant-buffet"],
  DRINK: ["bar-counter", "drink-orange", "drink-blue"],
} as const;

/** One section of the menu: its name, its dishes, and a photograph that follows the dish you point at. */
function Panel({ s, at, open, order, onOpen, next, onNext, adults }: {
  s: MenuSection; at: number; open: boolean; order: MenuOrder; onOpen: (key: string) => void; next: MenuSection | null; onNext: (slug: string) => void; adults: boolean;
}) {
  const t = useT();
  const pictured = s.entries.filter((e) => e.image);
  const [shownKey, setShown] = useState(pictured[0]?.key);
  const shown = pictured.find((e) => e.key === shownKey) ?? pictured[0];
  const house = `/images/hotel/${HOUSE[s.kind][at % HOUSE[s.kind].length]}.webp`;
  // The dish a phone opens on, with a large photograph; bottles stay in the list, each with its own small one.
  const lead = s.kind === "FOOD" ? pictured[0] : undefined;
  const long = s.entries.length > 10;
  return (
    <section id={s.slug} hidden={!open} aria-labelledby={`${s.slug}-title`} className="motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300">
      <div className={cn(!long && "lg:grid lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start lg:gap-12")}>
        <div className="min-w-0">
          {/* Phones and tablets: the bar above already says the section's name. */}
          <h2 id={`${s.slug}-title`} className={cn(typeScale.heading, "max-lg:sr-only")}>{s.name}</h2>
          {s.description && <p className="text-[15px] text-pub-muted lg:mt-2">{s.description}</p>}
          {lead && (
            <div className="mt-4 border-b border-pub-line pb-2 lg:hidden">
              <button type="button" onClick={() => onOpen(lead.key)} aria-haspopup="dialog" aria-label={lead.name}
                className="relative block aspect-[16/10] w-full overflow-hidden rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:aspect-[21/9]">
                {open && <Image src={lead.image!.src} alt="" fill sizes="(min-width: 1024px) 1px, 100vw" className="object-cover" />}
                {lead.image!.stock && <StockTag className="absolute left-3 top-3" />}
              </button>
              <ul><Row e={lead} order={order} onOpen={onOpen} picture="never" last /></ul>
            </div>
          )}
          <ul className={cn("mt-1 lg:mt-5", long && "md:grid md:grid-cols-2 md:gap-x-12")}>
            {s.entries.map((e) => <Row key={e.key} e={e} order={order} onOpen={onOpen} onPoint={e.image ? setShown : undefined} picture={long ? "always" : "phone"} className={e === lead ? "max-lg:hidden" : undefined} />)}
          </ul>
          {adults && <p className={cn(typeScale.small, "mt-5 max-w-xl text-pub-muted")}>{t("Alcohol is served only to guests aged 18 and over — please drink responsibly.")}</p>}
          {next && (
            <button type="button" onClick={() => onNext(next.slug)} className={cn(buttonClass({ variant: "text" }), "mt-5 text-[15px] lg:mt-6")}>
              <span className="text-pub-muted">{t("Next")}</span> {next.name} <ChevronRight className="size-4 text-pub-eyebrow" strokeWidth={1.8} aria-hidden="true" />
            </button>
          )}
        </div>
        {!long && (
          <figure className="sticky top-[calc(var(--pub-header-h)+1.5rem)] hidden lg:block">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-pub-raised">
              {open && <Image key={shown?.key ?? house} src={shown?.image?.src ?? house} alt={shown?.image ? t(shown.image.alt) : ""} fill sizes="19rem" className="object-cover motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500" />}
              {shown?.image?.stock && <StockTag className="absolute left-3 top-3" />}
            </div>
            {shown && <figcaption className="mt-3 flex items-baseline justify-between gap-3 text-[15px]"><span className="font-semibold">{shown.name}</span><Amount entry={shown} /></figcaption>}
          </figure>
        )}
      </div>
    </section>
  );
}

/**
 * One line of the menu: the dish (opens its card), its price, and a small plus to order it. With a picture the price sits under the
 * name and the plus on the corner of the photograph; `phone` shows the picture below the wide layout only, where a large one stands beside the list.
 */
function Row({ e, note, order, onOpen, onPoint, picture, last, className }: {
  e: MenuEntry; note?: string; order: MenuOrder; onOpen: (key: string) => void; onPoint?: (key: string) => void; picture: "always" | "phone" | "never"; last?: boolean; className?: string;
}) {
  const t = useT();
  const single = e.sizes.length === 1;
  const inOrder = e.sizes.reduce((sum, x) => sum + order.qty(x.id), 0);
  const line = note ?? e.description ?? (single ? null : e.sizes.map((x) => x.label).join(" · "));
  const photo = picture !== "never" && e.image;
  const wide = picture === "phone"; // at lg: the one-line layout
  return (
    <li className={cn("flex min-w-0 items-center gap-4 py-3.5", !last && "border-b border-pub-line", wide && "lg:gap-3 lg:py-2.5", className)}>
      <button type="button" onClick={() => onOpen(e.key)} onMouseEnter={() => onPoint?.(e.key)} onFocus={() => onPoint?.(e.key)} aria-haspopup="dialog"
        className={cn("group flex min-h-11 min-w-0 flex-1 flex-col items-start justify-center gap-1.5 rounded-[3px] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
          wide && "lg:min-h-10 lg:flex-row lg:items-center lg:justify-between lg:gap-4", !available(e) && "opacity-60")}>
        <span className="min-w-0">
          <span className="block text-base font-semibold leading-snug text-pub-fg transition-colors duration-200 group-hover:text-pub-eyebrow motion-reduce:transition-none">{e.name}</span>
          {line && <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-pub-muted">{line}</span>}
        </span>
        <Amount entry={e} />
      </button>
      <div className={cn("relative flex shrink-0 justify-end", photo && "w-[6.75rem]", photo && wide && "lg:w-auto")}>
        {photo && (
          <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(e.key)} className={cn("relative block h-[5.25rem] w-full overflow-hidden rounded-[6px] bg-pub-raised", wide && "lg:hidden")}>
            <Image src={e.image!.src} alt="" fill sizes="7rem" className="object-cover" />
          </button>
        )}
        <span className={cn("flex", photo && "absolute bottom-1 right-1 [&>button]:border-transparent [&>button]:bg-[var(--pub-paper)]", photo && wide && "lg:static lg:[&>button]:border-pub-fg/25 lg:[&>button]:bg-transparent")}>
          {single
            ? <AddControl qty={order.qty(e.sizes[0].id)} name={e.name} size="icon" disabled={!available(e)} onChange={(q) => order.setQty(e.sizes[0].id, q)} />
            : available(e) ? (
              <button type="button" onClick={() => onOpen(e.key)} aria-haspopup="dialog"
                aria-label={inOrder ? t("Choose a size of {name} — {n} in your order", { name: e.name, n: inOrder }) : t("Choose a size of {name}", { name: e.name })}
                className={cn("grid size-10 shrink-0 place-items-center rounded-full border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold", inOrder ? "border-gold bg-gold! text-sm font-bold text-[#10172a]" : "border-pub-fg/25 text-pub-fg hover:border-gold hover:text-pub-eyebrow")}>
                {inOrder || <Plus className="size-4" strokeWidth={2} aria-hidden="true" />}
              </button>
            ) : <span className={cn(typeScale.meta, "shrink-0 text-pub-muted", photo && "rounded-full bg-[var(--pub-paper)] px-2")}>{t("Not today")}</span>}
        </span>
      </div>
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
