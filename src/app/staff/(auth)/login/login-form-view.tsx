"use client";

import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { useT } from "@/i18n/client";
import type { LoginState } from "./actions";

/**
 * The drawn form, apart from the server action behind it (so it can be shown and tested without the database).
 * One plain door for everybody: an email, a password with a show / hide button, and Sign in. Nothing here says what kind of
 * account the person has — the server finds that out from the account itself.
 */
const field =
  "h-10 w-full border-b border-white/25 bg-transparent px-0 text-[16px] text-white placeholder:text-white/30 outline-none transition-colors focus:border-[#ffbe6b] [color-scheme:dark]";

export function LoginFormView({ state, pending, action }: {
  state: LoginState;
  pending: boolean;
  action: (formData: FormData) => void;
}) {
  const [show, setShow] = useState(false);
  const t = useT();
  return (
    <form action={action} className="space-y-3">
      <div className="space-y-0.5">
        <label htmlFor="email" className="text-[13px] text-white/55">{t("Email")}</label>
        <input key={state?.email ?? ""} id="email" name="email" type="email" autoComplete="username" required
          defaultValue={state?.email} placeholder={t("name@example.com")} className={field} />
      </div>
      <div className="space-y-0.5">
        <label htmlFor="password" className="text-[13px] text-white/55">{t("Password")}</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${field} pr-11`} />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? t("Hide password") : t("Show password")}
            className="absolute -right-2 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-white/55 hover:text-white focus-visible:outline-2 focus-visible:outline-[#ffbe6b]">
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>
      {state?.error && (
        <p role="alert" className="rounded-2xl border border-red-400/30 bg-red-500/15 px-3.5 py-2.5 text-sm text-red-100">{state.error}</p>
      )}
      <button type="submit" disabled={pending}
        className="mx-auto flex min-h-11 items-center gap-2 rounded-sm text-[15px] font-semibold text-white underline decoration-[#ffbe6b] decoration-2 underline-offset-[9px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffbe6b] disabled:opacity-60">
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        {pending ? t("Signing in…") : t("Sign in")}
        {pending ? null : <ArrowRight className="size-4 text-[#ffbe6b]" aria-hidden="true" />}
      </button>
    </form>
  );
}
