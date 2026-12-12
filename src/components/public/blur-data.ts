/** Tiny previews for the site's own pictures. The drawings load fast on a flat ground, so there are none. */
const BLUR: Record<string, string> = {};

export function blurFor(src: string): { placeholder: "blur"; blurDataURL: string } | Record<string, never> {
  const b = BLUR[src];
  return b ? { placeholder: "blur", blurDataURL: b } : {};
}
