import Link from "next/link";
import { Armchair, Boxes, BrushCleaning, ConciergeBell, HandCoins, UsersRound, UtensilsCrossed, Wrench, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatTZS } from "@/lib/format";
import type { CommandCenterData } from "@/server/services/command-center";
import { getT } from "@/i18n/server";
import { msg } from "@/i18n/msg";
import type { T } from "@/i18n/translate";
import { LiveRefresh } from "./command-center-list";

const ago = (m: number, t: T) => (m < 60 ? t("{n} min", { n: m }) : m < 1440 ? (m % 60 ? t("{h} h {m}m", { h: Math.floor(m / 60), m: m % 60 }) : t("{h} h", { h: Math.floor(m / 60) })) : t("{n} d", { n: Math.floor(m / 1440) }));
/** Restaurant stages (shown with t.ctx("kitchen", …): "Ready" here is an order ready to serve). */
const STAGE: Record<string, string> = { PENDING: msg("New"), PREPARING: msg("Cooking"), READY: msg("Ready"), OUT_FOR_DELIVERY: msg("Serving") };

/**
 * Management's live view: one line for each department — its name, and in a word or a number how it is. A quiet department stays quiet;
 * the details (and amber) appear only when something is going on there. Refreshes every minute.
 */
export async function LiveBoard({ data, time }: { data: CommandCenterData; time: string }) {
  const t = await getT();
  const { decisions, board } = data;
  const fd = board.frontDesk, hk = board.housekeeping, pay = board.payments, tb = board.tables, st = board.stores;
  const toClean = hk.dirty + hk.cleaning;
  const orders = board.restaurant.reduce((sum, s) => sum + s.count, 0);
  const broken = board.maintenance.rooms + board.maintenance.assets;
  const short = st.out + st.low;
  const longest = Math.max(0, ...board.restaurant.map((s) => (s.count > 0 ? s.oldest : 0)));
  const onDesk = !fd.onDesk ? t("Nobody on shift") : fd.onDeskShiftId
    ? <Link href={`/staff/shifts/${fd.onDeskShiftId}`} className="relative z-10 underline-offset-2 hover:underline">{fd.onDesk}</Link> : fd.onDesk;
  const rows: { key: string; label: string; icon: LucideIcon; href: string; state: React.ReactNode; busy: boolean; detail?: React.ReactNode; warn?: boolean }[] = [
    { key: "fd", label: t("Front desk"), icon: ConciergeBell, href: "/staff/reservations", busy: true, warn: fd.overdue > 0 || !fd.onDesk,
      state: fd.overdue ? t("{n} overdue", { n: fd.overdue }) : onDesk, detail: fd.overdue ? onDesk : null },
    { key: "hk", label: t("Housekeeping"), icon: BrushCleaning, href: "/staff/rooms", busy: toClean > 0, warn: hk.longestDirty >= 45 || hk.longestCleaning >= 40,
      state: toClean ? t("{n} to clean", { n: toClean }) : t("All clean"),
      detail: toClean ? [hk.cleaning > 0 && t("{n} cleaning", { n: hk.cleaning }), hk.dirty > 0 && t("{n} waiting", { n: hk.dirty }), ago(Math.max(hk.longestDirty, hk.longestCleaning), t)].filter(Boolean).join(" · ") : null },
    { key: "rs", label: t("Restaurant"), icon: UtensilsCrossed, href: "/staff/restaurant", busy: orders > 0, warn: decisions.some((d) => d.area === "Restaurant"),
      state: orders ? t.plural(orders, "{n} order", "{n} orders") : t("No orders"),
      detail: orders ? [...board.restaurant.filter((s) => s.count > 0 && STAGE[s.status]).map((s) => `${s.count} ${t.ctx("kitchen", STAGE[s.status]).toLowerCase()}`), ago(longest, t)].join(" · ") : null },
    { key: "tb", label: t("Tables"), icon: Armchair, href: "/staff/restaurant/tables", busy: tb.seated > 0, warn: decisions.some((d) => d.area === "Tables"),
      state: t("{n} of {total} seated", { n: tb.seated, total: tb.total }), detail: tb.bill ? t("{n} asking to pay", { n: tb.bill }) : null },
    { key: "py", label: t("Payments"), icon: HandCoins, href: "/staff/restaurant", busy: pay.toConfirm > 0, warn: pay.oldest >= 60,
      state: pay.toConfirm ? t("{n} to confirm", { n: pay.toConfirm }) : t("Nothing waiting"), detail: pay.toConfirm ? `${formatTZS(pay.toConfirmAmount)} · ${ago(pay.oldest, t)}` : null },
    { key: "mt", label: t("Maintenance"), icon: Wrench, href: "/staff/rooms", busy: broken > 0,
      state: broken ? t("{n} to fix", { n: broken }) : t("All working"),
      detail: broken ? `${t.plural(board.maintenance.rooms, "{n} room", "{n} rooms")} · ${t.plural(board.maintenance.assets, "{n} asset", "{n} assets")}` : null },
    { key: "st", label: t("Stores"), icon: Boxes, href: "/staff/inventory", busy: short > 0 || st.waste > 0, warn: st.out > 0,
      state: short ? t("{out} out · {low} low", { out: st.out, low: st.low }) : t("All in stock"), detail: st.waste ? t("{n} waste to approve", { n: st.waste }) : null },
  ];

  return (
    <div>
      <LiveRefresh />
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("Hotel right now")}</h2>
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground"><span className="size-1.5 animate-pulse rounded-full bg-emerald-500" />{t("Live · {time}", { time })}</p>
      </div>
      <ul className="rounded-2xl border border-border/70 bg-card px-4 sm:px-5 lg:grid lg:auto-cols-fr lg:grid-flow-col lg:grid-rows-4 lg:gap-x-12">
        {rows.map((r) => (
          // The whole line opens its page (a stretched link), so a link inside it — the front desk's shift — stays its own.
          <li key={r.key} className="relative flex min-h-13 items-center gap-3 border-b border-border/50 py-2.5 last:border-0 lg:nth-4:border-0">
            <r.icon className={cn("size-4 shrink-0", r.warn ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground")} aria-hidden="true" />
            <Link href={r.href} className="shrink-0 text-sm after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ring">{r.label}</Link>
            <div className="ml-auto min-w-0 text-right">
              <p className={cn("text-sm tabular-nums", r.warn ? "font-medium text-amber-600 dark:text-amber-400" : r.busy ? "font-medium text-foreground" : "text-muted-foreground")}>{r.state}</p>
              {r.detail && <p className="mt-0.5 text-xs leading-snug tabular-nums text-muted-foreground">{r.detail}</p>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Staff supervision: what each person has done today, by department ("Checked in 4 guests",
 * "Prepared 14 orders") — activity, never a score. Tap a person to see every action they took.
 */
export async function StaffToday({ data, today }: { data: CommandCenterData; today: string }) {
  const t = await getT();
  const { activity } = data;
  const time = (iso: string) => t.time(iso);
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">{t("Staff today")}</h2>
        <Link href="/staff/activity" className="text-xs font-semibold text-[oklch(0.55_0.11_75)] hover:underline dark:text-gold">{t("All activity →")}</Link>
      </div>
      {activity.length === 0 ? <p className="rounded-2xl border border-border/70 bg-card px-4 py-5 text-sm text-muted-foreground">{t("Nobody has recorded any work yet today.")}</p> : (
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border/70 bg-border/60 sm:grid-cols-2 xl:grid-cols-4">
          {activity.map((g) => (
            <div key={g.department} className="min-w-0 bg-card px-4 py-3">
              <p className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground"><UsersRound className="size-3.5" />{t(g.department)}</p>
              <ul className="space-y-1">
                {g.people.map((p) => (
                  <li key={p.id} className="min-w-0">
                    <Link href={`/staff/activity?user=${p.id}&from=${today}&to=${today}`} className="group -mx-2 block rounded-xl px-2 py-1.5 transition-colors hover:bg-muted/50">
                      <p className="flex items-baseline justify-between gap-2 text-sm"><span className="truncate font-semibold">{p.name}</span>{p.last && <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">{t("last {time}", { time: time(p.last) })}</span>}</p>
                      <ul className="mt-0.5 space-y-0.5 text-[12px] leading-snug text-muted-foreground">
                        {p.things.slice(0, 5).map((thing) => <li key={thing}>{t(thing)}</li>)}
                        {p.money > 0 && <li>{t("Received {amount} for orders", { amount: formatTZS(p.money) })}</li>}
                      </ul>
                      <span className="mt-1 inline-block text-[11px] font-semibold text-[oklch(0.55_0.11_75)] opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-100 dark:text-[oklch(0.8_0.1_82)]">{t("See everything {name} did →", { name: p.name.split(" ")[0] })}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
