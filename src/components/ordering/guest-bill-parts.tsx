"use client";

import { useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { BillPayOnline } from "./bill-pay-online";
import type { ActionResult } from "@/server/errors";
import { useT } from "@/i18n/client";
import { cn } from "@/lib/utils";

/** Pay on the guest's bill: one small button; the mobile-money form opens only when tapped (owner, 2026-12-18). */
export function GuestBillPay({ due, live, action }: {
  due: number; live: string | null; action: (input: { phone: string; clientKey: string }) => Promise<ActionResult<{ pay: string }>>;
}) {
  const t = useT();
  const [open, setOpen] = useState(!!live);
  if (open) return <div className="mt-4 border-t border-black/[0.07] pt-4"><BillPayOnline due={due} live={live} action={action} bare /></div>;
  return (
    <button type="button" onClick={() => setOpen(true)}
      className="mt-4 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-full bg-[#131925] text-[14px] font-semibold text-white transition hover:bg-black">
      {t("Pay with mobile money")}<ArrowRight className="size-4 text-[#e9b46a]" />
    </button>
  );
}

/**
 * The printed bill, folded away on the phone (it is still on the page, so PDF / Image / Share / Print take it whole).
 */
export function FullBill({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open}
        className="mx-auto flex items-center gap-1 text-[13px] font-medium text-black/60 hover:text-black print:hidden">
        {label}<ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      <div className={cn("print:!h-auto print:!overflow-visible", open ? "mt-3" : "h-0 overflow-hidden")}>{children}</div>
    </div>
  );
}
