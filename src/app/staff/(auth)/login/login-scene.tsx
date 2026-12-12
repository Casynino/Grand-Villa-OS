"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";
import { DOOR_WINDOWS, type FilmKey } from "@/components/public/cinema/film-places";

/** What is behind the windows: the hotel's own photographs of each place. */
const ROOMS: Record<FilmKey, { name: string; photos: string[] }> = {
  standard: { name: msg("Standard Room"), photos: ["amber-bed", "amber-window", "amber-desk", "shower"] },
  premium: { name: msg("Premium Room"), photos: ["blue-bed", "blue-pillows", "blue-desk", "bathroom"] },
  restaurant: { name: msg("Restaurant"), photos: ["restaurant-buffet", "restaurant", "table-set"] },
  reception: { name: msg("Reception"), photos: ["reception-hall", "reception", "entrance"] },
};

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
  // Look inside: the camera pushes in on the window that was clicked, then the room's photographs fill the screen.
  const [push, setPush] = useState<{ x: number; y: number } | null>(null);
  const [inside, setInside] = useState<FilmKey | null>(null);
  const [view, setView] = useState(0);
  const backBtn = useRef<HTMLButtonElement>(null);
  const lookIn = (key: FilmKey, at: { x: number; y: number }) => {
    setView(0);
    const arrive = () => { setInside(key); window.setTimeout(() => backBtn.current?.focus({ preventScroll: true }), 60); };
    if (!film) return arrive();
    setPush(at);
    window.setTimeout(arrive, 1250);
    window.setTimeout(() => setPush(null), 2100);
  };
  const stepOut = useCallback(() => { setInside(null); setPush(null); }, []);
  useEffect(() => {
    if (!inside) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") stepOut(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [inside, stepOut]);
  const room = inside ? ROOMS[inside] : null;
  const away = push !== null || inside !== null;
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
      <div className="film fixed inset-0 -z-10 overflow-hidden bg-[#0b1224]">
        {/* One box that always covers the screen, so the windows stay where the film shows them. */}
        <div data-push={push !== null} style={push ? { transformOrigin: `${push.x * 100}% ${push.y * 100}%` } : undefined} className="film-box absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet="/film/door-p.webp" />
            { }
            <img src="/film/door-l.webp" alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" />
          </picture>
          {film && <video key={film} src={`/film/door-${film}.mp4`} autoPlay muted loop playsInline disablePictureInPicture aria-hidden="true" className="absolute inset-0 size-full object-cover" />}
        </div>
        <div aria-hidden="true" className="login-shade pointer-events-none absolute inset-0" />
      </div>
      {/* The windows, the restaurant and the front door: click one to look inside. They sit over the film, under the words. */}
      <div aria-hidden={away || open} inert={away || open} className="film pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div data-push={push !== null} style={push ? { transformOrigin: `${push.x * 100}% ${push.y * 100}%` } : undefined} className="film-box absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          {DOOR_WINDOWS.map((w) => (
            <button key={w.id} type="button" tabIndex={-1} aria-label={t(ROOMS[w.key].name)} onClick={() => lookIn(w.key, film === "p" || (!film && window.matchMedia("(max-aspect-ratio: 1/1)").matches) ? w.p : w.l)}
              style={{ "--x": w.l.x, "--y": w.l.y, "--w": w.l.w, "--h": w.l.h, "--px": w.p.x, "--py": w.p.y, "--pw": w.p.w, "--ph": w.p.h } as React.CSSProperties}
              className="film-mark film-mark-quiet pointer-events-auto cursor-pointer">
              <span className="film-mark-name">{t(ROOMS[w.key].name)}</span>
            </button>
          ))}
        </div>
      </div>

      {room && (
        <div role="dialog" aria-modal="true" aria-label={t(room.name)} className="fixed inset-0 z-30 bg-[#0b1224] motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
          {room.photos.map((n, i) => (
            <div key={n} aria-hidden={i !== view} className={`absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none ${i === view ? "opacity-100" : "pointer-events-none opacity-0"}`}>
              <Image src={`/images/hotel/${n}.webp`} alt="" fill sizes="100vw" className="object-cover" />
            </div>
          ))}
          <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(7_12_28/0.55)_0%,rgb(7_12_28/0)_26%,rgb(7_12_28/0)_62%,rgb(7_12_28/0.8)_100%)]" />
          <button ref={backBtn} type="button" onClick={stepOut}
            className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))] inline-flex h-12 items-center gap-2.5 rounded-full bg-white pl-4 pr-6 text-[15px] font-semibold text-[#10172a] shadow-[0_6px_24px_rgb(0_0_0/0.35)] hover:bg-[#ffd08f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffbe6b] sm:left-8 sm:top-6">
            <ArrowLeft className="size-5" strokeWidth={2} aria-hidden="true" /> {t("Back")}
          </button>
          <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:pb-8">
            <p className="font-display text-[clamp(1.75rem,1.2rem+2.4vw,3.25rem)] leading-none tracking-[-0.035em] text-white">{t(room.name)}</p>
            <div className="flex gap-2">
              {room.photos.map((n, i) => (
                <button key={n} type="button" onClick={() => setView(i)} aria-label={`${i + 1} / ${room.photos.length}`} aria-pressed={i === view}
                  className={`relative h-12 w-16 overflow-hidden rounded-[4px] outline-2 outline-offset-2 sm:h-14 sm:w-20 ${i === view ? "outline outline-[#ffbe6b]" : "opacity-80 hover:opacity-100 focus-visible:outline focus-visible:outline-white"}`}>
                  <Image src={`/images/hotel/${n}.webp`} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="pointer-events-none relative z-[1] flex flex-1 flex-col items-center px-5 pt-[7svh] text-center lg:pt-[2.5svh]">
        <div data-open={open || push !== null} inert={open || away} className="login-welcome pointer-events-auto flex flex-col items-center">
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
