"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { useT } from "@/i18n/client";

/**
 * The sign-in page's film: the front door at night, filmed from the hotel's 3D set (scripts/film), playing behind one
 * "Sign in" button. The form is always in the page (password managers fill it), it only waits out of sight until asked for.
 * Reduced motion, data saver or a slow line: the first frame stands still.
 */
export function LoginScene({ children, welcome }: { children: React.ReactNode; welcome: React.ReactNode }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [film, setFilm] = useState<"l" | "p" | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  const close = useCallback(() => { setOpen(false); window.setTimeout(() => opener.current?.focus(), 40); }, []);
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (calm) return;
    const tall = window.matchMedia("(max-aspect-ratio: 1/1)");
    const pick = () => setFilm(tall.matches ? "p" : "l");
    const id = window.setTimeout(pick, 150);
    tall.addEventListener("change", pick);
    return () => { window.clearTimeout(id); tall.removeEventListener("change", pick); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      const email = panel.current?.querySelector<HTMLInputElement>("#email");
      (email?.value ? panel.current?.querySelector<HTMLInputElement>("#password") : email)?.focus({ preventScroll: true });
    }, 120);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(id); document.removeEventListener("keydown", onKey); };
  }, [open, close]);

  return (
    <>
      <div aria-hidden="true" className="film fixed inset-0 -z-10 overflow-hidden bg-[#0b1224]">
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet="/film/door-p.webp" />
          { }
          <img src="/film/door-l.webp" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        </picture>
        {film && <video key={film} src={`/film/door-${film}.mp4`} autoPlay muted loop playsInline disablePictureInPicture className="absolute inset-0 size-full object-cover" />}
        <div className="login-shade absolute inset-0" />
      </div>

      <main className="flex flex-1 flex-col items-center px-5 pt-[7svh] text-center lg:pt-[2.5svh]">
        <div data-open={open} inert={open} className="login-welcome flex flex-col items-center">
          {welcome}
          <button ref={opener} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open}
            className="group mt-6 inline-flex h-12 items-center gap-3 rounded-full bg-[#ffbe6b] pl-6 pr-1.5 text-[15px] font-semibold text-[#10172a] transition-colors duration-200 hover:bg-[#ffd08f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            {t("Sign in")}
            <span aria-hidden="true" className="grid size-9 place-items-center rounded-full bg-[#10172a] text-[#ffbe6b] transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"><ArrowRight className="size-4" strokeWidth={2} /></span>
          </button>
        </div>
      </main>

      {open && <div aria-hidden="true" onClick={close} className="fixed inset-0 z-10 bg-[#070c1c]/45 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-300" />}
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby="signin-title" data-open={open} inert={!open} className="login-panel fixed z-20 overflow-y-auto overscroll-contain bg-[#f7f6f3] text-[#10172a]">
        <div className="flex items-start justify-between gap-4">
          <h2 id="signin-title" className="font-display text-2xl leading-tight tracking-[-0.035em] sm:text-[1.75rem]">{t("Sign in")}</h2>
          <button type="button" onClick={close} aria-label={t("Close")} className="-mr-2.5 -mt-2 grid size-11 shrink-0 place-items-center rounded-[2px] text-[#10172a]/65 hover:text-[#10172a] focus-visible:outline-2 focus-visible:outline-[#9a631f]">
            <X className="size-5" strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </>
  );
}
