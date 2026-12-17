"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * A row of pictures that travels sideways while the page is scrolled down: the block is held on screen until the last
 * picture has passed. It stays a real sideways scroller, so a swipe, a trackpad or the keyboard move it too. With reduced
 * motion, or on a screen too short for the block, nothing is held and the row is simply swiped.
 */
export function MovingRow({ intro, label, children, className }: { intro: React.ReactNode; label: string; children: React.ReactNode; className?: string }) {
  const run = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const outer = run.current, held = pin.current, line = row.current;
    if (!outer || !held || !line) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const head = () => (window.innerWidth >= 1024 ? 84 : 64);
    let travel = 0, top = 0, at = 0, place = 0, written = 0, frame = 0, holding = false;
    let wide = window.innerWidth, tall = window.innerHeight;

    const meter = () => {
      const max = line.scrollWidth - line.clientWidth;
      held.style.setProperty("--done", String(max > 1 ? Math.min(1, line.scrollLeft / max) : 1));
    };
    const progress = () => Math.min(1, Math.max(0, (top - outer.getBoundingClientRect().top) / travel));
    const release = () => {
      holding = false;
      outer.removeAttribute("data-holding");
      outer.style.height = "";
      held.style.top = "";
      meter();
    };
    const measure = () => {
      if (calm.matches) return release();
      travel = line.scrollWidth - line.clientWidth;
      const height = held.offsetHeight;
      if (travel <= 1 || height > window.innerHeight - head()) return release();
      holding = true;
      outer.setAttribute("data-holding", "");
      top = Math.max(head(), Math.round((window.innerHeight + head() - height) / 2));
      held.style.top = `${top}px`;
      outer.style.height = `${height + travel}px`;
      at = progress();
      line.scrollLeft = at * travel;
      place = written = line.scrollLeft;
      meter();
    };
    const move = () => {
      frame = 0;
      if (!holding) return;
      const now = progress();
      if (now === at) return;
      if (Math.abs(line.scrollLeft - written) > 2) place = line.scrollLeft; // moved by hand: carry on from there
      place = now <= 0 ? 0 : now >= 1 ? travel : Math.min(travel, Math.max(0, place + (now - at) * travel));
      at = now;
      line.scrollLeft = place;
      written = line.scrollLeft;
    };
    const onScroll = () => { frame ||= requestAnimationFrame(move); };
    // A phone's address bar folding away changes the height a little; that must not move anything.
    const onResize = () => {
      if (window.innerWidth === wide && Math.abs(window.innerHeight - tall) < 150) return;
      wide = window.innerWidth;
      tall = window.innerHeight;
      measure();
    };
    const sizes = new ResizeObserver(measure);
    sizes.observe(held);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    line.addEventListener("scroll", meter, { passive: true });
    calm.addEventListener("change", measure);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      line.removeEventListener("scroll", meter);
      calm.removeEventListener("change", measure);
    };
  }, []);

  return (
    <div ref={run} className={cn("moving-run relative", className)}>
      <div ref={pin} className="moving-pin">
        {intro}
        <ul ref={row} tabIndex={0} aria-label={label} className="moving-row mt-6 flex gap-3 overflow-x-auto overscroll-x-contain outline-none sm:mt-8 sm:gap-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold">
          {children}
        </ul>
        <div aria-hidden="true" className="moving-meter mt-5 h-px overflow-hidden bg-pub-line sm:mt-7"><i /></div>
      </div>
    </div>
  );
}
