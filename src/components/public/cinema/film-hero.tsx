"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { lineLink } from "../kit/button";
import { containers, focusRing, motionCls, typeScale } from "../kit/tokens";
import { FILM_PLACES, FILM_WINDOWS, type FilmKey } from "./film-places";

export interface FilmPlace {
  key: FilmKey;
  name: string;
  /** "From TZS 60,000 a night" — from the database; restaurant and reception have none. */
  price?: string;
  line: string;
  /** The hotel's photographs of this place; the first is where the camera lands. */
  views: { src: string; alt: string }[];
  action: { label: string; href: string };
  more?: { label: string; href: string };
}

type Shape = "l" | "p";
const shapeNow = (): Shape => (window.matchMedia("(max-aspect-ratio: 1/1)").matches ? "p" : "l");

/**
 * The opening of the home page: the hotel at blue hour, filmed from a 3D set of the house (scripts/film). Pick a place —
 * on the building or in the list — and the camera flies in through its window and lands on the real photograph of it.
 * Without JS, or with reduced motion or data saver, the film is a still and the places are plain links / a direct cut.
 */
export function FilmHero({ places, labelledBy, children, hint = true }: {
  places: FilmPlace[];
  /** "Tap a window to look inside" — off where the windows lead nowhere (the hotel QR page). */
  hint?: boolean;
  labelledBy: string;
  children: React.ReactNode;
}) {
  const t = useT();
  const root = useRef<HTMLElement>(null);
  const loop = useRef<HTMLVideoElement>(null);
  const flight = useRef<HTMLVideoElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [shape, setShape] = useState<Shape | null>(null);
  const [moving, setMoving] = useState(false);
  const [lit, setLit] = useState<FilmKey | null>(null);
  const [ready, setReady] = useState<FilmKey | null>(null);
  const [going, setGoing] = useState<FilmKey | null>(null);
  const [inside, setInside] = useState<FilmKey | null>(null);
  const [view, setView] = useState(0);
  // A window without a filmed flight: the camera pushes in on it (the set scales up around that window), then we are inside.
  const [push, setPush] = useState<{ x: number; y: number } | null>(null);
  const away = going !== null || inside !== null || push !== null;

  // The film starts after the page has settled; the still is already on screen.
  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const pick = () => setShape(shapeNow());
    const id = window.setTimeout(() => { pick(); setMoving(!calm); }, 250);
    const mq = window.matchMedia("(max-aspect-ratio: 1/1)");
    mq.addEventListener("change", pick);
    return () => { window.clearTimeout(id); mq.removeEventListener("change", pick); };
  }, []);

  // Rest while out of sight.
  useEffect(() => {
    const el = root.current;
    if (!el || !moving) return;
    const io = new IntersectionObserver(([e]) => {
      const v = loop.current;
      if (!v) return;
      if (e.isIntersecting && !inside) void v.play().catch(() => {});
      else v.pause();
    });
    io.observe(el);
    return () => io.disconnect();
  }, [moving, inside, shape]);

  const land = useCallback((key: FilmKey) => {
    setInside(key);
    setGoing(null);
    window.setTimeout(() => back.current?.focus({ preventScroll: true }), 60);
  }, []);

  const enter = (key: FilmKey, from: HTMLElement) => {
    opener.current = from;
    root.current?.scrollIntoView({ block: "start", behavior: moving ? "smooth" : "auto" });
    setView(0);
    setLit(null);
    if (!moving || !shape) return land(key);
    setReady(key);
    setGoing(key);
  };

  // Play the flight; if it cannot start quickly (slow line), simply arrive.
  useEffect(() => {
    if (!going) return;
    const v = flight.current;
    if (!v) return;
    v.currentTime = 0;
    void v.play().catch(() => land(going));
    const id = window.setTimeout(() => { if (v.currentTime < 0.05) land(going); }, 2600);
    return () => window.clearTimeout(id);
  }, [going, land]);

  const leave = useCallback(() => {
    setInside(null);
    setGoing(null);
    void loop.current?.play().catch(() => {});
    window.setTimeout(() => opener.current?.focus({ preventScroll: true }), 60);
  }, []);

  useEffect(() => {
    if (!inside) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [inside, leave]);

  const go = (key: FilmKey) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    enter(key, e.currentTarget);
  };
  const pushIn = (key: FilmKey, at: { x: number; y: number }, from: HTMLElement) => {
    opener.current = from;
    root.current?.scrollIntoView({ block: "start", behavior: moving ? "smooth" : "auto" });
    setView(0);
    setLit(null);
    if (!moving || !shape) return land(key);
    setPush({ x: at.x, y: at.y });
    window.setTimeout(() => land(key), 1250);
    window.setTimeout(() => setPush(null), 2100); // back to the street, unseen behind the room
  };
  const warm = (key: FilmKey) => { setLit(key); if (moving) setReady(key); };
  const here = places.find((p) => p.key === inside);

  return (
    <section ref={root} aria-labelledby={labelledBy} data-tone="night" data-hero className="film relative isolate h-svh min-h-[34rem] overflow-hidden supports-[height:100lvh]:h-lvh bg-night text-pub-fg">
      {/* The set: one box that always covers the screen, so the marks stay on their windows. */}
      <div aria-hidden={away} inert={away} data-push={push !== null} style={push ? { transformOrigin: `${push.x * 100}% ${push.y * 100}%` } : undefined} className="film-box absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet="/film/home-p.webp" width={810} height={1440} />
          { }
          <img src="/film/home-l.webp" alt={t("The Grand Villa Hotel at dusk, its windows lit")} width={1920} height={1080} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
        </picture>
        {moving && shape && (
          <video key={shape} ref={loop} src={`/film/home-${shape}.mp4`} autoPlay muted loop playsInline disablePictureInPicture aria-hidden="true" className="absolute inset-0 size-full object-cover" />
        )}
        {places.map((p) => {
          const m = FILM_PLACES[p.key];
          return (
            <Link key={p.key} href={p.action.href} tabIndex={-1} aria-hidden="true" onClick={go(p.key)}
              onPointerEnter={() => warm(p.key)} onPointerLeave={() => setLit(null)}
              data-lit={lit === p.key}
              style={{ "--x": m.l.x, "--y": m.l.y, "--w": m.l.w, "--h": m.l.h, "--px": m.p.x, "--py": m.p.y, "--pw": m.p.w, "--ph": m.p.h } as React.CSSProperties}
              className="film-mark group/mark">
              <span className="film-mark-name">{p.name}</span>
            </Link>
          );
        })}
        {/* Every other window opens a room of its kind too: the camera pushes in on that window. */}
        {FILM_WINDOWS.map((w) => {
          const p = places.find((x) => x.key === w.key);
          if (!p) return null;
          return (
            <Link key={w.id} href={p.action.href} tabIndex={-1} aria-hidden="true"
              onClick={(e) => { if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); pushIn(w.key, shape === "p" ? w.p : w.l, e.currentTarget); }}
              style={{ "--x": w.l.x, "--y": w.l.y, "--w": w.l.w, "--h": w.l.h, "--px": w.p.x, "--py": w.p.y, "--pw": w.p.w, "--ph": w.p.h } as React.CSSProperties}
              className="film-mark film-mark-quiet">
              <span className="film-mark-name">{p.name}</span>
            </Link>
          );
        })}
      </div>

      {ready && shape && (
        <div aria-hidden="true" data-flying={going !== null} className={cn("film-box pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-200", going ? "opacity-100" : "opacity-0")}>
          <video key={ready + shape} ref={flight} src={`/film/${ready}-${shape}.mp4`} muted playsInline preload="auto" disablePictureInPicture onEnded={() => going && land(going)} className="absolute inset-0 size-full object-cover" />
        </div>
      )}

      {/* Outside: a few words and the hint. Laid out on the part of the screen that is always visible. */}
      <div aria-hidden={away} inert={away} className={cn("film-words pointer-events-none absolute inset-0 transition-opacity duration-500 motion-reduce:transition-none", away && "opacity-0")}>
        <div className={cn(containers.wide, "flex h-svh min-h-[34rem] flex-col pb-[max(0.625rem,env(safe-area-inset-bottom))] pt-header lg:pb-8")}>
          <div className="pointer-events-auto mt-[11svh] lg:mt-[12svh] lg:w-[42%] max-lg:landscape:w-[44%]">{children}</div>
          <nav aria-label={t("Step inside")} className="pointer-events-auto mt-auto">
            {hint && <p className="flex items-center justify-center gap-3 text-[13px] font-medium text-white/90"><span aria-hidden="true" className="film-hint-dot" />{t("Tap a window to look inside")}</p>}
            {/* The same places as plain links, for a keyboard or a screen reader (they show when reached). */}
            <ul className="sr-only justify-center gap-x-7 focus-within:not-sr-only focus-within:mt-2 focus-within:flex">
              {places.map((p) => (
                <li key={p.key}>
                  <Link href={p.action.href} onClick={go(p.key)} onPointerEnter={() => warm(p.key)} onPointerLeave={() => setLit(null)} onFocus={() => warm(p.key)} onBlur={() => setLit(null)}
                    className={cn("inline-flex min-h-11 items-center text-[15px] font-medium text-white underline decoration-white/35 underline-offset-[6px] hover:text-[#ffc979] hover:decoration-current", motionCls.hover, focusRing)}>{p.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* Inside: the real place. */}
      {here && (
        <div role="region" aria-label={here.name} className="absolute inset-0 bg-night motion-safe:animate-in motion-safe:fade-in motion-safe:duration-500">
          {here.views.map((v, i) => (
            <div key={v.src} aria-hidden={i !== view} className={cn("absolute inset-0 transition-[opacity,scale] duration-700 ease-pub motion-reduce:transition-none", i === view ? "opacity-100" : "pointer-events-none scale-[1.12] opacity-0")}>
              <Image src={v.src} alt={i === view ? v.alt : ""} fill sizes="100vw" loading={i === 0 ? "eager" : "lazy"} className="object-cover" />
            </div>
          ))}
          <div aria-hidden="true" className="film-shade absolute inset-0" />
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-44 bg-linear-to-b from-[#070c1c]/75 to-transparent" />
          {/* The way back is always in sight, under the header. */}
          <div className={cn(containers.wide, "absolute inset-x-0 top-[calc(var(--pub-header-h)+0.75rem)] lg:top-[calc(var(--pub-header-h)+1.25rem)]")}>
            <button ref={back} type="button" onClick={leave} className={cn(lineLink, "[&>span]:border-0 [&>span]:pb-0")}>
              <ArrowLeft strokeWidth={1.8} aria-hidden="true" /> <span>{t("Step back outside")}</span>
            </button>
          </div>
          <div className={cn(containers.wide, "absolute inset-x-0 bottom-[calc(100%-100svh)] pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:pb-12")}>
            <div className="mt-2 grid gap-5 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className={"film-title text-[clamp(1.75rem,7.5vw,3.25rem)] text-white"}>{here.name}</p>
                {here.price && <p className={cn(typeScale.price, "mt-2 text-base font-semibold text-[#ffdca6] sm:text-lg")}>{here.price}</p>}
                <p className="mt-1.5 max-w-[30rem] text-[15px] leading-relaxed text-white/85">{here.line}</p>
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                  <Link href={here.action.href} className={lineLink}><span className="inline-flex items-center gap-2.5">{here.action.label} <ArrowRight strokeWidth={1.6} aria-hidden="true" /></span></Link>
                  {here.more && <Link href={here.more.href} className={cn(lineLink, "text-white/80 [&>span]:border-transparent")}><span>{here.more.label}</span></Link>}
                </div>
              </div>
              {here.views.length > 1 && (
                <ul className="flex gap-2 lg:col-span-5 lg:justify-end">
                  {here.views.map((v, i) => (
                    <li key={v.src} className="min-w-0 flex-1 lg:max-w-32">
                      <button type="button" aria-label={v.alt} aria-pressed={i === view} onClick={() => setView(i)} className={cn("relative block aspect-[4/3] w-full overflow-hidden rounded-[8px] outline-2 outline-offset-2 outline-transparent aria-pressed:outline-[#ffbe6b] hover:outline-white/60 focus-visible:outline-white", motionCls.hover)}>
                        <Image src={v.src} alt="" fill sizes="130px" className="object-cover" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
      <p className="sr-only" role="status">{here ? t("You are inside: {place}", { place: here.name }) : ""}</p>
    </section>
  );
}
