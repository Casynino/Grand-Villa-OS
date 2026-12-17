"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { cn } from "@/lib/utils";

/** A sentence that lights up word by word as it passes the middle of the screen. Read out whole; fully lit with reduced motion. */
export function ScrollWords({ id, text, accent, className }: { id?: string; text: string; accent?: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.88", "end 0.52"] });
  // Chinese has no spaces between words: light it character by character.
  const cut = (s: string) => (/[一-鿿]/.test(s) ? [...s].map((w) => ({ w, gap: false })) : s.split(" ").map((w) => ({ w, gap: true })));
  const words = [...cut(text).map((x) => ({ ...x, warm: false })), ...(accent ? cut(accent).map((x) => ({ ...x, warm: true })) : [])];
  return (
    <h2 ref={ref} id={id} aria-label={accent ? `${text} ${accent}` : text} className={cn("font-display", className)}>
      {words.map((x, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / words.length, Math.min(1, (i + 1.6) / words.length)]} warm={x.warm}>{x.w}{x.gap ? " " : ""}</Word>
      ))}
    </h2>
  );
}

function Word({ children, progress, range, warm }: { children: React.ReactNode; progress: MotionValue<number>; range: [number, number]; warm: boolean }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span aria-hidden="true" style={{ opacity }} className={cn("motion-reduce:opacity-100!", warm && "text-pub-eyebrow")}>{children}</motion.span>;
}
