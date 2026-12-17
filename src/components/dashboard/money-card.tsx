import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { getT } from "@/i18n/server";

export type MoneySplit = { label: string; value: number; color: string };
export type MoneyCell = { label: string; value: string; sub?: string; tone?: "good" | "bad" | "warn"; bar?: number; href?: string; icon?: React.ReactNode; tint?: string };

const TONE = { good: "text-emerald-600 dark:text-emerald-400", bad: "text-rose-600 dark:text-rose-400", warn: "text-amber-600 dark:text-amber-300" };
const n = (v: number) => v.toLocaleString("en-US");
/** "TZS 112,000" → a small, quiet "TZS" and the number in full. */
function Amount({ value, unit = "text-[0.55em]" }: { value: string; unit?: string }) {
  const m = /^TZS\s(.+)$/.exec(value);
  return m ? <><span className={cn("mr-1 align-baseline font-medium tracking-normal text-muted-foreground", unit)}>TZS</span>{m[1]}</> : <>{value}</>;
}

/**
 * Today's money in one calm card (next to a glance ring): the headline figure against yesterday,
 * where it came from as one split bar, then six small figures in a grid — no stack of tiles
 * repeating the ring. Reads well on a phone (two columns) and a computer (three).
 */
export async function MoneyCard({ title, href, linkLabel, headline, split, cells }: {
  title: string; href?: string; linkLabel?: string;
  headline: { value: string; label: string; delta?: number | null; deltaLabel?: string };
  split: MoneySplit[];
  cells: MoneyCell[];
}) {
  const t = await getT();
  const total = split.reduce((sum, s) => sum + s.value, 0);
  const d = headline.delta;
  return (
    <section className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-card p-3.5 max-sm:overflow-visible max-sm:border-0 max-sm:bg-transparent max-sm:p-0 sm:p-5">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px max-sm:hidden bg-linear-to-r from-transparent via-[oklch(0.78_0.12_80)]/70 to-transparent" />
      {/* On a phone: the headline is one card and every small figure its own tile; on a computer it is all one card. */}
      <div className="max-sm:rounded-2xl max-sm:border max-sm:border-border/70 max-sm:bg-card max-sm:p-4 lg:pb-4">
      <div className="relative flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          <span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-50" /><span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" /></span>{title}
        </p>
        {href && <Link href={href} className="inline-flex items-center gap-1 text-xs font-semibold text-[oklch(0.55_0.11_75)] hover:underline dark:text-[oklch(0.8_0.11_82)]">{linkLabel}<ArrowUpRight className="size-3.5" /></Link>}
      </div>

      <div className="relative mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <p className="text-[clamp(1.6rem,6.5vw,2.25rem)] font-semibold leading-none tracking-tight tabular-nums"><Amount value={headline.value} unit="text-[0.45em]" /></p>
        {d != null && (
          <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums", d >= 0 ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" : "bg-rose-500/12 text-rose-600 dark:text-rose-400")}>
            {d >= 0 ? "▲" : "▼"} {Math.abs(Math.round(d))}% {headline.deltaLabel ?? t("vs yesterday")}
          </span>
        )}
      </div>
      <p className="relative mt-1.5 text-xs text-muted-foreground">{headline.label}</p>

      {/* Where it came from — one bar, and only what earned something */}
      <div className={cn("relative mt-3 flex h-2 gap-[3px] overflow-hidden rounded-full bg-muted sm:mt-3.5 sm:h-2.5", total === 0 && "max-sm:hidden")}>
        {total > 0 && split.filter((s) => s.value > 0).map((s) => <span key={s.label} className="h-full rounded-full" style={{ width: `${(s.value / total) * 100}%`, background: s.color }} title={`${s.label}: ${n(s.value)}`} />)}
      </div>
      <ul className={cn("relative mt-2 grid grid-cols-1 gap-x-4 gap-y-1 text-xs min-[440px]:grid-cols-2 sm:mt-2.5 sm:flex sm:flex-wrap sm:gap-x-5 sm:text-[11px]", total === 0 && "max-sm:hidden")}>
        {split.filter((s) => s.value > 0 || total === 0).map((s) => (
          <li key={s.label} className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
            <span className="size-2 shrink-0 rounded-full" style={{ background: s.color }} />
            <span className="truncate">{s.label}</span>
            <strong className="ml-auto font-semibold tabular-nums text-foreground sm:ml-1">{n(s.value)}</strong>
            {total > 0 && <span className="tabular-nums text-muted-foreground/70">{Math.round((s.value / total) * 100)}%</span>}
          </li>
        ))}
      </ul>

      </div>

      {/* Six small figures */}
      <div className="relative mt-3 grid grid-cols-2 gap-3 sm:mt-4 sm:grid-cols-3 sm:gap-px sm:overflow-hidden sm:rounded-xl sm:border sm:border-border/60 sm:bg-border/60 lg:mt-auto">
        {cells.map((c) => {
          const body = (
            <>
              <p className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground sm:gap-1.5 sm:text-[11px]">
                {c.icon && <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg sm:size-5 sm:rounded-md [&_svg]:size-3.5 sm:[&_svg]:size-3", c.tint ?? "bg-muted text-muted-foreground")}>{c.icon}</span>}
                <span className="truncate">{c.label}</span>
              </p>
              <p className={cn("mt-2.5 truncate text-lg font-semibold tabular-nums sm:mt-1", c.tone && TONE[c.tone])}><Amount value={c.value} /></p>
              {c.bar != null && <span className="mt-1 block h-1 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-violet-500" style={{ width: `${Math.min(100, Math.max(0, c.bar))}%` }} /></span>}
              {c.sub && <p className="mt-0.5 truncate text-[11px] text-muted-foreground">{c.sub}</p>}
            </>
          );
          return c.href
            ? <Link key={c.label} href={c.href} className="min-w-0 bg-card p-3.5 max-sm:rounded-2xl max-sm:border max-sm:border-border/70 sm:px-3 sm:py-3 transition-colors hover:bg-muted/40 active:bg-muted/60">{body}</Link>
            : <div key={c.label} className="min-w-0 bg-card p-3.5 max-sm:rounded-2xl max-sm:border max-sm:border-border/70 sm:px-3 sm:py-3">{body}</div>;
        })}
      </div>
    </section>
  );
}
