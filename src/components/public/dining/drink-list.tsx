import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";
import { typeScale } from "../kit/tokens";
import type { DrinkShelf } from "./menu-data";

/**
 * The bar's drinks, shelf by shelf, from the live menu: a HUD index (not cards) — the shelf number
 * in mono, the shelf in the serif, its line, how many drinks and the lowest real price. A cursor
 * light follows on desktop and a gold rule draws under the row on hover. Each row opens that
 * section of the menu (/menu#<slug>), where drinks are ordered.
 */
export async function DrinkList({ shelves, className }: { shelves: DrinkShelf[]; className?: string }) {
  if (shelves.length === 0) return null;
  const t = await getT();
  return (
    <ul className={cn("grid border-t border-pub-line sm:grid-cols-2 sm:gap-x-10 lg:gap-x-14", className)}>
      {shelves.map((s) => (
        <li key={s.slug} className="min-w-0 border-b border-pub-line">
          <Link
            href={`/menu#${s.slug}`}
            className="group relative flex items-start gap-4 rounded-sm py-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:gap-5 sm:py-7"
          >
            <span className="min-w-0 flex-1">
              <h3 className={cn(typeScale.subheading, "text-pub-fg transition-colors duration-200 group-hover:text-pub-eyebrow motion-reduce:transition-none")}>
                {t(s.name)}
              </h3>
              {s.description && <p className="mt-1.5 text-[15px] leading-relaxed text-pub-muted">{t(s.description)}</p>}
              <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 tabular-nums text-[13px] text-pub-muted">
                <span>
                  <span className="text-pub-fg">{s.count}</span> {t.plural(s.count, "drink", "drinks")}
                </span>
                <span aria-hidden="true" className="h-px w-4 bg-pub-line" />
                <span>
                  {t.rich("From TZS <b>{amount}</b>", { b: (c) => <span className="text-pub-fg">{c}</span> }, { amount: formatNumber(s.from) })}
                </span>
              </p>
            </span>
            <ArrowRight aria-hidden="true" strokeWidth={1.6} className="mt-2 size-4 shrink-0 text-pub-faint transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
