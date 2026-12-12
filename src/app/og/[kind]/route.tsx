import { ImageResponse } from "next/og";
import sharp from "sharp";

/**
 * The link cards: the picture WhatsApp, Facebook and others show when someone shares a link to the hotel. One 1200×630
 * card per kind: villa green with the crest, one title and one line, and a picture under the villa's arch.
 */
const KINDS = {
  hotel: { title: "A villa to come home to.", line: "22 rooms, a restaurant and a bar in Makumbusho, Dar es Salaam.", photo: "/images/hotel/building.webp" },
  book: { title: "Book your stay.", line: "Choose your dates and see live rooms and prices.", photo: "/images/hotel/blue-bed.webp" },
  menu: { title: "Our menu.", line: "Swahili, Indian and international dishes. Eat here or order.", photo: "/images/menu/house/breakfast.webp" },
} as const;
type Kind = keyof typeof KINDS;

const W = 1200, H = 630, ARCH_W = 420, ARCH_H = 540;
const GOLD = "#d8c078", INK = "#f4f1e6", GREEN = "#1d2a21";

/** A photo from the site, as a JPEG data URI cut to the card's photo side (Satori does not read WebP). */
async function photoUri(origin: string, path: string, w: number, h: number) {
  try {
    const res = await fetch(new URL(path, origin), { cache: "force-cache" });
    if (!res.ok) return null;
    const jpg = await sharp(Buffer.from(await res.arrayBuffer())).resize(w, h, { fit: "cover", position: "attention" }).jpeg({ quality: 82 }).toBuffer();
    return `data:image/jpeg;base64,${jpg.toString("base64")}`;
  } catch { return null; }
}

async function logoUri(origin: string) {
  try {
    const res = await fetch(new URL("/brand/logo-192.png", origin), { cache: "force-cache" });
    if (!res.ok) return null;
    return `data:image/png;base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch { return null; }
}

/** The site's own fonts (Marcellus, Mulish), only the letters this card uses; none — the default font. */
async function googleFont(family: string, weight: number, text: string) {
  try {
    const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`, { cache: "force-cache" })).text();
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url, { cache: "force-cache" });
    return res.ok ? await res.arrayBuffer() : null;
  } catch { return null; }
}

export async function GET(req: Request, ctx: { params: Promise<{ kind: string }> }) {
  const { kind: raw } = await ctx.params;
  const kind: Kind = raw in KINDS ? (raw as Kind) : "hotel";
  const k = KINDS[kind];
  const origin = new URL(req.url).origin;

  const serifText = `The Grand Villa Hotel${k.title}`;
  const sansText = `${k.line}Makumbusho, Dar es Salaam`;
  const [photo, logo, serif, sans] = await Promise.all([
    photoUri(origin, k.photo, ARCH_W, ARCH_H),
    logoUri(origin),
    googleFont("Marcellus", 400, serifText),
    googleFont("Mulish", 500, sansText),
  ]);
  const fonts = [
    ...(serif ? [{ name: "Marcellus", data: serif, weight: 400 as const, style: "normal" as const }] : []),
    ...(sans ? [{ name: "Mulish", data: sans, weight: 500 as const, style: "normal" as const }] : []),
  ];
  const serifFamily = serif ? "Marcellus" : "serif";
  const sansFamily = sans ? "Mulish" : "sans-serif";

  const png = new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", position: "relative", background: GREEN, fontFamily: sansFamily, color: INK }}>
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- an image inside a generated picture
          <img src={photo} width={ARCH_W} height={ARCH_H} style={{ position: "absolute", right: 70, bottom: 0, width: ARCH_W, height: ARCH_H, objectFit: "cover", borderTopLeftRadius: ARCH_W / 2, borderTopRightRadius: ARCH_W / 2 }} />
        )}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: 680, height: H, padding: "58px 0 60px 72px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {logo && (
              // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- an image inside a generated picture
              <img src={logo} width={92} height={92} style={{ width: 92, height: 92 }} />
            )}
            <div style={{ display: "flex", fontFamily: serifFamily, fontSize: 34, color: GOLD }}>The Grand Villa Hotel</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontFamily: serifFamily, fontSize: 76, lineHeight: 1.08 }}>{k.title}</div>
            <div style={{ display: "flex", marginTop: 24, fontSize: 27, lineHeight: 1.4, color: "rgba(244,241,230,0.8)", maxWidth: 560 }}>{k.line}</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "rgba(244,241,230,0.7)" }}>Makumbusho, Dar es Salaam</div>
        </div>
      </div>
    ),
    { width: W, height: H, fonts },
  );
  // A light JPEG: WhatsApp skips link pictures much over ~300 KB (the PNG is 600–900 KB).
  const jpg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=604800, stale-while-revalidate=86400" },
  });
}
