"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { useT } from "@/i18n/client";
import type { LoginState } from "./actions";

/**
 * The drawn form, apart from the server action behind it (so it can be shown and tested without the database).
 * One plain door for everybody: an email, a password with a show / hide button, and Sign in. Nothing here says what kind of
 * account the person has — the server finds that out from the account itself.
 */
const field =
  "h-12 w-full rounded-[3px] border border-[#1d2a21]/25 bg-white px-3.5 text-[16px] text-[#1d2a21] placeholder:text-[#1d2a21]/45 outline-none transition-colors focus:border-[#1d2a21] focus-visible:ring-2 focus-visible:ring-[#8a6d2f]/45";

export function LoginFormView({ state, pending, action }: {
  state: LoginState;
  pending: boolean;
  action: (formData: FormData) => void;
}) {
  const [show, setShow] = useState(false);
  const t = useT();
  return (
    <form action={action} className="space-y-3.5 sm:space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="email" className="text-sm font-semibold">{t("Email")}</label>
        <input key={state?.email ?? ""} id="email" name="email" type="email" autoComplete="username" required
          defaultValue={state?.email} placeholder={t("name@example.com")} className={field} />
      </div>
      <div className="space-y-1.5">
        <label htmlFor="password" className="text-sm font-semibold">{t("Password")}</label>
        <div className="relative">
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" required className={`${field} pr-12`} />
          <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? t("Hide password") : t("Show password")}
            className="absolute right-1 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-[3px] text-[#1d2a21]/60 hover:text-[#1d2a21] focus-visible:outline-2 focus-visible:outline-[#8a6d2f]">
            {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>
      {state?.error && (
        <p role="alert" className="rounded-[3px] border border-red-800/25 bg-red-50 px-3 py-2.5 text-sm text-red-900">{state.error}</p>
      )}
      <button type="submit" disabled={pending}
        className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[3px] bg-[#1d2a21] text-[15px] font-semibold text-[#f7f3ea] transition-colors hover:bg-[#2c3d31] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a6d2f] disabled:opacity-60">
        {pending ? <Loader2 className="size-4 animate-spin" /> : null}
        {pending ? t("Signing in…") : t("Sign in")}
      </button>
    </form>
  );
}
