"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { ShowRows } from "./show-rows";

export type AttentionTone = "rose" | "amber" | "gold" | "sky" | "slate";
export interface AttentionRow { tone: AttentionTone; icon: ReactNode; title: string; detail?: string; meta?: string; href: string; group?: string }

const TONE: Record<AttentionTone, { bar: string; icon: string }> = {
  rose: { bar: "bg-rose-500", icon: "text-rose-500" },
  amber: { bar: "bg-amber-500", icon: "text-amber-500" },
  gold: { bar: "bg-[oklch(0.72_0.12_80)]", icon: "text-[oklch(0.62_0.12_80)] dark:text-[oklch(0.78_0.12_80)]" },
  sky: { bar: "bg-sky-500", icon: "text-sky-500" },
  slate: { bar: "bg-slate-400", icon: "text-slate-500 dark:text-slate-400" },
};

/**
 * Things that need someone — the SAME look as Super Drive's "Needs your attention" (owner, 2026-11-08: "very small, exactly like that one"):
 * area chips ABOVE the card as flat 11 px pills (All · Front desk · Money …), then in the card one slim row per item — a 3 px coloured bar,
 * a 16 px icon, a 13 px title and an 11 px line under it, and a small chevron. Three rows in view; the rest are a scroll away under a slim
 * "Scroll for n more" bar. On a phone the title may take two lines and the time ("43 d waiting") sits in front of the detail line.
 */
/** Rows with no area are grouped under this (its English is the key; shown in the reader's language). */
const OTHER = msg("Other");

export function AttentionList({ items, show = 3 }: { items: AttentionRow[]; show?: number }) {
  const t = useT();
  const groups = [...new Set(items.map((i) => i.group ?? OTHER))];
  const [pick, setPick] = useState<string | null>(null);
  const on = pick && groups.includes(pick) ? pick : null;
  const rows = on ? items.filter((i) => (i.group ?? OTHER) === on) : items;
  const chip = (label: string, count: number, active: boolean, value: string | null) => (
    <button key={label} type="button" onClick={() => setPick(value)} aria-pressed={active}
      className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors sm:shrink",
        active ? "bg-foreground text-background" : "bg-muted text-muted-foreground hover:text-foreground")}>
      {t(label)} <span className="tabular-nums opacity-60">{count}</span>
    </button>
  );

  return (
    <div>
      {/* a computer only: on a phone the list stands alone (Nino, 2026-12-17: clean like Target Express) */}
      <div className={cn("mb-2 hidden flex-wrap gap-1.5", items.length > 5 && "lg:flex")}>
        {chip(msg("All"), items.length, !on, null)}
        {groups.map((g) => chip(g, items.filter((i) => (i.group ?? OTHER) === g).length, on === g, g))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-card lg:rounded-xl">
        <ShowRows key={on ?? "all"} show={show} total={rows.length} compact>
          <ul className="divide-y divide-border/60">
            {rows.map((a) => (
              <li key={a.title} data-row>
                <Link href={a.href} className="group flex items-center gap-3.5 px-4 py-2 transition max-lg:min-h-[3.25rem] lg:gap-2.5 lg:px-3.5 lg:py-2.5 transition-colors hover:bg-muted/40">
                  <span aria-hidden className={cn("size-2 shrink-0 rounded-full lg:h-7 lg:w-[3px]", TONE[a.tone].bar)} />
                  <span className={cn("hidden shrink-0 lg:block [&_svg]:size-4", TONE[a.tone].icon)}>{a.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[15px] leading-snug text-foreground lg:line-clamp-1 lg:text-[13px] lg:font-semibold lg:leading-tight">{a.title}</span>
                    {a.detail && (
                      <span className="hidden truncate text-[11px] leading-tight text-muted-foreground lg:block">
                        {a.detail}
                      </span>
                    )}
                  </span>
                  {a.meta && <span className="shrink-0 text-xs tabular-nums text-muted-foreground lg:text-[11px]">{a.meta}</span>}
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground/70 transition-transform lg:size-3.5 group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </ShowRows>
      </div>
    </div>
  );
}
