// App icons, crest and phone start screens, all cut from the client's own logo (RGB + mask PNGs taken out of their PDF).
// `node scripts/brand/icons.mjs <logo-rgb.png> <logo-mask.png>`
import sharp from "sharp";
import { readdirSync } from "node:fs";
const [, , rgb, mask] = process.argv;
const GREEN = "#1d2a21";
const alpha = await sharp(mask).greyscale().raw().toBuffer();
const { info } = await sharp(rgb).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const rows = Array.from({ length: H }, (_, y) => { let n = 0; for (let x = 0; x < W; x++) if (alpha[y * W + x] > 40) n++; return n; });
// Blocks of ink from top to bottom: the crest, then THE / GRAND VILLA / HOTELS.
const blocks = []; let start = -1;
rows.forEach((n, y) => { if (n > 0 && start < 0) start = y; if ((n === 0 || y === H - 1) && start >= 0) { if (y - start > 8) blocks.push([start, y]); start = -1; } });
console.log("blocks", blocks);
const cut = async ([y0, y1], color) => {
  let x0 = W, x1 = 0;
  for (let y = y0; y < y1; y++) for (let x = 0; x < W; x++) if (alpha[y * W + x] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  const w = x1 - x0 + 1, h = y1 - y0;
  const px = Buffer.alloc(w * h * 4), [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4; px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = alpha[(y + y0) * W + x + x0]; }
  return sharp(px, { raw: { width: w, height: h, channels: 4 } }).png().toBuffer();
};
const crest = await cut(blocks[0], "#b89b45"), crestLight = await cut(blocks[0], "#d8c078");
const words = await cut([blocks[1][0], blocks[2][1]], "#f6f2e6");
const square = (img, size, bg, part) => sharp({ create: { width: size, height: size, channels: 4, background: bg } }).composite([{ input: img.r, gravity: "centre" }]).png();
const fit = async (img, size) => ({ r: await sharp(img).resize(Math.round(size), Math.round(size), { fit: "inside" }).png().toBuffer() });
const none = { r: 0, g: 0, b: 0, alpha: 0 };
for (const s of [192, 512]) {
  await square(await fit(crest, s * 0.98), s, none).toFile(`public/brand/logo-${s}.png`);
  await square(await fit(crestLight, s * 0.58), s, GREEN).toFile(`public/brand/icon-maskable-${s}.png`);
}
await square(await fit(crestLight, 64 * 0.86), 64, GREEN).toFile("src/app/icon.png");
await square(await fit(crestLight, 180 * 0.66), 180, GREEN).toFile("src/app/apple-icon.png");
for (const f of readdirSync("public/brand/splash")) {
  const m = /^(\d+)x(\d+)@(\d)\.png$/.exec(f); if (!m) continue;
  const w = m[1] * m[3], h = m[2] * m[3], cw = Math.round(Math.min(w, h) * 0.24);
  const c = await sharp(crestLight).resize({ width: cw }).png().toBuffer({ resolveWithObject: true });
  const t = await sharp(words).resize({ width: Math.round(cw * 1.75) }).png().toBuffer({ resolveWithObject: true });
  const top = Math.round((h - c.info.height - t.info.height - cw * 0.22) / 2);
  await sharp({ create: { width: w, height: h, channels: 3, background: GREEN } }).composite([
    { input: c.data, left: Math.round((w - c.info.width) / 2), top }, { input: t.data, left: Math.round((w - t.info.width) / 2), top: Math.round(top + c.info.height + cw * 0.22) },
  ]).png({ palette: true }).toFile(`public/brand/splash/${f}`);
}
