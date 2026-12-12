import type { Tone } from "./tokens";

export type AtmosphereLevel = "rich" | "calm" | "none";
export type AtmospherePattern = "auto" | "grid" | "contour" | "none";
export interface AtmosphereOptions {
  atmosphere?: AtmosphereLevel;
  pattern?: AtmospherePattern;
  aurora?: boolean;
  beam?: boolean;
  stars?: boolean;
}

/**
 * Grand Villa bands are plain paper or plain villa green: no light effects, no line work. The component keeps its
 * options so pages can describe a band, but it draws nothing.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Atmosphere(_: AtmosphereOptions & { tone?: Tone; edges?: "both" | "top"; className?: string }) {
  return null;
}
