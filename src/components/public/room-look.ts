import type { CSSProperties } from "react";

/** Each kind of room wears the colour of its own curtains; any other kind the deep red of the restaurant. */
export const ROOM_LOOK: Record<string, { tone: "ink" | "white"; bg: string; word: string }> = {
  "standard-room": { tone: "ink", bg: "#e2914a", word: "#f4b479" },
  "premium-room": { tone: "white", bg: "#1f5596", word: "#4b86cb" },
};
export const PLAIN_LOOK = { tone: "white" as const, bg: "#4a1620", word: "#7d3140" };

/** Spread on a block: its background, and every kit colour inside it set to match. */
export function roomLook(slug: string) {
  const look = ROOM_LOOK[slug] ?? PLAIN_LOOK;
  const w = look.tone === "white";
  const style = {
    backgroundColor: look.bg,
    "--pub-fg": w ? "#fff" : "#10172a", "--pub-tone": w ? "#fff" : "#10172a",
    "--pub-muted": w ? "rgb(255 255 255 / 0.84)" : "rgb(16 23 42 / 0.84)",
    "--pub-eyebrow": w ? "#ffd08f" : "#10172a",
    "--pub-line": w ? "rgb(255 255 255 / 0.28)" : "rgb(16 23 42 / 0.28)",
    "--btn-bg": w ? "#ffffff" : "#10172a", "--btn-bg-hover": w ? "#e8eefb" : "#25304d", "--btn-fg": w ? "#10172a" : "#ffffff",
  } as CSSProperties;
  return { "data-tone": w ? "night" : "paper", style } as const;
}
