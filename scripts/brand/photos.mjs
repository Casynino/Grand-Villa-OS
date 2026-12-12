// Builds public/images/hotel/*.webp from the hotel's own photographs: the set it uploaded to Tripadvisor ("41") and the same
// photo shoot on the travel sites ("F50").
// node scripts/brand/photos.mjs "<Tripadvisor folder>" "<Flyin folder>"
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const PHOTOS = {
  "building": "41", "entrance": "40", "street": "44", "palms": "30", "facade": "43",
  "reception": "23", "reception-hall": "37",
  "restaurant": "06", "restaurant-corner": "10", "restaurant-tables": "05", "restaurant-buffet": "08", "table-set": "04",
  "drink-orange": "22", "drink-blue": "29",
  "blue-bed": "62", "blue-pillows": "68", "blue-desk": "67", "blue-desk-detail": "60", "wardrobe": "71",
  "amber-bed": "33", "amber-window": "01", "amber-desk": "21", "amber-view": "28", "amber-kettle": "32",
  "red-bed": "51", "lounge-bed": "69", "sofa-bed": "19",
  "palm-front": "F78", "bar-counter": "F50", "plate": "F53", "safe": "F20", "desk-fridge": "F12",
  "shower": "53", "bathroom": "57", "towels": "54", "tea-tray": "13",
};
const [, , from, fromAgency] = process.argv;
const to = "public/images/hotel";
fs.mkdirSync(to, { recursive: true });
const out = {};
for (const [name, n] of Object.entries(PHOTOS)) {
  const info = await sharp(n.startsWith("F") ? path.join(fromAgency, `${n.slice(1)}.jpg`) : path.join(from, `${n}.jpg`)).rotate().resize(1920, 1920, { fit: "inside", withoutEnlargement: true }).webp({ quality: 76 }).toFile(`${to}/${name}.webp`);
  out[name] = [info.width, info.height];
}
console.log(JSON.stringify(out));
