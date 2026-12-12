/* Draws the cloud layers of the public site's sky (public/sky/clouds-*.webp): white clouds on clear, seamless left to right.
   The site tints them with CSS (a mask), so one file serves the night and the day sky.  Usage: node scripts/sky.mjs */
import sharp from "sharp";
const W = 1600, H = 640;
function layer(seed, { px, py, lo, hi, top, bottom }) {
  const hash = (x, y) => { let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const noise = (x, y, period) => { const xi = Math.floor(x), yi = Math.floor(y), u = fade(x - xi), v = fade(y - yi), w = (n) => ((n % period) + period) % period;
    const a = hash(w(xi), yi), b = hash(w(xi + 1), yi), c = hash(w(xi), yi + 1), d = hash(w(xi + 1), yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  const out = Buffer.alloc(W * H * 4, 255);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let n = 0, amp = 0.5, f = 1;
    for (let o = 0; o < 6; o++) { n += amp * noise((x / W) * px * f, (y / H) * py * f + o * 17.3, px * f); amp *= 0.5; f *= 2; }
    const t = Math.min(1, Math.max(0, (n - lo) / (hi - lo))), v = y / H;
    const edge = Math.min(1, v / top) * Math.min(1, (1 - v) / bottom);
    out[(y * W + x) * 4 + 3] = Math.round(255 * t * t * (3 - 2 * t) * Math.max(0, edge));
  }
  return sharp(out, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 62, alphaQuality: 70 });
}
await layer(7, { px: 4, py: 5, lo: 0.47, hi: 0.74, top: 0.25, bottom: 0.3 }).toFile("public/sky/clouds-a.webp");
await layer(23, { px: 3, py: 3.2, lo: 0.5, hi: 0.8, top: 0.3, bottom: 0.3 }).toFile("public/sky/clouds-b.webp");
