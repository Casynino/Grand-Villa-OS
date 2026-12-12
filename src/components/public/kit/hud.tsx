import { cn } from "@/lib/utils";

/** Approximate centre of Makumbusho (weather only) and the place line pages print. */
export const HOTEL_COORDS = { lat: -6.778, lon: 39.246, label: "Makumbusho · Dar es Salaam" } as const;

/** A small quiet line of facts beside a heading. `live` adds a green dot. (`tick` is kept for old callers.) */
export function HudLabel({
  as: Tag = "span",
  live = false,
  className,
  children,
}: {
  as?: "span" | "p" | "div" | "li";
  live?: boolean;
  tick?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Tag className={cn("inline-flex items-center gap-2 text-[13px] leading-snug text-pub-muted sm:text-sm", className)}>
      {live && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-emerald-600" />}
      <span className="min-w-0">{children}</span>
    </Tag>
  );
}

/** The name of a band, above its heading. */
export function SectionIndex({ label, className }: { index?: string | number; label: React.ReactNode; aside?: React.ReactNode; className?: string }) {
  return <p className={cn("text-sm font-semibold text-pub-eyebrow", className)}>{label}</p>;
}

/** A picture or panel with an optional caption line under it. */
export function HudFrame({
  label,
  labelEnd,
  className,
  frameClassName,
  children,
}: {
  offset?: "none" | "sm" | "md";
  size?: "sm" | "md" | "lg";
  label?: React.ReactNode;
  labelEnd?: React.ReactNode;
  className?: string;
  frameClassName?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <div className={cn("relative", frameClassName)}>{children}</div>
      {(label || labelEnd) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          {label ? <HudLabel>{label}</HudLabel> : <span />}
          {labelEnd && <HudLabel>{labelEnd}</HudLabel>}
        </div>
      )}
    </div>
  );
}

const PAD = { none: "", sm: "p-4 sm:p-5", md: "p-5 sm:p-7", lg: "p-6 sm:p-9" } as const;
const ROUND = { none: "", md: "rounded-md", lg: "rounded-md", full: "rounded-full" } as const;

/** A solid panel: villa green, or white on paper (`variant="paper"`). */
export function GlassPanel({
  as: Tag = "div",
  variant = "smoke",
  padding = "md",
  rounded = "md",
  spotlight = false,
  className,
  children,
  ...rest
}: {
  as?: "div" | "section" | "aside" | "article" | "figure" | "form" | "li";
  /** "dense" = smoke at ~80%: long text or small labels over a bright photo. */
  variant?: "smoke" | "dense" | "clear" | "paper";
  padding?: keyof typeof PAD;
  rounded?: keyof typeof ROUND;
  spotlight?: boolean;
  className?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">) {
  return (
    <Tag
      data-tone={variant === "paper" ? "paper" : "night"}
      data-glass={variant === "smoke" ? undefined : variant}
      data-spotlight={spotlight ? "border" : undefined}
      className={cn("pub-glass text-pub-fg", PAD[padding], ROUND[rounded], className)}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/**
 * A block lit by the cursor on desktop (fine pointers; nothing on touch). "glow" washes a soft
 * gold light under the cursor; "border" lights the 1px edge. Add `data-spotlight` to any element
 * yourself if you would rather not wrap (it uses that element's ::before and needs `position`).
 */
export function Spotlight({
  as: Tag = "div",
  variant = "glow",
  className,
  children,
  ...rest
}: {
  as?: "div" | "li" | "article" | "section";
  variant?: "glow" | "border";
  className?: string;
  children: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, "className" | "children">) {
  return (
    <Tag data-spotlight={variant === "border" ? "border" : ""} className={className} {...rest}>
      {children}
    </Tag>
  );
}
