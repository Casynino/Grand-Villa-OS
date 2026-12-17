import Image from "next/image";
import { GuideBookTrigger } from "@/components/staff/guide-book-dialog";
import Link from "next/link";
import { CircleCheck, TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { englishT, type T } from "@/i18n/translate";
import { AttentionList, type AttentionRow } from "./attention-list";
import { Pie } from "./pie";

/**
 * Soft, light dashboard kit shared by every staff dashboard (admin, manager,
 * reception): pastel stat tiles with sparklines, rounded panels, status pills
 * and a month calendar. Pure server components — no client JS.
 *
 * Language: these render on the server AND inside client components, so they take the reader's translator as an
 * optional `t` prop (`await getT()` on the server, `useT()` in the browser) for the words they add themselves —
 * English without it. Labels passed in are shown as given (callers translate them).
 */

export type Tone = "gold" | "violet" | "emerald" | "sky" | "rose" | "amber" | "slate";
const TONES: Record<Tone, { chip: string; stroke: string; fill: string }> = {
  gold: { chip: "bg-[oklch(0.72_0.12_80)]/15 text-[oklch(0.55_0.11_75)] dark:text-[oklch(0.8_0.11_82)]", stroke: "oklch(0.72 0.12 80)", fill: "oklch(0.72 0.12 80 / 0.14)" },
  violet: { chip: "bg-violet-500/15 text-violet-600 dark:text-violet-400", stroke: "#8b5cf6", fill: "rgb(139 92 246 / 0.14)" },
  emerald: { chip: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400", stroke: "#10b981", fill: "rgb(16 185 129 / 0.14)" },
  sky: { chip: "bg-sky-500/15 text-sky-600 dark:text-sky-400", stroke: "#0ea5e9", fill: "rgb(14 165 233 / 0.14)" },
  rose: { chip: "bg-rose-500/15 text-rose-600 dark:text-rose-400", stroke: "#f43f5e", fill: "rgb(244 63 94 / 0.14)" },
  amber: { chip: "bg-amber-500/15 text-amber-600 dark:text-amber-400", stroke: "#f59e0b", fill: "rgb(245 158 11 / 0.14)" },
  slate: { chip: "bg-slate-500/15 text-slate-600 dark:text-slate-300", stroke: "#64748b", fill: "rgb(100 116 139 / 0.14)" },
};

export function Sparkline({ values, tone = "gold", className }: { values: number[]; tone?: Tone; className?: string }) {
  // Nothing moved: no line to draw.
  if (values.length < 2 || values.every((v) => v === values[0])) return null;
  const w = 120, h = 36, max = Math.max(...values), min = Math.min(...values), span = max - min || 1;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - 3 - ((v - min) / span) * (h - 6)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const t = TONES[tone];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={cn("h-9 w-full", className)} aria-hidden="true">
      <path d={`${line} L${w},${h} L0,${h} Z`} fill={t.fill} />
      <path d={line} fill="none" stroke={t.stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

export function Delta({ value, unit = "%", invert, label, t = englishT }: { value: number | null; unit?: string; invert?: boolean; label?: string; t?: T }) {
  if (value === null || !Number.isFinite(value) || Math.abs(value) < 0.05) return <span className="text-xs text-muted-foreground">{label ? t("Same as {label}", { label }) : t("No change")}</span>;
  const up = value > 0, good = invert ? !up : up;
  const I = up ? TrendingUp : TrendingDown;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className={cn("inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 font-semibold", good ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300" : "bg-rose-500/12 text-rose-700 dark:text-rose-300")}>
        <I className="size-3" />{Math.abs(value).toFixed(1)}{unit}
      </span>
      {label && <span>{t("vs {label}", { label })}</span>}
    </span>
  );
}

/** A small figure in its own calm card: a tinted icon and its name, the figure, then the change (and a sparkline where there is room). */
export function StatTile({ label, value, icon, tone = "gold", delta, sub, spark, href }: {
  label: string; value: React.ReactNode; icon: React.ReactNode; tone?: Tone; delta?: React.ReactNode; sub?: React.ReactNode; spark?: number[]; href?: string;
}) {
  const money = typeof value === "string" ? /^(-?)TZS\s(.+)$/.exec(value) : null;
  const body = (
    <div className="flex h-full min-w-0 flex-col rounded-2xl border border-border/70 bg-card p-3.5 transition-colors hover:border-border sm:p-4">
      <p className="flex min-w-0 items-center gap-2 text-xs text-muted-foreground">
        <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg [&_svg]:size-3.5", TONES[tone].chip)}>{icon}</span>
        <span className="line-clamp-2 leading-tight">{label}</span>
      </p>
      <p title={typeof value === "string" ? value : undefined} className="mt-2.5 break-words text-lg font-semibold tracking-tight tabular-nums text-foreground sm:text-xl">
        {money ? <><span className="mr-1 text-[0.55em] font-medium tracking-normal text-muted-foreground">TZS</span>{money[1]}{money[2]}</> : value}
      </p>
      {(delta || sub) && <div className="mt-1 min-w-0 text-[11px] text-muted-foreground">{delta}{sub && <div className="mt-0.5 line-clamp-2">{sub}</div>}</div>}
      {spark && <div className="mt-auto pt-2"><Sparkline values={spark} tone={tone} className="h-7" /></div>}
    </div>
  );
  return href ? <Link href={href} className="block h-full min-w-0 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">{body}</Link> : body;
}

/** Rounded white panel with a title row. */
export function Panel({ title, subtitle, action, children, className, bodyClassName, level = 2 }: {
  title: React.ReactNode; subtitle?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; bodyClassName?: string;
  /** The heading level: 3 for a panel that sits under a part's own heading (so a screen reader hears the parts, then what is in them). */
  level?: 2 | 3;
}) {
  const Heading = level === 3 ? "h3" : "h2";
  return (
    <section className={cn("min-w-0 rounded-2xl border border-border/70 bg-card p-4 sm:p-5", className)}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Heading className="text-base font-semibold text-foreground">{title}</Heading>
          {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className={bodyClassName}>{children}</div>
    </section>
  );
}

export function PanelLink({ href, children, t = englishT }: { href: string; children?: React.ReactNode; t?: T }) {
  return <Link href={href} className="shrink-0 rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-border hover:bg-muted">{children ?? t("View all")}</Link>;
}

const PILL: Record<string, string> = {
  CONFIRMED: "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30", RESERVED: "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30", CHECKED_IN: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
  CHECKED_OUT: "bg-muted text-muted-foreground ring-slate-200", PAID: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30", OWES: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
  LATE: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30", NEW: "bg-[oklch(0.96_0.05_85)] text-[oklch(0.45_0.1_75)] ring-[oklch(0.88_0.07_85)]",
};
export function Pill({ kind, children }: { kind: keyof typeof PILL | string; children: React.ReactNode }) {
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset", PILL[kind] ?? PILL.CHECKED_OUT)}>{children}</span>;
}

export function Initials({ name, className }: { name: string; className?: string }) {
  const palette = ["bg-violet-100 text-violet-700", "bg-sky-100 text-sky-700", "bg-emerald-100 text-emerald-700", "bg-amber-100 text-amber-800", "bg-rose-100 text-rose-700"];
  const i = [...name].reduce((s, c) => s + c.charCodeAt(0), 0) % palette.length;
  return <span className={cn("grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold", palette[i], className)} aria-hidden="true">{name.replace(/\(.*\)/, "").trim().split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase()}</span>;
}

/** Month calendar: arrivals (dot + count) per day, today highlighted. */
export function MonthCalendar({ month, today, arrivals, departures, href, t = englishT }: {
  month: string; today: string; arrivals: Record<string, number>; departures: Record<string, number>; href?: (date: string) => string; t?: T;
}) {
  const [y, m] = month.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7; // Monday first
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: daysIn }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`)];
  while (cells.length % 7) cells.push(null);
  const title = first.toLocaleDateString(t.intl, { month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-foreground">{title}</p>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-muted-foreground">
        {[t("Mo"), t("Tu"), t("We"), t("Th"), t("Fr"), t("Sa"), t("Su")].map((d, i) => <span key={i} className="pb-1">{d}</span>)}
        {cells.map((d, i) => {
          if (!d) return <span key={i} />;
          const a = arrivals[d] ?? 0, dep = departures[d] ?? 0, isToday = d === today, past = d < today;
          const inner = (
            <span className={cn("relative flex aspect-square flex-col items-center justify-center rounded-xl text-xs font-medium transition-colors",
              isToday ? "bg-[oklch(0.72_0.12_80)] text-white shadow-[0_8px_18px_-8px_oklch(0.72_0.12_80)]" : past ? "text-muted-foreground/50" : "text-foreground/80 hover:bg-muted")}>
              {Number(d.slice(8))}
              {(a > 0 || dep > 0) && (
                <span className="absolute bottom-1 flex gap-0.5">
                  {a > 0 && <span className={cn("size-1 rounded-full", isToday ? "bg-white" : "bg-emerald-500")} />}
                  {dep > 0 && <span className={cn("size-1 rounded-full", isToday ? "bg-white/70" : "bg-rose-400")} />}
                </span>
              )}
              <span className="sr-only">{t("{a} arrivals, {dep} departures", { a, dep })}</span>
            </span>
          );
          const tip = t("{a} arriving · {dep} leaving", { a, dep });
          return href && !past ? <Link key={d} href={href(d)} title={tip}>{inner}</Link> : <span key={d} title={tip}>{inner}</span>;
        })}
      </div>
      <div className="mt-3 flex gap-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-emerald-500" />{t("Arrivals")}</span>
        <span className="flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-rose-400" />{t("Departures")}</span>
      </div>
    </div>
  );
}

/**
 * Welcome banner: warm night gradient with a real hotel photo fading in on
 * the right, date/time chip, greeting, one line, live figure chips and actions.
 */
export function HeroBanner({ eyebrow, title, subtitle, chips, actions, extra, aside, image = "/images/hotel/entrance.webp" }: {
  eyebrow?: React.ReactNode; title: string; subtitle: React.ReactNode;
  /** Anything else that belongs in the banner (e.g. the reception shift). */
  extra?: React.ReactNode;
  /** Small panel on the right side of the banner (e.g. the reception shift). */
  aside?: React.ReactNode;
  chips?: { label: string; value: React.ReactNode; dot: string }[];
  actions?: { href: string; label: string; icon?: React.ReactNode; primary?: boolean }[];
  image?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#121a2e] text-white shadow-[0_24px_60px_-30px_rgba(40,25,5,0.75)]">
      {/* photo: right half on desktop, soft full background on phones */}
      <div aria-hidden className="absolute inset-y-0 right-0 -z-10 w-full sm:w-[55%]">
        <Image src={image} alt="" fill sizes="(min-width: 640px) 55vw, 100vw" className="object-cover object-center opacity-45 sm:opacity-90" priority />
        <div className="absolute inset-0 bg-linear-to-r from-[#121a2e] via-[#121a2e]/75 to-[#121a2e]/10 sm:via-[#121a2e]/55" />
        <div className="absolute inset-0 bg-linear-to-t from-[#121a2e]/80 via-transparent to-transparent" />
      </div>
      <div aria-hidden className="absolute -left-20 -top-28 -z-10 size-80 rounded-full bg-[radial-gradient(circle,oklch(0.78_0.13_80/0.35),transparent_65%)]" />
      <div aria-hidden className="absolute -bottom-36 left-1/4 -z-10 size-96 rounded-full bg-[radial-gradient(circle,oklch(0.62_0.16_300/0.28),transparent_65%)]" />

      <div className={cn("relative", aside && "flex flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-7 sm:py-6")}>
      <div className={cn("max-w-2xl", !aside && "px-5 py-6 sm:p-7 lg:p-8")}>
        {eyebrow && (
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[oklch(0.84_0.11_82)]">{eyebrow}</p>
        )}
        <h1 className="text-[1.6rem] font-semibold leading-tight tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-1.5 text-sm leading-relaxed text-white/75 sm:text-[15px]">{subtitle}</p>
        {chips && chips.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <span key={c.label} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.08] px-3 py-1.5 text-xs text-white/70 backdrop-blur">
                <span className={cn("size-2 rounded-full", c.dot)} /><strong className="text-sm font-semibold tabular-nums text-white">{c.value}</strong>{c.label}
              </span>
            ))}
          </div>
        )}
        {extra}
        {actions && actions.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2.5">
            {actions.map((a) => (
              <Link key={a.href} href={a.href} className={cn("inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-transform hover:-translate-y-0.5 [&_svg]:size-4",
                a.primary ? "bg-linear-to-r from-[#ffcf8a] to-[#eab669] text-[#141c2f] shadow-[0_10px_24px_-10px_#eab669]" : "border border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/15")}>
                {a.icon}{a.label}
              </Link>
            ))}
          </div>
        )}
      </div>
      {aside}
      </div>
    </section>
  );
}

/** The tones a quick action may name: they colour its ICON only (a thin glyph — on a phone and on a computer alike). */
export type QuickTone = "gold" | "emerald" | "sky" | "violet" | "rose" | "amber" | "teal";
/**
 * The computer's quick actions (owner, 2026-11-08, with his Target console as the example: "clean, not so much colour"): every action is the SAME
 * calm pill — a soft rounded pill on the page's own surface with a fine edge, plain words — and only its small icon carries a colour.
 * A count is the one other colour (red = something waits).
 */
const QA_PILL = "group inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-border/60 bg-card/50 px-4 text-sm font-medium text-foreground/85 transition-colors hover:border-border hover:bg-muted/60 hover:text-foreground [&_svg]:size-4";
const QA_ICON: Record<QuickTone, string> = {
  gold: "[&_svg]:text-[oklch(0.82_0.11_82)]", emerald: "[&_svg]:text-emerald-400", sky: "[&_svg]:text-sky-400", violet: "[&_svg]:text-violet-400",
  rose: "[&_svg]:text-rose-400", amber: "[&_svg]:text-amber-400", teal: "[&_svg]:text-teal-400",
};
/**
 * Quick actions as one slim row of pills: the main job (the gold one — New
 * booking) first, then every other everyday job with a small tinted icon and a
 * live count where it helps. Scrolls sideways on a phone instead of stacking.
 */
export function QuickActions({ items, t = englishT }: { items: { href: string; label: string; /** One word for the phone tile (the pill keeps the full label). */ short?: string; hint?: string; icon: React.ReactNode; tone: QuickTone; badge?: number; guide?: boolean; /** false = not in the phone's one row (the pill stays on a computer). */ phone?: boolean }[]; t?: T }) {
  const primary = items.find((a) => a.tone === "gold");
  const rest = items.filter((a) => a !== primary);
  return (
    // A computer only: on a phone or a tablet the bottom bar and the burger already hold these pages (Nino, 2026-12-17).
    <nav aria-label={t("Quick actions")} className="hidden flex-wrap items-center gap-2 py-1 lg:flex">
      {[...(primary ? [primary] : []), ...rest].map((a) => {
        const look = cn(QA_PILL, QA_ICON[a.tone]);
        const count = a.badge ? <span className="-mr-1.5 min-w-5 rounded-full bg-rose-500 px-1.5 text-center text-[11px] font-bold leading-5 tabular-nums text-white">{a.badge}</span> : null;
        // The guide book: a button that opens its pop-up, in the same look as the other pills.
        return a.guide ? (
          <GuideBookTrigger key={a.label} className={look}>{a.icon}{a.label}</GuideBookTrigger>
        ) : (
          <Link key={a.label} href={a.href} title={a.hint} className={look}>{a.icon}{a.label}{count}</Link>
        );
      })}
    </nav>
  );
}

/** Small uppercase section label with an optional "All →" link. */
export function SectionLabel({ title, href, linkLabel, count, quiet, t = englishT }: { title: string; href?: string; linkLabel?: string; count?: number; /** On a phone the block speaks for itself: no heading to see. */ quiet?: boolean; t?: T }) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", quiet && "max-lg:sr-only")}>
      <h2 className="flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}
        {count !== undefined && <span className={cn("rounded-full px-2 py-0.5 text-[11px] tracking-normal", count > 0 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700")}>{count}</span>}
      </h2>
      {href && <Link href={href} className="-my-2.5 shrink-0 py-2.5 text-xs font-semibold text-[oklch(0.55_0.11_75)] hover:underline dark:text-gold">{linkLabel ?? t("View all")} →</Link>}
    </div>
  );
}

export type AttentionItem = AttentionRow;
/** Things that need someone: one card with area chips and slim rows (three in view, the rest scroll). */
export function AttentionCards({ items, emptyTitle, emptyDetail, t = englishT }: { items: AttentionItem[]; emptyTitle?: string; emptyDetail?: string; t?: T }) {
  if (items.length === 0) {
    return (
      <div className="flex items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-4 py-3 lg:rounded-xl lg:px-3.5">
        <CircleCheck className="size-4 shrink-0 text-emerald-500" aria-hidden />
        <span className="min-w-0 text-[13px] leading-snug"><span className="font-semibold text-foreground">{emptyTitle ?? t("All good — nothing needs you")}</span> <span className="text-[11px] text-muted-foreground">{emptyDetail ?? t("No unpaid departures, no waiting requests, nothing blocked.")}</span></span>
      </div>
    );
  }
  return <AttentionList items={items} />;
}

/**
 * Rooms (or tables, or money) at a glance: the pie, its names and figures beside it, then a row of small figures.
 * One calm card, the same on every desk (Nino, 2026-12-17: like the ZELab console, with a good pie).
 */
export function RoomsGlance({ total, parts, footer, stats, href, title, unit, center, format, t = englishT }: {
  total: number; parts: { label: string; value: number; color: string }[]; footer?: React.ReactNode; href?: string;
  /** The small figures under the pie (arriving, leaving, …). */
  stats?: { label: string; value: React.ReactNode; alert?: boolean }[];
  /** How a part's figure is written (money, for the accounts); the plain number when none. */
  format?: (n: number) => string;
  /** The heading and the word under the number (the tables use it too). */
  title?: string; unit?: string;
  /** What the middle of the pie says (e.g. "35%" / "full") — instead of the total everyone knows. `sub` stands by the heading. */
  center?: { value: string; label: string; sub?: string };
  t?: T;
}) {
  const say = (n: number) => (format ? format(n) : String(n));
  const body = (
    <div className="flex h-full flex-col gap-4 rounded-2xl border border-border/70 bg-card p-4 transition-colors hover:border-border sm:p-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="truncate text-sm font-medium">{title ?? t("Rooms tonight")}</p>
        {center?.sub && <p className="shrink-0 text-xs tabular-nums text-muted-foreground">{center.sub}</p>}
      </div>
      {/* With money (`format`) the pie sits above and the list below, so every name and every amount is written in full. */}
      <div className="@container my-auto"><div className={cn("flex flex-col gap-4", !format && "@lg:flex-row @lg:items-center @lg:gap-8")}>
      <div className={cn("flex items-center", format ? "flex-col gap-4" : "gap-5 @lg:flex-1")}>
        <Pie slices={parts} total={total} value={center?.value ?? String(total)} label={center?.label ?? unit ?? t("rooms")} describe={(p) => `${p.label}: ${say(p.value)}`} className={format ? "size-40" : "lg:size-32"} />
        <ul className={cn("min-w-0 space-y-1.5 text-[13px]", format ? "w-full" : "flex-1 lg:space-y-2.5")}>
          {parts.map((p) => (
            <li key={p.label} className="flex items-center gap-2">
              <span className="size-2 shrink-0 rounded-full" style={{ background: p.color }} />
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{p.label}</span>
              <span className={cn("tabular-nums", p.value === 0 ? "text-muted-foreground" : "font-semibold")}>{say(p.value)}</span>
            </li>
          ))}
        </ul>
      </div>
      {stats && (
        <dl className="grid auto-cols-fr grid-flow-col border-t border-border/60 pt-3 text-center @lg:flex-1 @lg:border-l @lg:border-t-0 @lg:py-4 @lg:pl-6">
          {stats.map((s) => (
            <div key={s.label} className="flex min-w-0 flex-col-reverse px-0.5">
              <dt className="truncate text-[11px] text-muted-foreground">{s.label}</dt>
              <dd className={cn("truncate text-base font-semibold leading-snug tabular-nums", s.alert && "text-rose-500 dark:text-rose-400")}>{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      </div></div>
      {footer && <div className="border-t border-border/60 pt-3 text-xs text-muted-foreground">{footer}</div>}
    </div>
  );
  return href ? <Link href={href} className="block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">{body}</Link> : body;
}

/** Two bars per day (e.g. arrivals vs departures) — plain SVG, no client JS. */
export function PairBars({ data, a, b }: { data: { label: string; a: number; b: number; today?: boolean }[]; a: { name: string; color: string }; b: { name: string; color: string } }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.a, d.b]));
  const totalA = data.reduce((s, d) => s + d.a, 0), totalB = data.reduce((s, d) => s + d.b, 0);
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: a.color }} />{a.name} <strong className="text-foreground tabular-nums">{totalA}</strong></span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: b.color }} />{b.name} <strong className="text-foreground tabular-nums">{totalB}</strong></span>
      </div>
      <div className="flex h-40 items-end gap-1.5" role="img" aria-label={data.map((d) => `${d.label}: ${d.a} ${a.name.toLowerCase()}, ${d.b} ${b.name.toLowerCase()}`).join("; ")}>
        {data.map((d) => (
          <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col justify-end" title={`${d.label}: ${d.a} ${a.name.toLowerCase()} · ${d.b} ${b.name.toLowerCase()}`}>
            <div className="flex h-full items-end justify-center gap-0.5">
              <span className="w-1/2 max-w-3 rounded-t-sm" style={{ height: `${Math.max(3, (d.a / max) * 100)}%`, background: a.color, opacity: d.a ? 1 : 0.25 }} />
              <span className="w-1/2 max-w-3 rounded-t-sm" style={{ height: `${Math.max(3, (d.b / max) * 100)}%`, background: b.color, opacity: d.b ? 1 : 0.25 }} />
            </div>
            <span className={cn("mt-1.5 truncate text-center text-[10px] tabular-nums", d.today ? "font-bold text-foreground" : "text-muted-foreground")}>{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Horizontal bars, one per row (e.g. how full each coming night is). */
export function BarList({ rows }: { rows: { label: string; value: number; max: number; note?: string; highlight?: boolean }[] }) {
  return (
    <ul className="space-y-2.5">
      {rows.map((r) => {
        const pct = r.max ? Math.round((r.value / r.max) * 100) : 0;
        return (
          <li key={r.label} className="text-sm">
            <div className="mb-1 flex justify-between gap-2">
              <span className={cn(r.highlight ? "font-semibold text-foreground" : "text-muted-foreground")}>{r.label}</span>
              <span className="tabular-nums text-muted-foreground"><strong className="text-foreground">{r.value}</strong>/{r.max} · {pct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div className={cn("h-full rounded-full", pct >= 80 ? "bg-emerald-500" : pct >= 40 ? "bg-sky-500" : "bg-amber-500")} style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
