"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

/** A block that travels a little slower (or faster) than the page as it crosses the screen. Transform only; still with reduced motion. */
export function Drift({ by = 40, className, children }: { by?: number; className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [by, -by]);
  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="motion-reduce:transform-none!">{children}</motion.div>
    </div>
  );
}

/** The steps of a stay on a line that fills as the visitor scrolls past them. */
export function StepLine({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.72", "end 0.6"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });
  return (
    <div className={cn("relative", className)}>
      <span aria-hidden="true" className="absolute bottom-10 left-[7px] top-10 w-px bg-pub-line" />
      <motion.span aria-hidden="true" style={{ scaleY }} className="absolute bottom-10 left-[7px] top-10 w-px origin-top bg-pub-eyebrow motion-reduce:transform-none!" />
      <ol ref={ref} className="grid gap-3 sm:gap-4">{children}</ol>
    </div>
  );
}
