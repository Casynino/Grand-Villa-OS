"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { typeScale } from "./kit/tokens";
import type { MenuOrder } from "./menu-order";
import type { MenuEntry, MenuSection } from "./menu-browser";
import { useT } from "@/i18n/client";

const n = (v: number) => v.toLocaleString("en-US");
const available = (e: MenuEntry) => e.sizes.some((s) => s.available);

/** "TZS 9,000" — the currency small; "from" when sizes differ. */
function Amount({ entry, className }: { entry: MenuEntry; className?: string }) {
  const t = useT();
  return (
    <span className={cn("inline-flex shrink-0 items-baseline gap-1 whitespace-nowrap", className)}>
      {entry.sizes.length > 1 && <span className="text-[13px] font-medium text-pub-muted">{t("from")}</span>}
      <span className="text-[13px] font-medium text-pub-muted">TZS</span>
      <span className={cn(typeScale.price, "text-[1.0625rem] leading-none text-gold")}>{n(Math.min(...entry.sizes.map((s) => s.price)))}</span>
    </span>
  );
}

type Props = { entries: MenuEntry[]; order: MenuOrder; onOpen: (key: string) => void };

/** One section of the printed menu: its name between two lines, then everything in it. */
export function BoardSection({ section, order, onOpen, note }: { section: MenuSection; order: MenuOrder; onOpen: (key: string) => void; note?: string | null }) {
  const pictured = section.entries.filter((e) => e.image);
  const plain = section.entries.filter((e) => !e.image);
  return (
    <section id={`menu-${section.slug}`} data-menu-section={section.slug} aria-labelledby={`menu-${section.slug}-name`} className="scroll-mt-[calc(var(--pub-header-h)+3.75rem)] pt-10 first:pt-7 lg:scroll-mt-[calc(var(--pub-header-h)+0.5rem)] lg:pt-16 lg:first:pt-10">
      <h2 id={`menu-${section.slug}-name`} className="flex items-center gap-4 text-center font-display text-[1.375rem] font-semibold uppercase leading-tight tracking-[0.02em] text-white before:h-px before:flex-1 before:bg-white/20 after:h-px after:flex-1 after:bg-white/20 lg:gap-7 lg:text-[1.875rem]">
        <span className="max-w-[75%] text-balance">{section.name}</span>
      </h2>
      {pictured.length > 0 && (section.kind === "FOOD" ? <Dishes entries={pictured} order={order} onOpen={onOpen} /> : <Bottles entries={pictured} order={order} onOpen={onOpen} />)}
      {plain.length > 0 && <Plain entries={plain} order={order} onOpen={onOpen} />}
      {note && <p className="mt-5 text-center text-[13px] leading-snug text-white/60">{note}</p>}
    </section>
  );
}

/** The kitchen's dishes: each on the same black stoneware plate, its name, what is in it and its price beside it. */
function Dishes({ entries, order, onOpen }: Props) {
  return (
    <ul className="mt-4 grid gap-x-8 sm:grid-cols-2 lg:mt-7 lg:gap-x-12 lg:gap-y-3">
      {entries.map((e) => (
        <li key={e.key} className={cn("group relative flex items-center gap-4 py-1.5 sm:gap-5 sm:py-2.5", !available(e) && "opacity-50")}>
          <span className="menu-plate relative aspect-square w-[37%] max-w-[10.5rem] shrink-0 sm:w-[46%] lg:max-w-[13rem]" aria-hidden="true">
            <span className="absolute inset-0 rounded-full bg-[linear-gradient(150deg,#7a706a_0%,#3a3431_32%,#171312_74%,#403935_100%)] shadow-[0_18px_26px_-8px_rgb(0_0_0/0.85),0_4px_8px_rgb(0_0_0/0.5),inset_0_1px_1px_rgb(255_255_255/0.28)]" />
            <span className="absolute inset-[5%] rounded-full bg-[radial-gradient(circle_at_45%_38%,#2c2724,#14110f_72%)] shadow-[inset_0_4px_9px_rgb(0_0_0/0.85),0_1px_0_rgb(255_255_255/0.12)]" />
            <span className="absolute inset-[11%] transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none">
              {e.image?.cut
                ? <Image src={e.image.cut} alt="" fill sizes="(min-width: 1024px) 13rem, 11rem" className="object-contain drop-shadow-[0_5px_6px_rgb(0_0_0/0.6)]" />
                : e.image ? <Image src={e.image.src} alt="" fill sizes="(min-width: 1024px) 13rem, 11rem" className="rounded-full object-cover" /> : null}
            </span>
          </span>
          <div className="min-w-0 flex-1 border-b border-white/15 pb-1.5">
            <OpenName e={e} onOpen={onOpen} className="text-[1.0625rem] lg:text-[1.1875rem]" />
            {e.description && <p className="mt-1.5 line-clamp-2 text-[13px] leading-[1.45] text-pub-muted lg:text-sm">{e.description}</p>}
            <div className="mt-1 flex min-h-11 items-center justify-between gap-2"><Amount entry={e} /><Quick e={e} order={order} onOpen={onOpen} className="-mr-2" /></div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The bar's drinks, standing on a lit shelf. */
function Bottles({ entries, order, onOpen }: Props) {
  return (
    <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 lg:mt-8 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-9">
      {entries.map((e) => (
        <li key={e.key} className={cn("group relative flex flex-col", !available(e) && "opacity-50")}>
          <span className="relative block h-36 bg-[radial-gradient(55%_60%_at_50%_100%,rgb(255_190_107/0.2),transparent)] lg:h-48" aria-hidden="true">
            <span className="absolute inset-x-2 bottom-0 top-1 origin-bottom transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transition-none">
              <Image src={e.image!.cut ?? e.image!.src} alt="" fill sizes="(min-width: 1024px) 14rem, 11rem" className="object-contain object-bottom" />
            </span>
          </span>
          <span className="block h-1.5 rounded-b-[3px] bg-[linear-gradient(180deg,#a8733f,#3b2415)] shadow-[0_10px_14px_-4px_rgb(0_0_0/0.8)]" aria-hidden="true" />
          <div className="flex flex-1 flex-col pt-3">
            <OpenName e={e} onOpen={onOpen} className="text-base" />
            <div className="mt-auto flex min-h-11 items-center justify-between gap-1"><Amount entry={e} /><Quick e={e} order={order} onOpen={onOpen} className="-mr-2" /></div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** What has no picture: its name and its price on a line. */
function Plain({ entries, order, onOpen }: Props) {
  return (
    <ul className="mt-4 grid gap-x-12 lg:grid-cols-2">
      {entries.map((e) => (
        <li key={e.key} className={cn("relative flex min-h-14 items-center gap-3 border-b border-white/15", !available(e) && "opacity-50")}>
          <span className="min-w-0 flex-1"><OpenName e={e} onOpen={onOpen} className="text-base" /></span>
          <Amount entry={e} /><Quick e={e} order={order} onOpen={onOpen} className="-mr-2" />
        </li>
      ))}
    </ul>
  );
}

/** The name opens the dish; its touch area is the whole row (the plus stays above it). */
function OpenName({ e, onOpen, className }: { e: MenuEntry; onOpen: (key: string) => void; className?: string }) {
  return (
    <h3 className={cn("font-display font-semibold leading-[1.2] tracking-[-0.015em] text-white", className)}>
      <button type="button" onClick={() => onOpen(e.key)} aria-haspopup="dialog" className="text-left text-balance after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-[12px] focus-visible:after:outline-2 focus-visible:after:outline-gold">{e.name}</button>
    </h3>
  );
}

/** A small plus: one more of this dish (or, when it comes in sizes, its card). It shows how many are in the order. */
function Quick({ e, order, onOpen, className }: { e: MenuEntry; order: MenuOrder; onOpen: (key: string) => void; className?: string }) {
  const t = useT();
  if (!available(e)) return <span className="text-[13px] text-pub-muted">{t("Not today")}</span>;
  const single = e.sizes.length === 1;
  const qty = e.sizes.reduce((sum, x) => sum + order.qty(x.id), 0);
  return (
    <button type="button" onClick={() => (single ? order.setQty(e.sizes[0].id, Math.min(20, qty + 1)) : onOpen(e.key))} aria-haspopup={single ? undefined : "dialog"}
      aria-label={!single ? t("Choose a size of {name}", { name: e.name }) : qty ? t("One more {name}", { name: e.name }) : t("Add {name}", { name: e.name })}
      className={cn("relative z-[1] grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-gold", className)}>
      <span className={cn("grid size-8 place-items-center rounded-full text-sm font-bold transition-colors duration-200", qty ? "bg-gold text-[#10172a]" : "border border-white/35 text-white hover:border-gold hover:text-gold")}>
        {qty || <Plus className="size-4" strokeWidth={1.8} aria-hidden="true" />}
      </span>
    </button>
  );
}
