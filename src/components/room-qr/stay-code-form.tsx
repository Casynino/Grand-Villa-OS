"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { openStayAction } from "@/app/r/[token]/actions";
import { useT } from "@/i18n/client";

/** The guest's 4-digit stay code — on the dark card of the room page and the Spin to Win page. */
export function StayCodeForm({ token, card = "room", hint }: { token: string; card?: "room" | "spin"; hint?: string }) {
  return <FullForm token={token} card={card} hint={hint} />;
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
