"use client";

import { useEffect, useRef } from "react";

/** In a bar of tabs that scrolls on a phone: brings the tab of the open page into view (sideways only — the page itself does not move). */
export function ActiveTabInView({ active }: { active: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const bar = ref.current?.parentElement;
    const tab = bar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!bar || !tab || bar.scrollWidth <= bar.clientWidth) return;
    const b = bar.getBoundingClientRect();
    const r = tab.getBoundingClientRect();
    bar.scrollLeft += r.left - b.left - (b.width - r.width) / 2;
  }, [active]);
  return <span ref={ref} hidden />;
}
