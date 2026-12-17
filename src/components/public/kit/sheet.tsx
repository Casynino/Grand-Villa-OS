import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";

/**
 * One shape for every pop-up of the public site (a dish, your order, who is ordering, the room search): a bottom sheet with round
 * shoulders and a small handle on phones, a round-cornered card in the middle from 640px. Put data-tone="paper" on the dialog with it.
 */
export const SHEET =
  "m-auto w-full overflow-hidden border-0 bg-pub-raised p-0 text-pub-fg shadow-[0_40px_120px_-30px_rgb(0_0_0/0.75)] backdrop:bg-black/55 " +
  "in-data-[pub-theme=dark]:bg-[#1a1516] in-data-[pub-theme=dark]:[--pub-field:rgb(255_255_255/0.05)]! max-sm:mb-0 max-sm:mt-auto max-sm:max-w-none max-sm:rounded-t-[28px] sm:rounded-[28px] " +
  "open:animate-in open:fade-in-0 max-sm:open:slide-in-from-bottom-10 sm:open:zoom-in-95 motion-reduce:open:animate-none";

export function SheetHandle() {
  return <span aria-hidden="true" className="mx-auto mt-3 block h-1 w-11 shrink-0 rounded-full bg-pub-fg/15 sm:hidden" />;
}

export function SheetClose({ onClick, autoFocus, className }: { onClick: () => void; autoFocus?: boolean; className?: string }) {
  const t = useT();
  return (
    <button type="button" onClick={onClick} autoFocus={autoFocus} aria-label={t("Close")}
      className={cn("-mr-2.5 -mt-2 grid size-11 shrink-0 place-items-center rounded-full text-pub-muted transition-colors duration-200 hover:bg-pub-fg/[0.06] hover:text-pub-fg focus-visible:outline-2 focus-visible:outline-gold motion-reduce:transition-none", className)}>
      <X className="size-[1.375rem]" strokeWidth={1.5} aria-hidden="true" />
    </button>
  );
}
