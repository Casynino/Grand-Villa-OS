// Subjects lifted out of the hotel's own photographs, for the stages of the home page (public/images/cut).
// plate, drinks, tray, blue bed: macOS Vision (VNGenerateForegroundInstanceMaskRequest) PNGs in <dir>; the amber bed is traced by hand below.
// `node scripts/brand/cutouts.mjs <dir with blue-bed.png drink-blue.png drink-orange.png plate.png tea-tray.png table-set.png>`
import sharp from "sharp";
const dir = process.argv[2], out = "public/images/cut";
const save = async (img, name, width) => { const b = await sharp(img).trim({ threshold: 1 }).png().toBuffer(); const i = await sharp(b).resize({ width, withoutEnlargement: true }).webp({ quality: 84, alphaQuality: 90 }).toFile(`${out}/${name}.webp`); console.log(name, i.width, i.height, Math.round(i.size / 1024) + "KB"); };
for (const [n, w] of [["blue-bed", 1500], ["drink-blue", 500], ["drink-orange", 640], ["plate", 1500], ["tea-tray", 1100], ["table-set", 1200]]) await save(`${dir}/${n}.png`, n, w);
const P = "653,155 1307,117 1308,446 1406,452 1408,570 1402,612 1382,704 1367,704 1360,640 1190,618 1190,673 1174,672 1172,600 1166,566 1164,662 1136,662 1136,576 1112,596 1050,608 1000,620 938,639 920,645 920,770 880,786 866,780 867,716 830,745 795,766 783,752 779,669 700,651 600,630 500,611 400,597 318,588 318,635 264,638 264,583 262,541 232,534 157,516 185,490 210,458 250,441 388,430 400,412 440,405 560,405 600,401 650,383";
const H = "1193,534 1358,552 1358,606 1240,590 1193,583";
const d = (s) => "M" + s.split(" ").join("L") + "Z";
const mask = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1280"><path transform="translate(300 430)" fill="#fff" fill-rule="evenodd" d="${d(P)}${d(H)}"/></svg>`)).blur(0.9).png().toBuffer();
await save(await sharp("public/images/hotel/amber-bed.webp").ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer(), "amber-bed", 1500);
