import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { StayBill } from "@/server/services/stay-bill";
import type { getSettings } from "@/server/settings";
import { StayBillDoc } from "@/components/staff/bills/stay-bill-doc";
import { ReceiptActions } from "./receipt-actions";
import { FullBill, GuestBillPay } from "./guest-bill-parts";
import type { ActionResult } from "@/server/errors";
import { getT } from "@/i18n/server";

/**
 * The guest's room bill page (from their stay link or the room's QR card): print or download it. Paying online is only
 * mobile money (nTZS, the card at the top) — the bill never lists the hotel's account numbers to pay into (owner,
 * 2026-10-05: "any online payment is nTZS, nothing more").
 */
export async function GuestBillPage({ bill, settings, back, pay }: {
  bill: StayBill; settings: Awaited<ReturnType<typeof getSettings>>; back: string;
  /** Pay online (nTZS) for what is owed — when offered. */
  pay?: { due: number; live: string | null; action: (input: { phone: string; clientKey: string }) => Promise<ActionResult<{ pay: string }>> } | null;
}) {
  const t = await getT();
  const m = bill.totals;
  const owed = m.balance > 0;
  const tz = (n: number) => `TZS ${Math.round(n).toLocaleString("en-US")}`;
  const rows: [string, string][] = [
    [t("Room"), tz(m.rooms)],
    ...(m.discount > 0 ? [[t("Discount"), `− ${tz(m.discount)}`] as [string, string]] : []),
    ...(m.charges > 0 ? [[t("Food & extras"), tz(m.charges)] as [string, string]] : []),
    ...(m.paid > 0 ? [[t("Paid"), `− ${tz(m.paid)}`] as [string, string]] : []),
  ];
  // Owner, 2026-12-18: a phone bill like the menu — the amount, a small Pay, icons to keep it; the printed bill only on demand.
  return (
    <main className="min-h-svh bg-[#f4f3f1] px-4 pb-10 pt-4 font-sans text-[#131925] print:bg-white print:p-0">
      <style>{`@media print { @page { margin: 6mm; } body { background: #fff !important; } }`}</style>
      <div className="mx-auto max-w-[520px] space-y-5 print:max-w-none">
        <div className="flex items-center gap-2 print:hidden">
          <Link href={back} aria-label={t("Your stay")} className="grid size-10 place-items-center rounded-full bg-white shadow-[0_6px_16px_-10px_rgba(11,18,36,0.5)] ring-1 ring-black/5"><ArrowLeft className="size-[18px]" /></Link>
          <div className="min-w-0 leading-tight">
            <p className="text-[15px] font-semibold">{t("Your bill")}</p>
            <p className="truncate text-[12px] text-black/50">{bill.reference}</p>
          </div>
        </div>
        <section className="rounded-[22px] bg-white p-5 shadow-[0_14px_36px_-26px_rgba(11,18,36,0.55)] print:hidden">
          <p className="text-[12.5px] text-black/55">{owed ? t("To pay") : t("Paid in full")}</p>
          <p className={owed ? "mt-1 text-[30px] font-semibold leading-none tabular-nums text-[#8a5a12]" : "mt-1 text-[30px] font-semibold leading-none tabular-nums"}>{tz(owed ? m.balance : m.total)}</p>
          <dl className="mt-4 space-y-2 border-t border-black/[0.07] pt-3.5 text-[13.5px]">
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3"><dt className="text-black/55">{k}</dt><dd className="tabular-nums">{v}</dd></div>
            ))}
          </dl>
          {owed && pay && <GuestBillPay due={pay.due} live={pay.live} action={pay.action} />}
          {owed && !pay && <p className="mt-4 rounded-xl bg-[#f4f3f1] px-3.5 py-2.5 text-[12.5px] text-black/60">{t("Pay at reception, any time before you leave.")}</p>}
        </section>
        <ReceiptActions icons fileName={`${settings.hotelName.replace(/\s+/g, "-")}-${bill.reference}-bill`} />
        <FullBill label={t("See the full bill")}>
          <StayBillDoc bill={bill} payTo={[]}
            hotel={{ name: settings.hotelName, address: settings.addressLine, phone: settings.phone, whatsapp: settings.whatsapp, email: settings.email, website: settings.website }} />
        </FullBill>
      </div>
    </main>
  );
}
