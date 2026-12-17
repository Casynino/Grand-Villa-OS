"use client";

import { useState } from "react";
import { toast } from "sonner";
import { toJpeg, toPng } from "html-to-image";
import { Download, ExternalLink, Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { NETWORK_MARKS } from "@/components/payments/networks";
import { useT } from "@/i18n/client";

/**
 * A room / the meeting room / the public menu card — or a restaurant place: a table, the counter, the main restaurant QR —
 * or a Hotel booking QR ("Scan to book your stay"; its place, e.g. Entrance, stays off the card) — or a room's Spin to Win
 * card (gifts for the guest checked in to that room; nothing to pay, so no "We accept" line).
 */
export type Printable = { id: string; kind: "room" | "meeting" | "public" | "table" | "counter" | "restaurant" | "booking" | "spin"; title: string; url: string; qr: string; table?: string; area?: string };

/** A card as a sharp JPEG, whatever size it is shown at (≈1240 px wide ≈ A6 at 300 dpi). The background colour is the
 * card's own paper colour. */
export function snapQrCard(node: HTMLElement) {
  return toJpeg(node, { pixelRatio: 1240 / Math.max(1, node.offsetWidth), quality: 0.95, cacheBust: true, backgroundColor: "#f8f6f3" });
}
/** The same card as a PNG (sharp edges for print shops and social media). */
export function snapQrCardPng(node: HTMLElement) {
  return toPng(node, { pixelRatio: 1240 / Math.max(1, node.offsetWidth), cacheBust: true, backgroundColor: "#f8f6f3" });
}
export function saveFile(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
}

/**
 * One card with its buttons — in a room's window, on the room page, in the restaurant:
 * download it (image), print it (opens the print sheet), see what a scan shows.
 */
export function QrPreview({ card, hotel, phone, printHref, fileName, className }: {
  card: Printable; hotel: string; phone: string | null; printHref: string; fileName: string; className?: string;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const download = async () => {
    const node = document.getElementById(`qr-${card.id}`);
    if (!node) return;
    setBusy(true);
    try { saveFile(await snapQrCard(node), `${fileName}.jpg`); } catch { toast.error(t("Could not make the image — try again.")); } finally { setBusy(false); }
  };
  return (
    <div className={cn("@container", className)}>
    <div className="flex flex-col items-center gap-3 @[30rem]:flex-row @[30rem]:items-start">
      <div className="w-[220px] shrink-0"><QrPrintCard card={card} hotel={hotel} phone={phone} /></div>
      <div className="w-full min-w-0 space-y-2 text-center @[30rem]:text-left">
        <p className="text-sm text-muted-foreground">{card.kind === "public"
          ? t("Put it on restaurant tables, the bar and reception — anyone can order (dine in, takeaway, pickup).")
          : card.kind === "booking"
            ? t("Put it at reception, the entrance, in rooms and on flyers — guests see our rooms, pick their dates, book and pay.")
            : t("Put it in the room. Anyone who scans it sees the room and the menu; the guest staying here types their 4-digit stay code to order to the room and see their bill.")}</p>
        <div className="flex flex-wrap justify-center gap-2 @[30rem]:justify-start">
          <Button size="sm" disabled={busy} onClick={download}>{busy ? <Loader2 className="animate-spin" /> : <Download />}{t("Download")}</Button>
          <a href={printHref} target="_blank" rel="noopener" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted"><Printer className="size-4" />{t("Print")}</a>
          <a href={card.kind === "public" || card.kind === "booking" ? card.url : `${card.url}?view=guest`} target="_blank" rel="noopener" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium hover:bg-muted"><ExternalLink className="size-4" />{t("See what guests see")}</a>
        </div>
      </div>
    </div>
    </div>
  );
}

/**
 * The printed card: ivory paper, a deep-green foot. The hotel's crest and name, the place in big serif type, one short
 * line, the QR large and alone, and one line on how to scan. A room's card says the stay code is needed to order to the
 * room. Every size follows the card's width (cqw), so screen, print and download are the same picture.
 */
export function QrPrintCard({ card, hotel }: { card: Printable; hotel: string; phone?: string | null }) {
  const t = useT();
  const c = cardCopy(card);
  const needsCode = card.kind === "room" || card.kind === "spin";
  return (
    <article id={`qr-${card.id}`} className="@container relative flex aspect-[105/148] w-full flex-col overflow-hidden bg-[#f8f6f3] text-center text-[#141c2f] ring-1 ring-[#141c2f]/15 [print-color-adjust:exact] print:ring-0">
      <div className="flex items-center justify-center gap-[2.2cqw] px-[8cqw] pt-[6.5cqw]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/logo-192.png" alt="" className="size-[9.5cqw] rounded-full" />
        <p className="font-display text-[4.2cqw] font-semibold leading-tight">{hotel}</p>
      </div>

      <div className="px-[8cqw] pt-[4.5cqw]">
        {c.eyebrow && <p className="mb-[1cqw] text-[3cqw] font-semibold text-[#784b15]">{c.eyebrow}</p>}
        <p className="font-display font-semibold leading-[1] lining-nums [overflow-wrap:anywhere]" style={{ fontSize: `${titleSize(c.title)}cqw` }}>{c.title}</p>
      </div>

      <div className="relative mx-auto my-auto w-[68cqw] rounded-[3cqw] bg-white p-[3.5cqw] ring-[0.25cqw] ring-[#141c2f]/25">
        <span className="block aspect-square w-full [&_path[stroke]]:stroke-[#0c111b] [&_svg]:size-full" dangerouslySetInnerHTML={{ __html: card.qr }} />
        <span className="absolute left-1/2 top-1/2 grid size-[11cqw] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white p-[0.8cqw]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/logo-192.png" alt="" className="size-full rounded-full" />
        </span>
      </div>

      <div className="bg-[#141c2f] px-[6cqw] pb-[5cqw] pt-[4.5cqw] text-white">
        <p className="font-display text-[6cqw] font-semibold leading-none text-[#f3c37a]">{c.call}</p>
        <p className="mt-[1.8cqw] text-[2.9cqw] leading-snug text-white/85">
          {t("Open your phone camera and point it here")}{needsCode ? `. ${t("Have your 4-digit stay code ready.")}` : ""}
        </p>
        {card.kind !== "spin" && (
          <p className="mt-[2.2cqw] text-[2.5cqw] text-white/70">{t("We accept")}: {NETWORK_MARKS.map((m) => m.label).join(" · ")}</p>
        )}
      </div>
    </article>
  );
}

/** Title size (cqw): big for "Room 101", smaller as the words get longer — never touching the edge. */
function titleSize(title: string) {
  const n = title.length;
  return n <= 8 ? 15 : n <= 12 ? 12 : n <= 17 ? 9 : 7.5;
}

/** Few words: the place in big type, one short line — and, for tables and the counter, where it is. */
function cardCopy(card: Printable): { eyebrow: string | null; title: string; call: string } {
  switch (card.kind) {
    case "booking": return { eyebrow: null, title: "Book your stay", call: "Scan to book" };
    case "spin": return { eyebrow: `Room ${card.title}`, title: "Spin to Win", call: "Scan to spin" };
    case "room": return { eyebrow: null, title: `Room ${card.title}`, call: "Scan to order" };
    case "meeting": return { eyebrow: null, title: "Meeting Room", call: "Scan to order" };
    case "table": return { eyebrow: card.area ?? null, title: card.title, call: "Scan to order" };
    case "counter": return { eyebrow: card.area ?? null, title: card.title, call: "Scan to order" };
    case "restaurant": return { eyebrow: null, title: "Restaurant & Bar", call: "Scan for the menu" };
    default: return { eyebrow: card.table ?? null, title: "Our Menu", call: "Scan to order" };
  }
}
