"use client";

import { useEffect, useState } from "react";

/** The fixed site header: a paper strip that gains a hairline once the page scrolls. Pages clear var(--pub-header-h). */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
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
