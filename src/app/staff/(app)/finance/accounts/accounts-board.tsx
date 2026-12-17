import Link from "next/link";
import { ChevronRight, Paperclip } from "lucide-react";
import { can, requirePagePermission } from "@/server/auth";
import { db } from "@/server/db";
import { businessToday } from "@/server/settings";
import { accountBalances, MOVEMENT_LABELS } from "@/server/services/finance";
import { accountSummaries, KIND_LABEL } from "@/server/services/payment-accounts";
import { formatTZS } from "@/lib/format";
import { getT } from "@/i18n/server";
import { accountLook, ago, spacedNumber } from "@/lib/account-look";
import { Panel } from "@/components/dashboard/kit";
import { FinanceTabs, PeriodPicker, periodLabel, readPeriod } from "@/components/staff/finance/finance-nav";
import { cn } from "@/lib/utils";
import { MovementButton, PaymentAccountButton, ReverseButton, SettleCountButtons } from "./account-dialogs";

const ROW = "grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 px-4 sm:px-5 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_1.25rem]";
const n = (v: number) => v.toLocaleString("en-US");

/**
 * Payment accounts: where the hotel's money is received and paid from (Cash, Lipa, nTZS). One line each: it shows what the hotel's books say the account
 * holds — worked out from recorded payments, sales, expenses and movements, never
 * typed in — and what moved through it in the chosen period. Open a line to see
 * and fix its transactions.
 */
export async function AccountsBoard({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const user = await requirePagePermission("ledger.view", "finance.view");
  const t = await getT();
  const canManage = can(user, "finance.manage");
  const canAdmin = can(user, "settings.manage");
  const limited = !can(user, "finance.view");
  const today = await businessToday();
  const p = readPeriod(sp, today, "month");
  const [accounts, books, movements, counts] = await Promise.all([
    accountSummaries(p.from, p.to),
    accountBalances(today, true),
    db.ledgerEntry.findMany({ orderBy: { occurredAt: "desc" }, take: 30, include: { account: true, toAccount: true, createdBy: { select: { fullName: true } }, reversedBy: { select: { fullName: true } } } }),
    db.cashCount.findMany({ orderBy: [{ status: "asc" }, { countedAt: "desc" }], take: 20, include: { account: true, countedBy: { select: { fullName: true } }, reviewedBy: { select: { fullName: true } } } }),
  ]);
  const held = new Map(books.map((b) => [b.id, b.balance]));
  const shown = [...accounts.filter((a) => a.isActive), ...accounts.filter((a) => !a.isActive && (held.get(a.id) || a.count > 0))];
  const total = shown.reduce((s, a) => s + (held.get(a.id) ?? 0), 0);
  const keep: Record<string, string> = p.key === "custom" ? { from: p.from, to: p.to } : { period: p.key };
  const q = new URLSearchParams(keep).toString();

  return (
    <div className="w-full space-y-5">
      <FinanceTabs active="/staff/finance/accounts" limited={limited}
        actions={(canAdmin || canManage) ? <div className="flex gap-2">{canManage && <MovementButton accounts={books.filter((a) => shown.some((x) => x.id === a.id && x.isActive)).map((a) => ({ id: a.id, name: a.name, balance: a.balance }))} />}{canAdmin && <PaymentAccountButton />}</div> : undefined} />

      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <p className="text-sm text-muted-foreground">{t("In all accounts, by the hotel's own records")}</p>
          <p className="mt-0.5 text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl">{formatTZS(total)}</p>
        </div>
        <PeriodPicker current={p.key} from={p.from} to={p.to} />
      </div>

      {/* One line for each account: what moved in the period, and what the books say it holds. */}
      <section className="overflow-hidden rounded-2xl border border-border/70 bg-card">
        <div className={cn(ROW, "hidden border-b border-border/60 py-2.5 text-xs text-muted-foreground md:grid")}>
          <span>{t("Account")}</span><span className="text-right">{t("Money in")}</span><span className="text-right">{t("Money out")}</span><span className="text-right">{t("Movements")}</span><span className="text-right">{t("In the books")}</span><span />
        </div>
        <ul className="divide-y divide-border/60">
          {shown.map((a) => {
            const look = accountLook(a.kind);
            const bal = held.get(a.id) ?? 0;
            return (
              <li key={a.id}>
                <Link href={`/staff/finance/accounts/${a.id}?${q}`} className={cn(ROW, "grid py-3.5 transition-colors hover:bg-muted/40", !a.isActive && "opacity-60")}>
                  <span className="flex min-w-0 items-center gap-3">
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl", look.tile)}><look.icon className="size-4" /></span>
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate text-[15px] font-medium">{t(a.name)}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{[a.accountNumber ? spacedNumber(a.accountNumber) : t(KIND_LABEL[a.kind]), a.isActive ? null : t("inactive")].filter(Boolean).join(" · ")}</span>
                    </span>
                  </span>
                  <span className={cn("hidden text-right text-sm tabular-nums md:block", a.moneyIn > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground")}>{n(a.moneyIn)}</span>
                  <span className={cn("hidden text-right text-sm tabular-nums md:block", a.moneyOut === 0 && "text-muted-foreground")}>{n(a.moneyOut)}</span>
                  <span className="hidden text-right text-sm tabular-nums text-muted-foreground md:block">{a.count > 0 ? `${a.count} · ${ago(a.lastAt, new Date(), t)}` : "0"}</span>
                  <span className={cn("text-right text-base font-semibold tabular-nums", bal < 0 && "text-rose-600 dark:text-rose-400")}>{formatTZS(bal)}</span>
                  <ChevronRight className="hidden size-4 justify-self-end text-muted-foreground md:block" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="border-t border-border/60 px-4 py-2.5 text-xs text-muted-foreground sm:px-5">{t("In, out and movements: {period}", { period: periodLabel(p, t) })}</p>
      </section>

      {counts.length === 0 && movements.length === 0 && <p className="text-sm text-muted-foreground">{t("No cash counts and no transfers yet. Open an account to count it.")}</p>}
      <div className={cn("grid items-start gap-5", counts.length > 0 && movements.length > 0 && "xl:grid-cols-2")}>
        {counts.length > 0 && <Panel title={t("Cash counts")} subtitle={t("Counted vs expected. Differences must be explained and accepted by Admin.")}>
          {(
            <ul className="space-y-2">
              {counts.map((c) => (
                <li key={c.id} className={cn("rounded-2xl border p-3", c.status === "OPEN" ? "border-rose-500/40 bg-rose-500/[0.05]" : "border-border/70")}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{t(c.account.name)} · <span className={cn(c.difference === 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400")}>{c.difference === 0 ? t("matched") : c.difference > 0 ? t("over {amount}", { amount: formatTZS(Math.abs(c.difference)) }) : t("short {amount}", { amount: formatTZS(Math.abs(c.difference)) })}</span></p>
                      <p className="text-[11px] text-muted-foreground">{t("Expected {expected} · counted {counted}", { expected: formatTZS(c.expected), counted: formatTZS(c.counted) })} · {c.countedBy.fullName}, {t.dateTime(c.countedAt)}</p>
                      {c.note && <p className="mt-1 text-xs">“{c.note}”</p>}
                      {c.status === "ACCEPTED" && c.difference !== 0 && <p className="mt-1 text-[11px] text-muted-foreground">{t("Accepted by {name}", { name: c.reviewedBy?.fullName ?? "—" })}</p>}
                    </div>
                    {c.status === "OPEN" && canManage && <SettleCountButtons id={c.id} />}
                    {c.status === "OPEN" && !canManage && <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[11px] font-semibold text-rose-700 dark:text-rose-300">{t("Waiting for Admin")}</span>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>}

        {movements.length > 0 && <Panel title={t("Money movements")} subtitle={t("Transfers, owner money, other income and corrections")}>
          {(
            <ul className="divide-y divide-border/60">
              {movements.map((m) => {
                const off = m.status === "REVERSED";
                return (
                  <li key={m.id} className={cn("flex flex-wrap items-center justify-between gap-2 py-2.5", off && "opacity-60")}>
                    <div className="min-w-0">
                      <p className={cn("text-sm font-medium", off && "line-through")}>{m.description}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {m.number} · {t(MOVEMENT_LABELS[m.kind])} · {t(m.account.name)}{m.toAccount ? ` → ${t(m.toAccount.name)}` : ""} · {m.createdBy.fullName}, {t.date(m.businessDate.toISOString().slice(0, 10))}
                        {off && ` · ${t("reversed by {name}: {reason}", { name: m.reversedBy?.fullName ?? "—", reason: m.reversalReason ?? "" })}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      {m.attachmentFileId && <a href={`/api/files/${m.attachmentFileId}`} target="_blank" rel="noreferrer" className="grid size-8 place-items-center rounded-lg hover:bg-muted" title={t("Document")}><Paperclip className="size-3.5" /></a>}
                      <span className="text-sm font-semibold tabular-nums">{formatTZS(m.amount)}</span>
                      {!off && canManage && <ReverseButton id={m.id} label={m.number} />}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>}
      </div>
    </div>
  );
}
