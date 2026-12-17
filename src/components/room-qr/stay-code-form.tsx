"use client";

import { useState, useTransition } from "react";
import { ArrowRight, KeyRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { openStayAction } from "@/app/r/[token]/actions";
import { useT } from "@/i18n/client";

/** The guest's 4-digit stay code — on the dark card of the room page and the Spin to Win page. */
export function StayCodeForm({ token, card = "room", hint }: { token: string; card?: "room" | "spin"; hint?: string }) {
  return <FullForm token={token} card={card} hint={hint} />;
}

/**
 * ROOM QR, SOMEONE STAYING (owner, 2026-12-17: "the banner must be clean", "like the table"): a white card under the
 * greeting — "Staying in Room 102?" and a small pill for the 4-digit code. The help line shows only when a code is wrong.
 */
export function RoomLockBar({ token, place }: { token: string; place: string }) {
  const t = useT();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const send = () => start(async () => {
    const r = await openStayAction({ token, code, card: "room" });
    if (r.ok) { setError(null); router.refresh(); return; }
    setError(r.error); setCode("");
  });
  return (
    <section className="mt-3 rounded-[18px] bg-(--vr-card) px-3.5 py-3 shadow-[0_10px_30px_-22px_rgba(11,18,36,0.5)]">
      <form className="flex items-center gap-3" onSubmit={(e) => { e.preventDefault(); if (code.length === 4) send(); }}>
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-(--vr-dark) text-(--vr-gold)"><KeyRound className="size-4" /></span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-[14px] font-semibold">{t("Staying here?")}</p>
          <p className="text-[12px] leading-snug text-(--vr-muted)">{t("{place} · your stay code", { place })}</p>
        </div>
        <div className="flex h-10 w-[7.25rem] shrink-0 items-center rounded-full bg-(--vr-bg) pl-3.5 pr-1">
          <input aria-label={t("Your 4-digit stay code")} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{4}" maxLength={4} value={code} required placeholder="••••"
            aria-invalid={!!error} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 4)); setError(null); }}
            className="min-w-0 flex-1 bg-transparent font-mono text-[16px] font-semibold tracking-[0.3em] text-(--vr-ink) outline-none placeholder:text-(--vr-muted)/60" />
          <button type="submit" disabled={pending || code.length < 4} aria-label={t("Open")} className="grid size-8 shrink-0 place-items-center rounded-full bg-(--vr-gold) text-(--vr-ink) disabled:opacity-50">
            <ArrowRight className={pending ? "size-4 animate-pulse" : "size-4"} />
          </button>
        </div>
      </form>
      {error && <p role="alert" className="mt-2 text-[12px] font-medium text-red-600">{error}</p>}
      {!error && code.length > 0 && <p className="mt-2 text-[12px] text-(--vr-muted)">{t("It is in your welcome message and on your welcome card. Reception can tell you too.")}</p>}
    </section>
  );
}

function FullForm({ token, card, hint }: { token: string; card: "room" | "spin"; hint?: string }) {
  const t = useT();
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const send = () => start(async () => {
    const r = await openStayAction({ token, code, card });
    if (r.ok) { setError(null); router.refresh(); return; }
    setError(r.error); setCode("");
  });
  return (
    <form className="relative text-left" onSubmit={(e) => { e.preventDefault(); if (code.length === 4) send(); }}>
      <label htmlFor="stay-code" className="block text-[13px] font-semibold text-white">{t("Your 4-digit stay code")}</label>
      <div className="mt-2 flex gap-2">
        <input id="stay-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{4}" maxLength={4} value={code} required
          aria-describedby="stay-code-note" aria-invalid={!!error}
          onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 4)); setError(null); }}
          className="h-12 w-[7.5rem] min-w-0 rounded-xl border border-white/30 bg-white px-3 text-center font-mono text-[20px] font-semibold tracking-[0.3em] text-[#141c2f] outline-none focus-visible:ring-2 focus-visible:ring-(--vr-gold)" />
        <button type="submit" disabled={pending || code.length < 4} className="h-12 rounded-xl bg-(--vr-gold) px-5 text-[14px] font-semibold text-(--vr-ink) disabled:opacity-60">{pending ? t("Checking…") : t("Open")}</button>
      </div>
      <p id="stay-code-note" role={error ? "alert" : undefined} className={error ? "mt-2 text-[12.5px] font-medium text-[#ffb9ab]" : "mt-2 text-[12.5px] leading-snug text-white/75"}>
        {error ?? hint ?? t("It is in your welcome message and on your welcome card. Reception can tell you too.")}
      </p>
    </form>
  );
}
