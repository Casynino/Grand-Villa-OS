import { cn } from "@/lib/utils";
import { typeScale } from "../kit/tokens";

/** The meals of the day, from the CMS (pages.restaurant.meals), as a plain ruled list. */
export function DayTimeline({ items, className }: { items: string[]; className?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className={cn("border-t border-pub-line", className)}>
      {items.map((m) => <li key={m} className={cn(typeScale.item, "border-b border-pub-line py-3")}>{m}</li>)}
    </ul>
  );
}
