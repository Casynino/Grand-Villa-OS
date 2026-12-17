"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** The fixed site header: a paper strip that gains a hairline once the page scrolls. Pages clear var(--pub-header-h). */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    // The browser's own bars take the colour of what lies under them: night over the opening picture, the page's colour after it.
    let bars = "";
    const paint = () => {
      const root = document.documentElement;
      const hero = document.querySelector<HTMLElement>(".pub-site [data-hero]");
      const onHero = !!hero && window.scrollY < hero.offsetHeight - 120;
      root.toggleAttribute("data-past-hero", !!hero && !onHero);
      const night = !!document.querySelector(".pub-site [data-night-page]"); // the menu: one dark page, header and bars included
      const now = night ? "#0a1122" : onHero && window.scrollY <= 24 ? "#050d22" : getComputedStyle(root).getPropertyValue("--pub-paper").trim();
      if (now && now !== bars) { bars = now; document.querySelectorAll('meta[name="theme-color"]').forEach((m) => { m.removeAttribute("media"); m.setAttribute("content", now); }); }
    };
    const onScroll = () => { setScrolled(window.scrollY > 24); paint(); };
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-pub-theme"] });
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); theme.disconnect(); document.documentElement.removeAttribute("data-past-hero"); };
  }, [pathname]);
  return (
    <header
      style={{ viewTransitionName: "site-header" }}
      data-tone="paper"
      data-scrolled={scrolled}
      className="pub-header group/hdr fixed inset-x-0 top-0 z-40 text-pub-fg"
    >
      {children}
    </header>
  );
}
