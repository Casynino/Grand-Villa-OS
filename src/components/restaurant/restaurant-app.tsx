"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight, BedDouble, Beef, Beer, Carrot, Check, ChefHat, Cigarette, Coffee, Cookie, CookingPot, CupSoda, Drumstick, Fish, GlassWater, Hamburger, LayoutGrid, Martini, Pizza, Salad, Sandwich, Soup, Wheat, ChevronLeft, ChevronRight, Flame, Loader2, Minus, Phone, Plus, Receipt, Search, ShoppingBag, Store, Trash2, UtensilsCrossed, Wine, X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { identifyAtTableAction, startAtTableAction } from "@/app/t/[token]/actions";
import { identifyCustomerAction } from "@/app/order/actions";
import type { RestaurantEntry, RestaurantMenu, RestaurantOption } from "@/server/services/online-orders";
import type { GuestTable } from "@/server/services/dining-sessions";
import { WebsiteLine, WebsiteLink } from "@/components/ordering/website-link";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { Checkout, type CheckoutConfig } from "./checkout";
import { TableSessionCard } from "./table-session";
import { phoneLabel, useWho, useWhoForm, type Who } from "./who";
import { restaurantName, spotName } from "./shell";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import type { T } from "@/i18n/translate";

const n = (v: number) => v.toLocaleString("en-US");
const tzs = (v: number) => `TZS ${n(v)}`;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const fromPrice = (e: RestaurantEntry) => Math.min(...e.options.map((o) => o.price));
const orderable = (e: RestaurantEntry) => e.options.some((o) => o.available);

/** Where the order goes — the only thing that changes between QR codes. */
export type AppPlace =
  | { kind: "table"; title: string; area: string | null }
  | { kind: "counter"; area: string | null }
  | { kind: "main" }
  | { kind: "public"; table: string | null; /** The place pill (a room card with nobody checked in: "Room 103"). */ label?: string | null; note?: string | null; room?: boolean }
  | { kind: "room"; room: string; guest: string; meeting: boolean; fee: number; stayHref: string; orders: { number: string; status: string; total: number; track: string | null }[] }
  | { kind: "more"; number: string; place: string; total: number; backHref: string };

export type AppStatus = { open: boolean; kitchenHours: string | null; barHours: string | null; prepMinutes: number | null };
export type CartLine = { option: RestaurantOption; entry: RestaurantEntry; qty: number; name: string };

const STATUS_WORD: Record<string, string> = {
  PENDING: msg("Received"), ACCEPTED: msg("Preparing"), PREPARING: msg("Preparing"), READY: msg("Ready"), OUT_FOR_DELIVERY: msg("On its way"), DELIVERED: msg("Delivered"), COMPLETED: msg("Delivered"), COLLECTED: msg("Collected"), CANCELLED: msg("Cancelled"),
};

/** "Table 6 · Outside", "Room 305", "Restaurant order" — short, for chips and bars (in the customer's language). */
function placeLine(place: AppPlace, t: T) {
  switch (place.kind) {
    case "table": return `${spotName(place.title, t)}${place.area ? ` · ${t(place.area)}` : ""}`;
    case "counter": return `${t("Counter")}${place.area ? ` · ${t(place.area)}` : ""}`;
    case "room": return place.meeting ? t("Meeting room {room}", { room: place.room }) : t("Room {room}", { room: place.room });
    case "more": return t("Adding to #{number}", { number: place.number });
    case "public": return place.label != null ? spotName(place.label, t) : place.table ? spotName(place.table, t) : t("Restaurant order");
    default: return t("Restaurant order");
  }
}
const PlaceIcon = ({ place, className }: { place: AppPlace; className?: string }) =>
  place.kind === "room" || (place.kind === "public" && place.room) ? <BedDouble className={className} /> : place.kind === "counter" ? <Store className={className} /> : place.kind === "more" ? <Plus className={className} /> : <UtensilsCrossed className={className} />;

/**
 * THE GRAND VILLA RESTAURANT — the ordering app every QR opens (a table, the counter, the main QR, a
 * room, the public menu): a slim restaurant banner with where your order goes, search, the
 * menu by category with photos and prices, a product card to open, the cart and checkout.
 * The menu, prices, photos and availability are live; orders go into the one restaurant system.
 */
export function RestaurantApp({ brand, status, menu: english, place, checkout, canOrder, top, under, card, bottom, table, action }: {
  brand: { name: string; hotel: string; tagline?: string; /** The languages the hotel offers — the EN / 中文 switch at the top. */ languages?: readonly string[]; /** The guest's own stay link: their choice is kept on their record too. */ stay?: string | null }; status: AppStatus; menu: RestaurantMenu; place: AppPlace; checkout: CheckoutConfig; canOrder: boolean;
  /** Instead of the restaurant banner (e.g. a guest's stay: room, dates, bill), and more after the menu. */
  /** In place of the bag at the top right (a room page: Wi-Fi — the order bar at the bottom still shows the order). */ action?: React.ReactNode;
  top?: React.ReactNode; /** A white card under the greeting (a room guest's bill, like a table's). */ under?: React.ReactNode; /** A dark card under the categories, in place of the chef's pick (a room page shows its room here). */ card?: React.ReactNode; bottom?: React.ReactNode;
  /** At a table: whose table it is — this phone's own (their session), someone else's, reserved or free. */
  table?: GuestTable | null;
}) {
  const t = useT();
  // The dishes and sections in the customer's language (the saved translation, else the default, else English).
  const menu = useMemo<RestaurantMenu>(() => ({
    ...english,
    sections: english.sections.map((s) => ({
      ...s, name: t(s.name), description: s.description ? t(s.description) : null,
      entries: s.entries.map((e) => ({ ...e, name: t(e.name), description: e.description ? t(e.description) : null })),
    })),
  }), [english, t]);
  // Search finds a dish by its English AND by what the customer reads (a Chinese customer types Chinese).
  const findText = useMemo(() => new Map(english.sections.flatMap((s, si) => s.entries.map((e, ei) => {
    const shown = menu.sections[si].entries[ei];
    return [e.key, norm(`${e.name} ${e.description ?? ""} ${s.name} ${shown.name} ${shown.description ?? ""} ${menu.sections[si].name}`)] as const;
  }))), [english, menu]);
  const byOption = useMemo(() => {
    const m = new Map<string, { option: RestaurantOption; entry: RestaurantEntry }>();
    for (const s of menu.sections) for (const e of s.entries) for (const o of e.options) m.set(o.id, { option: o, entry: e });
    return m;
  }, [menu]);
  const byKey = useMemo(() => new Map(menu.sections.flatMap((s) => s.entries.map((e) => [e.key, { e, s }] as const))), [menu]);

  // The cart: menu item id → how many.
  const [cart, setCart] = useState<Record<string, number>>({});
  const setQty = useCallback((id: string, qty: number) => setCart((c) => {
    const next = { ...c };
    if (qty <= 0) delete next[id]; else next[id] = Math.min(20, qty);
    return next;
  }), []);
  const lines: CartLine[] = Object.entries(cart).flatMap(([id, qty]) => {
    const x = byOption.get(id);
    return x ? [{ ...x, qty, name: x.option.label ? `${x.entry.name} ${x.option.label}` : x.entry.name }] : [];
  });
  const count = lines.reduce((t, l) => t + l.qty, 0);
  const subtotal = lines.reduce((t, l) => t + l.qty * l.option.price, 0);
  const fee = place.kind === "room" && !place.meeting ? place.fee : 0;
  const entryQty = (e: RestaurantEntry) => e.options.reduce((t, o) => t + (cart[o.id] ?? 0), 0);

  // Who is ordering: at a table, the counter, the main QR and the public menu, the customer gives
  // their number (and name) before the first item goes in — a room already knows its guest.
  const needsWho = checkout.kind === "spot" || checkout.kind === "public";
  const [who, setWho] = useWho();
  const [asking, setAsking] = useState<{ then: (() => void) | null; item: { name: string; image: string | null } | null } | null>(null);
  const lookup = useCallback(async (phone: string) => {
    const res = checkout.kind === "spot" ? await identifyAtTableAction({ token: checkout.token, phone }) : await identifyCustomerAction({ phone });
    return res.ok ? res.data.name : null;
  }, [checkout]);
  // At a table: the customer says who they are once — the table is theirs until they pay (their session).
  const router = useRouter();
  const tableMode = checkout.kind === "spot" && checkout.spot === "TABLE";
  // Seated a moment ago — until the page's fresh table state arrives (then that is the truth).
  const [justSeated, setJustSeated] = useState<{ name: string; before: GuestTable | null | undefined } | null>(null);
  const bridging = !!justSeated && justSeated.before === table;
  const seated = tableMode && (table?.state === "mine" || bridging);
  const seatedName = table?.mine?.name ?? (bridging ? justSeated!.name : null);
  const startTable = async (w: Who): Promise<string | null> => {
    if (checkout.kind !== "spot") return null;
    const res = await startAtTableAction({ token: checkout.token, name: w.known ? "" : w.name, phone: w.phone });
    if (!res.ok) return res.error;
    if (res.data.state === "in_use") return t("{place} is being used by another customer. If you are with them, please ask your waiter to add you to this table.", { place: placeLine(place, t) });
    if (res.data.state === "reserved") return t("{place} is reserved for another customer. Please ask a waiter to seat you.", { place: placeLine(place, t) });
    setWho(w);
    setJustSeated({ name: (w.known && res.data.name ? res.data.name : w.name).split(/\s+/)[0], before: table });
    router.refresh();
    return null;
  };

  // "Added" feedback.
  const [added, setAdded] = useState<{ name: string; n: number } | null>(null);
  useEffect(() => { if (!added) return; const tm = setTimeout(() => setAdded(null), 1500); return () => clearTimeout(tm); }, [added]);
  const add = (e: RestaurantEntry, o: RestaurantOption, qty = (cart[o.id] ?? 0) + 1) => {
    const name = o.label ? `${e.name} ${o.label}` : e.name;
    const go = () => {
      setQty(o.id, qty);
      if (qty > (cart[o.id] ?? 0)) setAdded((x) => ({ name, n: (x?.n ?? 0) + 1 }));
    };
    const ask = tableMode ? !seated : needsWho && !who;
    if (ask && qty > (cart[o.id] ?? 0)) setAsking({ then: go, item: { name, image: e.image } });
    else go();
  };

  // Opening a product, the checkout.
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const opened = openKey ? byKey.get(openKey) ?? null : null;

  // Search and the category that is in view.
  const [q, setQ] = useState("");
  const needle = norm(q.trim());
  const shown = useMemo(() => {
    if (!needle) return menu.sections;
    return menu.sections
      .map((s) => ({ ...s, entries: s.entries.filter((e) => findText.get(e.key)?.includes(needle)) }))
      .filter((s) => s.entries.length);
  }, [menu.sections, needle, findText]);
  const [active, setActive] = useState<string>("all");
  const chips = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (needle) return;
    const els = menu.sections.map((s) => document.getElementById(`c-${s.slug}`)).filter((x): x is HTMLElement => !!x);
    const io = new IntersectionObserver((list) => {
      const hit = list.filter((x) => x.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) setActive(hit.target.id.slice(2));
      else if (els[0] && els[0].getBoundingClientRect().top > window.innerHeight * 0.3) setActive("all"); // back above the menu
    }, { rootMargin: "-30% 0px -60% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [menu.sections, needle]);
  useEffect(() => {
    const box = chips.current, chip = box?.querySelector<HTMLElement>(`[data-chip="${active}"]`);
    if (!box || !chip) return;
    const b = box.getBoundingClientRect(), c = chip.getBoundingClientRect();
    box.scrollTo({ left: Math.max(0, box.scrollLeft + (c.left - b.left) - b.width / 2 + c.width / 2), behavior: "smooth" });
  }, [active]);
  const goTo = (slug: string) => {
    setQ("");
    const el = document.getElementById(slug === "all" ? "menu-list" : `c-${slug}`);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - (slug === "all" ? 8 : 64), behavior: "smooth" });
    setActive(slug);
  };

  // "Something to drink?" beside a dish, "Goes well with" beside a drink — with photos, the kitchen's picks first.
  const pairs = useMemo(() => {
    const pool = (drink: boolean) => {
      const all = menu.sections.filter((s) => s.drink === drink).flatMap((s) => s.entries.filter((e) => e.image && orderable(e)));
      return [...all.filter((e) => e.badge), ...all.filter((e) => !e.badge)].slice(0, 8);
    };
    return { food: pool(false), drink: pool(true) };
  }, [menu]);

  const recommended = menu.recommended.map((k) => byKey.get(k)?.e).filter((e): e is RestaurantEntry => !!e);
  const orderingOn = canOrder;
  const pick = top || card ? null : ([...menu.sections.filter((x) => !x.drink && x.slug !== "breakfast").flatMap((x) => x.entries), ...recommended].find((e) => e.cut && orderable(e)) ?? recommended.find((e) => e.image) ?? null);

  return (
    <main className={cn("vr relative min-h-svh overflow-x-clip bg-(--vr-bg) pb-[calc(5.5rem+env(safe-area-inset-bottom))] text-(--vr-ink) lg:pb-16")}>
      {/* ── The restaurant ── */}
      <header className="mx-auto flex max-w-[1560px] items-center justify-between gap-2 px-4 py-3 sm:px-6 lg:px-8 xl:px-10">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-(--vr-dark) ring-[1.5px] ring-(--vr-gold)/60">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/logo-192.png" alt="" className="size-7 rounded-full" />
          </span>
          <span className="min-w-0 leading-none">
            <span className="block truncate font-display text-[17px] tracking-[-0.03em] max-[379px]:text-[15px]">{restaurantName(brand.name, t)}</span>
            <span className="mt-0.5 block truncate text-[11.5px]  text-(--vr-muted)">{brand.tagline ? t(brand.tagline) : t("Restaurant & bar")}</span>
          </span>
        </Link>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
          {/* The guest's language, as on the website: a guest who only scanned a card changes it right here. Then the
              hotel's main website — said in words on every page, a guest's own room page too (owner, 2026-10-11);
              in a new tab, so an order in progress is not lost. */}
          <LanguageSwitch variant="toggle" tone="light" languages={brand.languages} own={brand.stay ? { stay: brand.stay } : undefined} className="min-w-0 text-(--vr-ink) hover:text-(--vr-gold-ink) sm:min-w-9" />
          <WebsiteLink hotel={brand.hotel} word={false} className="min-w-10 justify-center transition-colors hover:text-(--vr-gold-ink) [&>svg]:size-5 [&>svg]:text-(--vr-ink)" />
          {action ?? (orderingOn && (
            <button type="button" onClick={() => count && setCheckingOut(true)} aria-label={t.plural(count, "Your order, {n} item", "Your order, {n} items")}
              className="relative grid size-10 shrink-0 place-items-center transition-colors hover:text-(--vr-gold-ink) lg:hidden">
              <ShoppingBag className="size-[21px]" strokeWidth={1.8} />
              {count > 0 && <span key={count} className="absolute right-0 top-0.5 grid size-[18px] place-items-center rounded-full bg-(--vr-dark) text-[11.5px] font-bold text-white motion-safe:animate-[gvh-pop_0.3s_ease-out]">{count}</span>}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-[1560px] px-4 sm:px-6 lg:px-8 xl:px-10">
        {top ?? <Hello status={status} name={who?.name ?? (place.kind === "room" ? place.guest || null : null)} onProfile={needsWho && !tableMode && who ? () => setAsking({ then: null, item: null }) : null} phone={who ? phoneLabel(who.phone) : null} />}
        {!top && place.kind === "room" && (!under || place.orders.length > 0) && <RoomBar place={place} link={!under} />}
        {/* The table / bill card: under the greeting on phones; on computers it sits above the order, in the right column
            (owner, 2026-12-18: no stretched card across the screen). */}
        <div className={cn(orderingOn && "lg:hidden")}>
          {tableMode && table && <TableSessionCard table={table} placeLabel={placeLine(place, t)} />}
          {under}
        </div>
        {tableMode && bridging && table?.state !== "mine" && <p className="mt-2.5 rounded-xl bg-(--vr-card) px-3.5 py-3 text-[13px] ring-1 ring-(--vr-line)">{t.rich("Welcome, <b>{name}</b> — {place} is yours. Order as often as you like.", { b: (c) => <strong>{c}</strong> }, { name: justSeated!.name, place: placeLine(place, t) })}</p>}
        
        {place.kind === "more" && (
          <Link href={place.backHref} className="mt-2.5 flex items-center justify-between rounded-xl bg-(--vr-card) px-3.5 py-2.5 text-[13px] ring-1 ring-(--vr-line)">
            <span className="text-(--vr-muted)">{t.rich("Order #{number} so far · <b>{amount}</b>", { b: (c) => <strong className="font-semibold text-(--vr-ink)">{c}</strong> }, { number: place.number, amount: tzs(place.total) })}</span>
            <span className="font-medium text-(--vr-gold-ink)">{t("Follow it →")}</span>
          </Link>
        )}

        <div className="mt-4 lg:mt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1fr)_360px] 2xl:grid-cols-[210px_minmax(0,1fr)_360px] 2xl:gap-10">
          {/* Big screens: the categories down the side */}
          <CategoryRail sections={menu.sections} active={active} onGo={goTo} />

          {/* Not "menu": links from older messages end in #menu and should open at the top of the page. */}
          <div id="menu-list" className="min-w-0 scroll-mt-4">
            {/* Search */}
            <label className="relative block">
              <span className="sr-only">{t("Search the menu")}</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-(--vr-muted)" />
              <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={t("Search the menu")}
                className="h-11 w-full rounded-full border border-(--vr-line) bg-(--vr-card) pl-10 pr-10 text-[16px] outline-none sm:text-[14px] transition placeholder:text-(--vr-muted)/80 focus:border-(--vr-gold) focus:ring-4 focus:ring-(--vr-gold)/15" />
              {q && <button type="button" onClick={() => setQ("")} aria-label={t("Clear search")} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-(--vr-muted) hover:bg-(--vr-bg)"><X className="size-4" /></button>}
            </label>

            {/* Categories — they follow the page */}
            {!needle && (
              <nav aria-label={t("Menu categories")} className="sticky top-0 z-20 -mx-4 mt-3 bg-(--vr-bg)/95 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 2xl:hidden">
                <div ref={chips} className="flex gap-1.5 overflow-x-auto py-1 [scrollbar-width:none]">
                  {[{ slug: "all", name: t("All"), drink: false }, ...menu.sections].map((s) => {
                    const on = active === s.slug;
                    return (
                      <button key={s.slug} type="button" data-chip={s.slug} onClick={() => goTo(s.slug)} aria-current={on || undefined}
                        className={cn("group flex w-[66px] shrink-0 flex-col items-center gap-1.5 text-[11.5px] font-medium leading-tight transition-colors",
                          on ? "text-(--vr-ink)" : "text-(--vr-muted) hover:text-(--vr-ink)")}>
                        <span className={cn("grid size-[52px] place-items-center rounded-full transition",
                          on ? "bg-(--vr-gold) text-(--vr-ink) shadow-[0_10px_22px_-10px_rgba(255,160,60,0.95)]" : "bg-(--vr-card) text-(--vr-ink)/75 shadow-[0_8px_20px_-14px_rgba(11,18,36,0.55)] group-hover:text-(--vr-ink)")}>
                          <SectionIcon slug={s.slug} drink={s.drink} className="size-[22px]" />
                        </span>
                        <span className="line-clamp-2 w-full text-center">{s.name}</span>
                      </button>
                    );
                  })}
                </div>
              </nav>
            )}

            {!needle && card}
            {!needle && pick && <OfferCard e={pick} orderingOn={orderingOn} onOpen={() => setOpenKey(pick.key)} />}

            {/* Recommended */}
            {!needle && recommended.length > 0 && (
              <Rail title={t("Recommended")} note={menu.recommendedBy === "featured" ? t("Picked by our kitchen") : menu.recommendedBy === "popular" ? t("Most ordered") : t("A taste of the menu")}>
                {recommended.map((e) => (
                  <FeaturedCard key={e.key} e={e} qty={entryQty(e)} orderingOn={orderingOn} onOpen={() => setOpenKey(e.key)}
                    onAdd={() => (e.options.length === 1 ? add(e, e.options[0]) : setOpenKey(e.key))} />
                ))}
              </Rail>
            )}

            {/* The menu */}
            {shown.length === 0 && (
              <div className="mt-6 rounded-xl bg-(--vr-card) px-6 py-10 text-center ring-1 ring-(--vr-line)">
                <p className="font-display text-xl">{t("Nothing matches “{q}”", { q })}</p>
                <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                  {/* Suggestions in the customer's words — the search finds dishes by what they read too. */}
                  {[t("chicken"), t("fish"), t("beer"), t("juice"), t("whisky")].map((w) => (
                    <button key={w} type="button" onClick={() => setQ(w)} className="rounded-xl bg-(--vr-bg) px-3 py-1 text-[13px] ring-1 ring-(--vr-line) hover:ring-(--vr-gold)">{w}</button>
                  ))}
                </div>
              </div>
            )}
            {shown.map((s) => (
              <section key={s.id} id={`c-${s.slug}`} aria-labelledby={`h-${s.slug}`} className="mt-10 scroll-mt-16 lg:mt-14 2xl:scroll-mt-6">
                <div className="mb-2.5 flex items-baseline justify-between gap-3 lg:mb-3.5">
                  <h2 id={`h-${s.slug}`} className="font-display text-[22px] font-semibold leading-none tracking-[-0.01em]">{s.name}</h2>
                  <span className="text-[13px] text-(--vr-muted)">{t.plural(s.entries.length, "{n} item", "{n} items")}</span>
                </div>
                <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 lg:gap-4">
                  {s.entries.map((e) => (
                    <ProductCard key={e.key} e={e} drink={s.drink} qty={entryQty(e)} orderingOn={orderingOn} onOpen={() => setOpenKey(e.key)}
                      onAdd={() => (e.options.length === 1 ? add(e, e.options[0]) : setOpenKey(e.key))}
                      onQty={e.options.length === 1 ? (v) => setQty(e.options[0].id, v) : null} />
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {/* Computers: the order, always in view */}
          {orderingOn && (
            <aside className="hidden lg:sticky lg:top-6 lg:block">
              {(under || (tableMode && table)) && (
                <div className="mb-4 [&>*:first-child]:mt-0">
                  {tableMode && table && <TableSessionCard table={table} placeLabel={placeLine(place, t)} />}
                  {under}
                </div>
              )}
              <CartPanel place={place} lines={lines} subtotal={subtotal} fee={fee} setQty={setQty} onCheckout={() => setCheckingOut(true)}
                who={tableMode ? (seated ? { name: seatedName ?? who?.name ?? t("You"), phone: who?.phone ?? "" } : null) : needsWho ? who : null} needsWho={needsWho}
                onWho={tableMode && seated ? null : () => setAsking({ then: null, item: null })} />
            </aside>
          )}
        </div>
        {bottom}
        <WebsiteLine className="mt-8 text-(--vr-ink)" link="text-(--vr-gold-ink)" />
      </div>

      {/* Phones: the order at the bottom */}
      <AnimatePresence>
        {orderingOn && count > 0 && !checkingOut && (
          <motion.div initial={{ y: 90 }} animate={{ y: 0 }} exit={{ y: 90 }} transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:hidden">
            <button type="button" onClick={() => setCheckingOut(true)}
              className="mx-auto flex h-14 w-full max-w-md items-center gap-3 rounded-xl bg-(--vr-dark) pl-2 pr-5 text-white shadow-[0_10px_24px_-12px_rgba(11,18,36,0.7)]">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-(--vr-gold) text-[14px] font-bold text-(--vr-ink)">{count}</span>
              <span className="min-w-0 flex-1 text-left text-[14px] font-semibold">{t("View order")}</span>
              <span className="text-[14px] font-semibold tabular-nums">{tzs(subtotal + fee)}</span>
              <ArrowRight className="size-4 text-(--vr-gold)" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* "Added" */}
      <AnimatePresence>
        {added && (
          <motion.div key={added.n} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }}
            className="pointer-events-none fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-[60] flex justify-center px-4 lg:bottom-6">
            <span className="inline-flex max-w-full items-center gap-2 rounded-xl bg-(--vr-card) px-3.5 py-2 text-[13px] font-medium shadow-[0_12px_30px_-12px_rgba(20,26,39,0.55)] ring-1 ring-(--vr-line)">
              <span className="grid size-4 shrink-0 place-items-center rounded-full bg-emerald-600 text-white"><Check className="size-2.5" strokeWidth={3.5} /></span>
              <span className="truncate">{t("{name} added", { name: added.name })}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <ProductSheet opened={opened?.e ?? null} section={opened?.s.name ?? ""} drink={!!opened?.s.drink} cart={cart} orderingOn={orderingOn}
        onClose={() => setOpenKey(null)} onSet={(o, qty) => { if (opened) add(opened.e, o, qty); }}
        pairs={opened ? (opened.s.drink ? pairs.food : pairs.drink).filter((p) => p.key !== opened.e.key).slice(0, 6) : []}
        pairQty={entryQty} onPick={setOpenKey} onAddPair={(p) => (p.options.length === 1 ? add(p, p.options[0]) : setOpenKey(p.key))} />

      <CheckoutSheet open={checkingOut} onClose={() => setCheckingOut(false)} place={place} lines={lines} subtotal={subtotal} fee={fee} setQty={setQty}>
        <Checkout config={checkout} lines={lines} total={subtotal + fee} who={who} onWho={() => setAsking({ then: null, item: null })} onDone={() => setCart({})}
          seated={tableMode ? (seated ? { name: seatedName ?? who?.name ?? t("You"), table: table?.mine?.table != null ? spotName(table.mine.table, t) : placeLine(place, t) } : null) : undefined} />
      </CheckoutSheet>

      <WhoSheet open={!!asking} item={asking?.item ?? null} place={place} who={who} lookup={lookup} onClose={() => setAsking(null)} table={tableMode}
        onDone={async (w) => {
          if (tableMode) { const blocked = await startTable(w); if (blocked) return blocked; } else setWho(w);
          const then = asking?.then; setAsking(null); then?.();
          return null;
        }} />
    </main>
  );
}

/** The welcome: a dish from the menu to the screen's edge, whether we are open, and where your order goes. */
const SECTION_ICONS: [RegExp, typeof Coffee][] = [
  [/^all$/, LayoutGrid], [/breakfast/, Coffee], [/salad/, Salad], [/starter|soup/, Soup], [/fish|sea/, Fish], [/meat|beef|steak/, Beef],
  [/chicken/, Drumstick], [/swahili|indian|curry/, CookingPot], [/pasta/, Wheat], [/sandwich|wrap/, Sandwich], [/pizza/, Pizza], [/burger/, Hamburger],
  [/bite|snack|dessert/, Cookie], [/bbq|grill/, Flame], [/side/, Carrot], [/soft|juice|energy|water/, CupSoda], [/beer/, Beer],
  [/wine|champagne/, Wine], [/whisky|brandy/, GlassWater], [/spirit|gin|liqueur|tequila|cocktail/, Martini], [/cigar/, Cigarette],
];
/** A small picture for a menu section, read from its name ("local-beers" → a beer glass). */
function SectionIcon({ slug, drink, className }: { slug: string; drink: boolean; className?: string }) {
  const Icon = SECTION_ICONS.find(([re]) => re.test(slug))?.[1] ?? (drink ? Wine : UtensilsCrossed);
  return <Icon className={className} strokeWidth={1.7} aria-hidden />;
}

/** The top of the menu: a hello and one line, no card — the way a good food app opens. */
function Hello({ status, name, phone, onProfile }: { status: AppStatus; name: string | null; phone: string | null; onProfile: (() => void) | null }) {
  const t = useT();
  return (
    <section className="relative pt-2">
      {onProfile && name && (
        <button type="button" onClick={onProfile} aria-label={`${name} · ${phone ?? ""} · ${t("Change")}`} title={`${name} · ${phone ?? ""}`}
          className="absolute right-0 top-3 grid size-12 place-items-center rounded-full bg-(--vr-dark) font-display text-[19px] font-semibold text-(--vr-gold) ring-2 ring-(--vr-gold)/50 ring-offset-2 ring-offset-(--vr-bg) shadow-[0_10px_22px_-12px_rgba(11,18,36,0.8)] transition hover:ring-(--vr-gold)">
          {name.charAt(0).toUpperCase()}
        </button>
      )}
      <p className="text-[14px] text-(--vr-muted)">
        {name ? t("Hi, {name}", { name: name.split(" ")[0] }) : t("Welcome")}
        {!status.open && <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-(--vr-card) px-2 py-0.5 text-[12px] ring-1 ring-(--vr-line)"><span className="size-1.5 rounded-full bg-(--vr-muted)/50" />{t("Closed for orders")}</span>}
      </p>
      <h1 className="mt-1.5 font-display text-[32px] font-semibold leading-[1.05] tracking-[-0.02em] sm:text-[38px]">{t("Good food.")}<br /><span className="text-(--vr-gold-ink)">{t("Good moments.")}</span></h1>
    </section>
  );
}

/** One dish the kitchen is proud of, as a dark card under the categories: words and a gold button left, the dish right. */
function OfferCard({ e, orderingOn, onOpen }: { e: RestaurantEntry; orderingOn: boolean; onOpen: () => void }) {
  const t = useT();
  const words = e.name.split(" ");
  const last = words.length > 1 ? words.pop() : null;
  return (
    <section className="relative mt-4 overflow-hidden rounded-[22px] bg-(--vr-dark) text-white shadow-[0_22px_44px_-26px_rgba(11,18,36,0.9)]">
      <span aria-hidden className="absolute -right-10 -top-16 size-56 rounded-full bg-[radial-gradient(circle,rgba(255,170,70,0.35),transparent_65%)]" />
      <div className="relative grid min-h-[168px] grid-cols-[1fr_46%] items-center sm:min-h-[200px]">
        <div className="py-5 pl-5 pr-1">
          <p className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-white/75"><ChefHat className="size-3.5 text-(--vr-gold)" />{t("Chef's pick")}</p>
          <h2 className="mt-1.5 line-clamp-3 font-display text-[21px] font-semibold leading-[1.1] sm:text-[26px]">{words.join(" ")}{last && <> <span className="text-(--vr-gold)">{last}</span></>}</h2>
          <p className="mt-1 text-[12.5px] tabular-nums text-white/70">{e.options.length > 1 ? t("from {price}", { price: tzs(fromPrice(e)) }) : tzs(fromPrice(e))}</p>
          <button type="button" onClick={onOpen} className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-full bg-(--vr-gold) px-4 text-[13px] font-semibold text-(--vr-ink) shadow-[0_8px_20px_-8px_rgba(255,170,70,0.9)] transition hover:brightness-105">
            {orderingOn ? t("Order now") : t("View")}<ArrowRight className="size-3.5" />
          </button>
        </div>
        <button type="button" onClick={onOpen} aria-label={t("{name} — details", { name: e.name })} className="relative h-full min-h-[168px]">
          {e.cut
            ? <Image src={e.cut} alt="" fill preload sizes="200px" className="scale-[1.12] object-contain drop-shadow-[0_18px_22px_rgba(0,0,0,0.55)]" />
            : e.image && <Image src={e.image} alt="" fill preload sizes="200px" className="object-cover [mask-image:linear-gradient(to_right,transparent,black_35%)]" />}
        </button>
      </div>
    </section>
  );
}

/** A room: the guest, their stay & bill, and today's orders. */
function RoomBar({ place, link = true }: { place: Extract<AppPlace, { kind: "room" }>; link?: boolean }) {
  const t = useT();
  return (
    <div className="mt-2.5 flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
      {/* The white bill card at the top already opens the bill (room QR, owner 2026-12-17). */}
      {link && <Link href={place.stayHref} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl bg-(--vr-card) px-3 text-[12px] font-medium ring-1 ring-(--vr-line) hover:ring-(--vr-gold)">
        <Receipt className="size-3.5 text-(--vr-gold-ink)" />{t("Your stay & bill")}
      </Link>}
      {place.orders.slice(0, 6).map((o) => {
        const inner = (
          <>
            <span className="font-semibold">#{o.number.replace(/^ORD-\d{4}-0*/, "")}</span>
            <span className={cn(o.status === "CANCELLED" ? "text-rose-700" : ["DELIVERED", "COMPLETED", "COLLECTED"].includes(o.status) ? "text-emerald-700" : "text-(--vr-gold-ink)")}>{t(STATUS_WORD[o.status] ?? o.status)}</span>
          </>
        );
        return o.track
          ? <Link key={o.number} href={`/order/${o.track}`} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl bg-(--vr-card) px-3 text-[12px] ring-1 ring-(--vr-line) hover:ring-(--vr-gold)">{inner}</Link>
          : <span key={o.number} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl bg-(--vr-card) px-3 text-[12px] ring-1 ring-(--vr-line)">{inner}</span>;
      })}
    </div>
  );
}

/** Big screens: the menu's categories down the side, food then drinks, the one in view marked. */
function CategoryRail({ sections, active, onGo }: { sections: RestaurantMenu["sections"]; active: string; onGo: (slug: string) => void }) {
  const t = useT();
  const groups = [{ name: msg("Food"), list: sections.filter((s) => !s.drink) }, { name: msg("Drinks"), list: sections.filter((s) => s.drink) }].filter((g) => g.list.length);
  const item = (slug: string, name: React.ReactNode, count?: number) => {
    const on = active === slug;
    return (
      <button key={slug} type="button" onClick={() => onGo(slug)} aria-current={on || undefined}
        className={cn("flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[13.5px] transition",
          on ? "bg-(--vr-dark) font-semibold text-white" : "text-(--vr-ink)/80 hover:bg-(--vr-bg) hover:text-(--vr-ink)")}>
        <span className="truncate">{name}</span>
        {count !== undefined && <span className={cn("text-[11.5px] tabular-nums", on ? "text-(--vr-gold)" : "text-(--vr-muted)")}>{count}</span>}
      </button>
    );
  };
  return (
    <nav aria-label={t("Menu categories")} className="hidden 2xl:sticky 2xl:top-6 2xl:block">
      <div className="rounded-xl bg-(--vr-card) p-2 ring-1 ring-(--vr-line)">
        {item("all", <span className="inline-flex items-center gap-1.5">{t("All the menu")}</span>)}
        {groups.map((g) => (
          <div key={g.name}>
            <p className="px-3 pb-1 pt-3.5 text-[11.5px] font-semibold  text-(--vr-muted)">{t(g.name)}</p>
            {g.list.map((s) => item(s.slug, s.name, s.entries.length))}
          </div>
        ))}
      </div>
    </nav>
  );
}

/** A row that slides sideways: swipe on phones, arrows on computers. */
function Rail({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const measure = useCallback(() => {
    const el = ref.current;
    if (el) setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(measure); // also measures once at the start
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);
  const go = (d: 1 | -1) => { const el = ref.current; if (el) el.scrollBy({ left: d * Math.max(200, el.clientWidth * 0.8), behavior: "smooth" }); };
  const arrow = "grid size-8 place-items-center rounded-full bg-(--vr-card) ring-1 ring-(--vr-line) transition hover:ring-(--vr-gold) disabled:opacity-35 disabled:hover:ring-(--vr-line)";
  return (
    <section aria-label={title} className="mt-4 lg:mt-5">
      <div className="mb-2.5 flex items-center justify-between gap-3 lg:mb-3.5">
        <h2 className="font-display text-[22px] font-semibold leading-none tracking-[-0.01em]">{title}</h2>
        <div className="flex items-center gap-3">
          <span className="text-[13px] text-(--vr-muted)">{note}</span>
          {!(edge.start && edge.end) && (
            <span className="hidden gap-1.5 lg:flex">
              <button type="button" onClick={() => go(-1)} disabled={edge.start} aria-label={t("Back")} className={arrow}><ChevronLeft className="size-4" /></button>
              <button type="button" onClick={() => go(1)} disabled={edge.end} aria-label={t("More")} className={arrow}><ChevronRight className="size-4" /></button>
            </span>
          )}
        </div>
      </div>
      <div ref={ref} onScroll={measure}
        className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:scroll-px-0 lg:gap-4 lg:px-0">
        {children}
      </div>
    </section>
  );
}

/** Who is ordering — after they said so; "Change" asks again. */

/**
 * Before the first item goes in: who is ordering. The phone first — someone we know is
 * greeted by name and just continues; someone new adds their name. Then the item goes in.
 */
function WhoSheet({ open, item, place, who, lookup, onClose, onDone, table }: {
  open: boolean; item: { name: string; image: string | null } | null; place: AppPlace; who: Who | null;
  lookup: (phone: string) => Promise<string | null>; onClose: () => void;
  /** Resolves with a message when they cannot go on (e.g. someone else's table). */
  onDone: (w: Who) => Promise<string | null>;
  /** At a table: starting their table (their session). */
  table?: boolean;
}) {
  const t = useT();
  return (
    <Sheet open={open} onClose={onClose} label={table ? t("Let's get your order started") : t("Who is ordering?")}>
      <WhoForm item={item} place={place} initial={who} lookup={lookup} onClose={onClose} onDone={onDone} table={table} />
    </Sheet>
  );
}

function WhoForm({ item, place, initial, lookup, onClose, onDone, table }: {
  item: { name: string; image: string | null } | null; place: AppPlace; initial: Who | null;
  lookup: (phone: string) => Promise<string | null>; onClose: () => void; onDone: (w: Who) => Promise<string | null>; table?: boolean;
}) {
  const t = useT();
  const f = useWhoForm(initial, lookup);
  const [busy, setBusy] = useState(false);
  const [blocked, setBlocked] = useState<string | null>(null);
  const input = "block h-12 w-full rounded-xl border border-(--vr-line) bg-white text-[16px] outline-none transition placeholder:text-(--vr-muted)/60 focus:border-(--vr-gold) focus:ring-4 focus:ring-(--vr-gold)/15";
  const submit = async () => {
    if (!f.result || busy) return;
    setBusy(true); setBlocked(null);
    try { setBlocked(await onDone(f.result)); } catch { setBlocked(t("Something went wrong — please try again.")); } finally { setBusy(false); }
  };
  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={(ev) => { ev.preventDefault(); void submit(); }}>
      <div className="flex justify-start px-4 pt-[max(0.9rem,env(safe-area-inset-top))] sm:justify-end sm:pt-4">
        <button type="button" onClick={onClose} aria-label={t("Back to the menu")} className="grid size-10 place-items-center rounded-full bg-(--vr-bg) hover:bg-(--vr-line) sm:size-8">
          <ChevronLeft className="size-5 sm:hidden" /><X className="hidden size-4 sm:block" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2 sm:px-7 sm:pb-7">
        <span className="grid size-12 place-items-center rounded-full bg-(--vr-dark) ring-[1.5px] ring-(--vr-gold)/60">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-192.png" alt="" className="size-9 rounded-full" />
        </span>
        <h2 className="mt-4 font-display text-[22px] font-semibold leading-[1.15]">{table ? t("Let’s get your order started") : t("Who is ordering?")}</h2>
        <p className="mt-1.5 text-[13.5px] leading-snug text-(--vr-muted)">{table
          ? t("Your name and number, once — then order as often as you like. Everything goes on one bill for your table.")
          : t("Your number and name — so we know whose order it is, and can tell you when it is ready.")}</p>
        <p className="mt-3 inline-flex max-w-full items-center gap-2 rounded-full bg-(--vr-gold-soft) py-1 pl-1 pr-3 text-(--vr-gold-ink)">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-(--vr-dark) text-(--vr-gold)"><PlaceIcon place={place} className="size-3.5" /></span>
          <span className="truncate text-[12.5px] font-semibold">{placeLine(place, t)}</span>
        </p>

        <label className="mt-6 block">
          <span className="text-[12.5px] font-medium text-(--vr-ink)/80">{t("Phone number (WhatsApp)")}</span>
          <span className="relative mt-1 block">
            <Phone className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-(--vr-muted)" />
            <input value={f.phone} onChange={(ev) => f.setPhone(ev.target.value)} type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" autoFocus
              className={cn(input, "pl-11 pr-11 tabular-nums")} />
            <span className="absolute right-4 top-1/2 -translate-y-1/2">
              {f.step === "checking" ? <Loader2 className="size-4 animate-spin text-(--vr-muted)" />
                : f.step === "known" || f.step === "new" ? <span className="grid size-5 place-items-center rounded-full bg-emerald-600 text-white"><Check className="size-3" strokeWidth={3} /></span> : null}
            </span>
          </span>
        </label>

        <AnimatePresence mode="wait" initial={false}>
          {f.step === "known" && (
            <motion.div key="known" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="mt-3 flex items-center gap-3 rounded-xl bg-(--vr-gold-soft) p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--vr-dark) font-display text-[17px] font-semibold text-(--vr-gold)">{f.knownName!.charAt(0).toUpperCase()}</span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block text-[12px] text-(--vr-gold-ink)">{t("Welcome back")}</span>
                <span className="block truncate text-[15px] font-semibold">{f.knownName}</span>
              </span>
              <button type="button" onClick={f.notMe} className="shrink-0 text-[12px] font-medium text-(--vr-gold-ink) underline underline-offset-2">{t("Not you?")}</button>
            </motion.div>
          )}
          {f.step === "new" && (
            <motion.label key="new" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 block">
              <span className="text-[12.5px] font-medium text-(--vr-ink)/80">{t("Your name")}</span>
              <input value={f.name} onChange={(ev) => f.setName(ev.target.value)} autoComplete="name" autoCapitalize="words" placeholder={t("e.g. Asha")} autoFocus maxLength={80}
                className={cn(input, "mt-1 px-4")} />
            </motion.label>
          )}
        </AnimatePresence>

        {item && (
          <p className="mt-5 flex items-center gap-2.5 text-[12.5px] text-(--vr-muted)">
            <span className="relative size-9 shrink-0 overflow-hidden rounded-2xl bg-(--vr-line)">
              {item.image && <Image src={item.image} alt="" fill sizes="36px" className="object-cover" />}
            </span>
            <span className="min-w-0">{t.rich("Then <b>{name}</b> goes in your order.", { b: (c) => <strong className="font-semibold text-(--vr-ink)">{c}</strong> }, { name: item.name })}</span>
          </p>
        )}
        {blocked && <p role="alert" className="mt-4 rounded-xl bg-amber-50 px-3.5 py-3 text-[13px] leading-snug text-amber-900 ring-1 ring-amber-200">{blocked}</p>}
        <button type="submit" disabled={!f.result || busy}
          className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-(--vr-dark) text-[14.5px] font-semibold text-white transition hover:bg-black disabled:opacity-40">
          {f.step === "checking" || busy ? <><Loader2 className="size-4 animate-spin" />{busy ? t("One moment…") : t("Checking…")}</> : <>{t("Continue")}<ArrowRight className="size-4 text-(--vr-gold)" /></>}
        </button>
        <p className="mt-2.5 text-center text-[11.5px] text-(--vr-muted)">{table ? t("Asked once at this table · used only for your orders and bill") : t("Asked once on this phone · used only for your orders and bill")}</p>
      </div>
    </form>
  );
}

function Badge({ badge, small }: { badge: RestaurantEntry["badge"]; small?: boolean }) {
  const t = useT();
  if (!badge) return null;
  const size = small ? "text-[12.5px]" : "text-[13.5px]";
  return badge === "featured"
    ? <span className={cn("inline-flex items-center gap-1 font-semibold text-(--vr-gold-ink)", size)}><ChefHat className="size-2.5" />{t("Chef's pick")}</span>
    : <span className={cn("inline-flex items-center gap-1 font-semibold text-(--vr-gold-ink)", size)}><Flame className="size-2.5" />{t("Popular")}</span>;
}

/** No photo yet: a calm placeholder (the photo can be added in Menu & prices). */
function Photo({ e, drink, sizes, className }: { e: RestaurantEntry; drink: boolean; sizes: string; className?: string }) {
  if (!e.image) {
    return (
      <span className={cn("absolute inset-0 grid place-items-center bg-[linear-gradient(135deg,#e5e3df,#e0d1bb)] text-(--vr-gold-ink)/55", className)}>
        {drink ? <Wine className="size-6" strokeWidth={1.4} /> : <UtensilsCrossed className="size-6" strokeWidth={1.4} />}
      </span>
    );
  }
  return <Image src={e.image} alt={e.name} fill sizes={sizes} className={cn("object-cover", className)} />;
}


/** Recommended: every one the same size — a tall photo, the name on one line, the price under it. */
function FeaturedCard({ e, qty, orderingOn, onOpen, onAdd }: { e: RestaurantEntry; qty: number; orderingOn: boolean; onOpen: () => void; onAdd: () => void }) {
  return (
    <ul className="w-[158px] shrink-0 snap-start py-1 sm:w-[200px] lg:w-[210px]">
      <ProductCard e={e} drink={false} qty={qty} orderingOn={orderingOn} onOpen={onOpen} onAdd={onAdd} onQty={null} />
    </ul>
  );
}

/** One dish on its own small card: the photo, the name, the price, and a round amber "+" beside the price. */
function ProductCard({ e, drink, qty, orderingOn, onOpen, onAdd, onQty }: {
  e: RestaurantEntry; drink: boolean; qty: number; orderingOn: boolean; onOpen: () => void; onAdd: () => void; onQty: ((v: number) => void) | null;
}) {
  const t = useT();
  const ok = orderable(e);
  return (
    <li className="group relative flex min-w-0 flex-col rounded-[20px] bg-(--vr-card) p-2 pb-2.5 shadow-[0_10px_26px_-20px_rgba(11,18,36,0.55)]">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-[#efe9df]">
        <button type="button" onClick={onOpen} aria-label={t("{name} — details", { name: e.name })} className="absolute inset-0">
          {e.image
            ? <Image src={e.image} alt="" fill sizes="(min-width:1024px) 240px, 46vw" className={cn("object-cover transition duration-500 group-hover:scale-[1.03] motion-reduce:transition-none", !ok && "opacity-55")} />
            : <span className="absolute inset-0 grid place-items-center text-(--vr-gold-ink)/40">{drink ? <Wine className="size-7" strokeWidth={1.2} /> : <UtensilsCrossed className="size-7" strokeWidth={1.2} />}</span>}
        </button>
        {!ok && <span className="absolute left-2 top-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold">{t("Sold out")}</span>}
        {e.badge && ok && <span className="absolute left-2 top-2 rounded-full bg-white/95 px-2 py-0.5 shadow-sm"><Badge badge={e.badge} small /></span>}
      </div>
      <button type="button" onClick={onOpen} className="mt-2 px-1 text-left">
        <span className="line-clamp-2 min-h-[2.5em] text-[13.5px] font-semibold leading-tight">{e.name}</span>
      </button>
      <div className="mt-1 flex items-center justify-between gap-1 pl-1">
        <span className="min-w-0 truncate text-[13px] tabular-nums text-(--vr-muted)">{e.options.length > 1 ? t("from {price}", { price: tzs(fromPrice(e)) }) : tzs(fromPrice(e))}</span>
        {orderingOn && ok && (qty > 0 && onQty ? (
          <span className="inline-flex h-8 shrink-0 items-center rounded-full bg-(--vr-gold) text-(--vr-ink)">
            <button type="button" onClick={() => onQty(qty - 1)} aria-label={t("One less {name}", { name: e.name })} className="grid size-8 place-items-center rounded-full">{qty === 1 ? <Trash2 className="size-3" /> : <Minus className="size-3.5" />}</button>
            <span className="w-3.5 text-center text-[13px] font-bold tabular-nums">{qty}</span>
            <button type="button" onClick={() => onQty(qty + 1)} aria-label={t("One more {name}", { name: e.name })} className="grid size-8 place-items-center rounded-full"><Plus className="size-3.5" strokeWidth={2.5} /></button>
          </span>
        ) : (
          <motion.button type="button" whileTap={{ scale: 0.88 }} onClick={onAdd} aria-label={e.options.length > 1 ? t("Choose a size of {name}", { name: e.name }) : t("Add {name}", { name: e.name })}
            className="grid size-8 shrink-0 place-items-center rounded-full bg-(--vr-gold) text-(--vr-ink) shadow-[0_6px_14px_-6px_rgba(255,160,60,0.9)] transition hover:brightness-105">
            {qty > 0 ? <span className="text-[12px] font-bold">{qty}</span> : <Plus className="size-4" strokeWidth={2.4} />}
          </motion.button>
        ))}
      </div>
    </li>
  );
}

/** A full page on phones (slides up over the menu), a centred card on computers. */
const openSheets: symbol[] = []; // Escape closes only the one on top (e.g. "who is ordering" over the order)

export function Sheet({ open, onClose, label, wide, product, children }: { open: boolean; onClose: () => void; label: string; wide?: boolean; product?: boolean; children: React.ReactNode }) {
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    if (!open) return;
    const id = Symbol();
    openSheets.push(id);
    const k = (ev: KeyboardEvent) => { if (ev.key === "Escape" && openSheets.at(-1) === id) close.current(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); openSheets.splice(openSheets.indexOf(id), 1); document.body.style.overflow = prev; };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex justify-center bg-[#141a27]/50 backdrop-blur-[2px] sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={label} onClick={(ev) => ev.stopPropagation()}
            initial={{ y: "6%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "6%", opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 38 }}
            className={cn("vr relative flex w-full flex-col overflow-hidden bg-(--vr-card) text-(--vr-ink) shadow-2xl sm:h-auto sm:max-h-[90svh] sm:rounded-2xl", wide ? "sm:max-w-lg" : "sm:max-w-md",
              // A dish on a phone: a sheet as tall as what it holds, rising from the bottom — no empty space (owner, 2026-12-17).
              product ? "mt-auto max-h-[94svh] rounded-t-[28px] sm:mt-0" : "h-svh",
              product && "lg:h-[min(580px,88svh)] lg:max-w-[900px] lg:flex-row")}>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A dish or drink as its own page: a big photo, what it is, the size, how many — and add. */
function ProductSheet({ opened, section, drink, cart, orderingOn, onClose, onSet, pairs, pairQty, onPick, onAddPair }: {
  opened: RestaurantEntry | null; section: string; drink: boolean; cart: Record<string, number>; orderingOn: boolean;
  onClose: () => void; onSet: (o: RestaurantOption, qty: number) => void;
  pairs: RestaurantEntry[]; pairQty: (e: RestaurantEntry) => number; onPick: (key: string) => void; onAddPair: (e: RestaurantEntry) => void;
}) {
  const t = useT();
  const [pick, setPick] = useState<string | null>(null);
  const [qty, setQtyLocal] = useState<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const pickPair = (key: string) => { setPick(null); setQtyLocal(null); body.current?.scrollTo({ top: 0 }); onPick(key); };
  const e = opened;
  const option = e ? e.options.find((o) => o.id === pick) ?? e.options.find((o) => o.available) ?? e.options[0] : null;
  const inCart = option ? cart[option.id] ?? 0 : 0;
  const amount = qty ?? Math.max(1, inCart);
  const close = useCallback(() => { setPick(null); setQtyLocal(null); onClose(); }, [onClose]);
  return (
    <Sheet open={!!e && !!option} onClose={close} label={e?.name ?? t("Dish")} product>
      {e && option && (
        <>
          <div className="relative h-[34svh] w-full shrink-0 overflow-hidden bg-(--vr-line) sm:h-auto sm:aspect-[16/10] sm:rounded-t-3xl lg:aspect-auto lg:h-auto lg:w-[47%] lg:self-stretch lg:rounded-r-none lg:rounded-l-3xl">
            <HeroPhoto key={e.key} e={e} drink={drink} />
            <div aria-hidden className="absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/35 to-transparent" />
            <span aria-hidden className="absolute left-1/2 top-2.5 h-[5px] w-9 -translate-x-1/2 rounded-full bg-white/70 sm:hidden" />
            <button type="button" onClick={close} aria-label={t("Back to the menu")}
              className="absolute right-3.5 top-3.5 grid size-8 place-items-center rounded-full bg-black/35 text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-black/50 lg:hidden">
              <X className="size-[15px]" strokeWidth={2.5} />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 flex-col lg:min-w-0">
          <button type="button" onClick={close} aria-label={t("Close")} className="absolute right-4 top-4 z-10 hidden size-9 place-items-center rounded-full bg-(--vr-bg) transition hover:bg-(--vr-line) lg:grid"><X className="size-4" /></button>
          <div ref={body} className="relative -mt-6 flex-1 overflow-y-auto overscroll-contain rounded-t-[26px] bg-(--vr-card) px-5 pb-4 pt-5 sm:mt-0 sm:rounded-none lg:px-8 lg:pt-8">
            <div className="flex items-center gap-2">
              <span className="text-[11.5px] font-semibold  text-(--vr-gold-ink)">{section}</span>
              <Badge badge={e.badge} small />
            </div>
            <div className="mt-1 flex items-baseline justify-between gap-4 lg:pr-10">
              <h2 className="min-w-0 font-display text-[21px] font-semibold leading-[1.2] lg:text-[26px]">{e.name}</h2>
              <p className="shrink-0 text-[16px] font-semibold tabular-nums text-(--vr-gold-ink)">{tzs(option.price)}</p>
            </div>
            {e.description && <p className="mt-3 text-[14px] leading-relaxed text-(--vr-muted)">{e.description}</p>}
            {e.options.length > 1 && (
              <div className="mt-5">
                <p className="mb-2 text-[11px] font-semibold  text-(--vr-muted)">{t("Choose a size")}</p>
                <div className="flex flex-wrap gap-2">
                  {e.options.map((o) => (
                    <button key={o.id} type="button" disabled={!o.available} onClick={() => { setPick(o.id); setQtyLocal(null); }} aria-pressed={option.id === o.id}
                      className={cn("rounded-full px-4 py-2 text-center transition disabled:opacity-40", option.id === o.id ? "bg-(--vr-gold) text-(--vr-ink) shadow-[0_8px_18px_-8px_rgba(255,160,60,0.9)]" : "bg-(--vr-bg) hover:bg-(--vr-gold-soft)")}>
                      <div className="text-[13px] font-semibold">{o.label}</div>
                      <div className={cn("text-[11.5px] tabular-nums", option.id === o.id ? "text-(--vr-ink)/70" : "text-(--vr-muted)")}>{o.available ? tzs(o.price) : t("Sold out")}</div>
                      {(cart[o.id] ?? 0) > 0 && <div className="text-[11.5px] font-semibold text-(--vr-gold-ink)">{t("{n} in order", { n: cart[o.id] })}</div>}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {!option.available && <p className="mt-4 rounded-xl bg-(--vr-bg) px-3.5 py-2.5 text-[13px]">{t("Sold out today — ask us what is fresh.")}</p>}
            {pairs.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-[13px] font-semibold">{drink ? t("Goes well with") : t("Something to drink?")}</p>
                <ul className="divide-y divide-(--vr-line) rounded-2xl bg-(--vr-bg) px-3">
                  {pairs.slice(0, 3).map((p) => (
                    <li key={p.key} className="flex items-center gap-3 py-2.5">
                      <button type="button" onClick={() => pickPair(p.key)} aria-label={t("{name} — details", { name: p.name })} className="relative size-11 shrink-0 overflow-hidden rounded-xl bg-(--vr-line)">
                        <Photo e={p} drink={!drink} sizes="44px" />
                      </button>
                      <button type="button" onClick={() => pickPair(p.key)} className="min-w-0 flex-1 text-left leading-tight">
                        <span className="block truncate text-[13.5px] font-semibold">{p.name}</span>
                        <span className="mt-0.5 block text-[12px] tabular-nums text-(--vr-muted)">{p.options.length > 1 ? t("from {price}", { price: tzs(fromPrice(p)) }) : tzs(fromPrice(p))}</span>
                      </button>
                      {orderingOn && orderable(p) && (
                        <button type="button" onClick={() => onAddPair(p)} aria-label={p.options.length > 1 ? t("Choose a size of {name}", { name: p.name }) : t("Add {name}", { name: p.name })}
                          className="grid size-8 shrink-0 place-items-center rounded-full bg-(--vr-gold) text-(--vr-ink) shadow-[0_6px_14px_-6px_rgba(255,160,60,0.9)]">
                          {pairQty(p) > 0 ? <span className="text-[12px] font-bold">{pairQty(p)}</span> : <Plus className="size-4" strokeWidth={2.4} />}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          {orderingOn && option.available && (
            <div className="flex items-center gap-3 bg-(--vr-card) px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-12px_28px_-24px_rgba(11,18,36,0.6)] lg:px-8 lg:py-5">
              <div className="inline-flex h-12 shrink-0 items-center gap-1">
                <button type="button" onClick={() => setQtyLocal(Math.max(inCart ? 0 : 1, amount - 1))} aria-label={t("One less")} className="grid size-10 place-items-center rounded-full bg-(--vr-bg) transition hover:bg-(--vr-line)">{amount <= 1 && inCart ? <Trash2 className="size-4" /> : <Minus className="size-4" />}</button>
                <span className="w-7 text-center text-[16px] font-bold tabular-nums">{amount}</span>
                <button type="button" onClick={() => setQtyLocal(Math.min(20, amount + 1))} aria-label={t("One more")} className="grid size-10 place-items-center rounded-full bg-(--vr-bg) transition hover:bg-(--vr-line)"><Plus className="size-4" /></button>
              </div>
              <button type="button" onClick={() => { onSet(option, amount); close(); }}
                className={cn("flex h-12 min-w-0 flex-1 items-center justify-between gap-2 rounded-full px-5 text-[14px] font-semibold transition",
                  amount === 0 ? "justify-center bg-rose-50 text-rose-700 ring-1 ring-rose-200" : "bg-(--vr-gold) text-(--vr-ink) shadow-[0_12px_26px_-12px_rgba(255,160,60,0.95)] hover:brightness-105")}>
                <span className="truncate">{amount === 0 ? t("Remove") : inCart
                  ? t.rich("Update<s> order</s>", { s: (c) => <span className="max-[359px]:hidden">{c}</span> })
                  : t.rich("Add<s> to order</s>", { s: (c) => <span className="max-[359px]:hidden">{c}</span> })}</span>
                {amount > 0 && <span className="shrink-0 whitespace-nowrap border-l border-(--vr-ink)/15 pl-3 tabular-nums">{tzs(option.price * amount)}</span>}
              </button>
            </div>
          )}
          </div>
        </>
      )}
    </Sheet>
  );
}

/** The big photo: a small copy shows at once (soft), the sharp one fades in over it — never an empty box. */
function HeroPhoto({ e, drink }: { e: RestaurantEntry; drink: boolean }) {
  const [sharp, setSharp] = useState(false);
  if (!e.image) return <Photo e={e} drink={drink} sizes="100vw" />;
  return (
    <>
      <Image src={e.image} alt="" aria-hidden fill sizes="96px" className="scale-110 object-cover blur-md" />
      <Image src={e.image} alt={e.name} fill loading="eager" sizes="(min-width:1024px) 430px, (min-width:640px) 448px, 100vw" onLoad={() => setSharp(true)}
        className={cn("object-cover transition-opacity duration-500", sharp ? "opacity-100" : "opacity-0")} />
    </>
  );
}

function Lines({ lines, setQty }: { lines: CartLine[]; setQty: (id: string, qty: number) => void }) {
  const t = useT();
  return (
    <ul className="divide-y divide-(--vr-line)">
      {lines.map((l) => (
        <li key={l.option.id} className="flex items-center gap-3 py-2.5">
          <span className="relative size-11 shrink-0 overflow-hidden rounded-2xl bg-(--vr-bg)"><Photo e={l.entry} drink={false} sizes="44px" /></span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="line-clamp-1 text-[13.5px] font-medium">{l.name}</span>
            <span className="text-[12px] tabular-nums text-(--vr-muted)">{tzs(l.option.price * l.qty)}</span>
          </span>
          <span className="inline-flex h-8 shrink-0 items-center rounded-full ring-1 ring-(--vr-line)">
            <button type="button" onClick={() => setQty(l.option.id, l.qty - 1)} aria-label={t("One less {name}", { name: l.name })} className="grid size-8 place-items-center rounded-full hover:bg-(--vr-bg)">{l.qty === 1 ? <Trash2 className="size-3" /> : <Minus className="size-3" />}</button>
            <span className="w-4 text-center text-[13px] font-semibold tabular-nums">{l.qty}</span>
            <button type="button" onClick={() => setQty(l.option.id, l.qty + 1)} aria-label={t("One more {name}", { name: l.name })} className="grid size-8 place-items-center rounded-full hover:bg-(--vr-bg)"><Plus className="size-3" /></button>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Totals({ subtotal, fee }: { subtotal: number; fee: number }) {
  const t = useT();
  return (
    <dl className="space-y-1 text-[13px]">
      {fee > 0 && <div className="flex justify-between text-(--vr-muted)"><dt>{t("Items")}</dt><dd className="tabular-nums">{tzs(subtotal)}</dd></div>}
      {fee > 0 && <div className="flex justify-between text-(--vr-muted)"><dt>{t("Room service delivery")}</dt><dd className="tabular-nums">{tzs(fee)}</dd></div>}
      <div className="flex items-baseline justify-between pt-1"><dt className="font-semibold">{t("Total")}</dt><dd className="text-[17px] font-semibold tabular-nums">{tzs(subtotal + fee)}</dd></div>
    </dl>
  );
}

/** Computers: the order beside the menu. */
function CartPanel({ place, lines, subtotal, fee, setQty, onCheckout, who, needsWho, onWho }: {
  place: AppPlace; lines: CartLine[]; subtotal: number; fee: number; setQty: (id: string, qty: number) => void; onCheckout: () => void;
  who: Who | null; needsWho: boolean; onWho: (() => void) | null;
}) {
  const t = useT();
  const count = lines.reduce((n, l) => n + l.qty, 0);
  return (
    <section aria-label={t("Your order")} className="rounded-2xl bg-(--vr-card) p-5 ring-1 ring-(--vr-line) shadow-[0_24px_50px_-40px_rgba(20,26,39,0.55)]">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-[24px] font-semibold leading-none">{t("Your order")}</h2>
        {count > 0 && <span className="text-[12px] text-(--vr-muted)">{t.plural(count, "{n} item", "{n} items")}</span>}
      </div>
      {/* Where it goes — and who is ordering */}
      <div className="mt-3.5 overflow-hidden rounded-xl bg-(--vr-bg) ring-1 ring-(--vr-line)">
        <p className="flex items-center gap-2.5 px-3 py-2.5 text-[13px] font-medium">
          <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--vr-dark) text-(--vr-gold)"><PlaceIcon place={place} className="size-3.5" /></span>
          <span className="min-w-0 truncate">{placeLine(place, t)}</span>
        </p>
        {needsWho && (who ? (
          <div className="flex items-center gap-2.5 border-t border-(--vr-line) px-3 py-2.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-(--vr-gold) font-display text-[13px] font-semibold text-(--vr-ink)">{who.name.charAt(0).toUpperCase()}</span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-[13px] font-semibold">{who.name}</span>
              <span className="block text-[11.5px] tabular-nums text-(--vr-muted)">{onWho ? phoneLabel(who.phone) : t("Your table · one bill")}</span>
            </span>
            {onWho && <button type="button" onClick={onWho} className="shrink-0 text-[12px] font-medium text-(--vr-gold-ink) hover:underline">{t("Change")}</button>}
          </div>
        ) : (
          <p className="border-t border-(--vr-line) px-3 py-2.5 text-[12px] leading-snug text-(--vr-muted)">{t("We ask your name and number when you add your first item.")}</p>
        ))}
        {place.kind === "room" && (
          <p className="border-t border-(--vr-line) px-3 py-2.5 text-[12px] text-(--vr-muted)">{t.rich("For <b>{name}</b> · on your room bill", { b: (c) => <strong className="font-semibold text-(--vr-ink)">{c}</strong> }, { name: place.guest })}</p>
        )}
      </div>
      {lines.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-(--vr-line) px-4 py-8 text-center">
          <span className="grid size-11 place-items-center rounded-full bg-(--vr-gold-soft) text-(--vr-gold-ink)"><ShoppingBag className="size-5" /></span>
          <p className="mt-3 text-[14px] font-semibold">{t("Nothing here yet")}</p>
          <p className="mt-0.5 text-[12.5px] text-(--vr-muted)">{t.rich("Tap <b>+</b> on anything you like.", { b: (c) => <strong className="text-(--vr-ink)">{c}</strong> })}</p>
        </div>
      ) : (
        <>
          <div className="mt-2 max-h-[50svh] overflow-y-auto pr-1 [scrollbar-width:thin]"><Lines lines={lines} setQty={setQty} /></div>
          <div className="mt-1 border-t border-(--vr-line) pt-2.5"><Totals subtotal={subtotal} fee={fee} /></div>
          <button type="button" onClick={onCheckout} className="mt-3.5 flex h-12 w-full items-center justify-between rounded-full bg-(--vr-dark) pl-5 pr-4 text-[14px] font-semibold text-white transition hover:bg-black">
            <span>{t("Checkout")}</span>
            <span className="inline-flex items-center gap-2 tabular-nums text-(--vr-gold)">{tzs(subtotal + fee)}<ArrowRight className="size-4" /></span>
          </button>
        </>
      )}
    </section>
  );
}

/** Your order as its own page: back to the menu, the lines, the details for this place and "Place order". */
function CheckoutSheet({ open, onClose, place, lines, subtotal, fee, setQty, children }: {
  open: boolean; onClose: () => void; place: AppPlace; lines: CartLine[]; subtotal: number; fee: number; setQty: (id: string, qty: number) => void; children: React.ReactNode;
}) {
  const t = useT();
  useEffect(() => { if (open && lines.length === 0) onClose(); }, [open, lines.length, onClose]);
  return (
    <Sheet open={open} onClose={onClose} label={t("Your order")} wide>
      <div className="flex items-center gap-3 border-b border-(--vr-line) px-4 pb-3 pt-[max(0.9rem,env(safe-area-inset-top))] sm:px-5 sm:pt-4">
        <button type="button" onClick={onClose} aria-label={t("Back to the menu")} className="grid size-10 shrink-0 place-items-center rounded-full bg-(--vr-bg) hover:bg-(--vr-line) sm:order-last sm:size-8">
          <ChevronLeft className="size-5 sm:hidden" /><X className="hidden size-4 sm:block" />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-[22px] font-semibold leading-none tracking-[-0.01em]">{t("Your order")}</h2>
          <p className="mt-1 flex items-center gap-1.5 truncate text-[12px] text-(--vr-muted)"><PlaceIcon place={place} className="size-3" />{placeLine(place, t)}</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-5">
        <Lines lines={lines} setQty={setQty} />
        <div className="border-t border-(--vr-line) pt-2.5"><Totals subtotal={subtotal} fee={fee} /></div>
        {children}
      </div>
    </Sheet>
  );
}
