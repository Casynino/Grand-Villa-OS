import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Buttons with no box (owner, 2026-12-17: no squares around "Book"): words on a line, 44px tall to the finger.
 * primary = the gold line; secondary and glass = a quieter line; text = a quiet link with an arrow.
 * The button that finishes a form or a pop-up (`full`) is a real one, as on JOVA (owner, 2026-12-17): a filled pill; secondary = an outlined pill.
 */
export type ButtonVariant = "primary" | "secondary" | "glass" | "text";
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "group/btn relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-semibold leading-none tracking-[0.01em] " +
  "transition-[background-color,border-color,color,box-shadow,scale] duration-300 ease-pub motion-reduce:transition-none " +
  "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

/** The line under the words is what says "tap me": gold for the main action, faint for the others. */
const LINE = "min-h-11 rounded-sm px-0 text-pub-fg underline decoration-2 underline-offset-[9px] transition-[text-decoration-color] [&>svg]:text-pub-eyebrow";

const VARIANT: Record<ButtonVariant, string> = {
  primary: cn(LINE, "decoration-[#e6a24c] hover:decoration-current"),
  secondary: cn(LINE, "decoration-current/25 hover:decoration-current"),
  glass: cn(LINE, "text-white decoration-white/50 [text-shadow:0_1px_12px_rgb(0_0_0/0.45)] hover:decoration-white"),
  text: "min-h-11 rounded-sm px-0 text-[13px] text-pub-fg hover:text-pub-eyebrow sm:text-sm",
};

const PILL = "w-full min-h-[3.25rem] rounded-full px-6 text-[15px] active:scale-[0.985] ";
const FULL: Partial<Record<ButtonVariant, string>> = {
  primary: PILL + "bg-pub-fg text-[var(--pub-surface)] hover:bg-pub-fg/88",
  secondary: PILL + "border border-pub-fg/30 text-pub-fg hover:border-pub-fg",
};

const SIZE: Record<ButtonSize, string> = {
  sm: "text-sm",
  md: "text-[15px]",
  lg: "text-base",
};

/** Class string for a button look (use the components below when you can). */
export function buttonClass({
  variant = "primary",
  size = "md",
  full = false,
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; full?: boolean; className?: string } = {}) {
  const pill = full && FULL[variant];
  return pill ? cn(BASE, pill, className) : cn(BASE, VARIANT[variant], variant !== "text" && SIZE[size], full && "w-full", className);
}

type Icon = "arrow" | "none" | React.ReactNode;

function Inner({ variant, icon, pill = false, children }: { variant: ButtonVariant; icon: Icon; pill?: boolean; children: React.ReactNode }) {
  const showArrow = pill ? false : icon === "arrow" || (variant === "primary" && icon === "none");
  const custom = icon !== "arrow" && icon !== "none" ? icon : null;
  return (
    <>
      {variant === "text" ? (
        <span
          className={cn(
            "underline decoration-1 underline-offset-[5px] transition-[text-decoration-color] duration-300 ease-pub group-hover/btn:decoration-current group-focus-visible/btn:decoration-current motion-reduce:transition-none",
            // With an arrow the arrow is the cue; without one a faint underline shows it is a link.
            showArrow ? "decoration-transparent" : "decoration-current/30",
          )}
        >
          {children}
        </span>
      ) : (
        <span>{children}</span>
      )}
      {custom}
      {showArrow && (
        <ArrowRight
          aria-hidden="true"
          strokeWidth={1.6}
          className={cn(
            "size-3.5 shrink-0 transition-transform duration-300 ease-pub group-hover/btn:translate-x-0.5 motion-reduce:transition-none",
            variant === "text" && "text-pub-eyebrow",
          )}
        />
      )}
    </>
  );
}

const isExternal = (href: string) => /^(https?:|tel:|mailto:|sms:)/.test(href);

/**
 * A link that looks like a button. Internal paths use next/link; http/tel/mailto use <a>.
 * icon: "arrow" (default for the text variant), "none" (default otherwise) or any node.
 */
export function LinkButton({
  href,
  variant = "primary",
  size = "md",
  icon,
  full = false,
  className,
  children,
  ...rest
}: {
  href: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: Icon;
  full?: boolean;
  className?: string;
  children: React.ReactNode;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "className" | "children">) {
  const cls = buttonClass({ variant, size, full, className });
  const inner = <Inner variant={variant} pill={full} icon={icon ?? (variant === "text" ? "arrow" : "none")}>{children}</Inner>;
  if (isExternal(href)) {
    return (
      <a href={href} className={cls} {...rest}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {inner}
    </Link>
  );
}

/** The quiet text link: small, sentence case, a small gold arrow, underline on hover. */
export function TextLink(props: Omit<React.ComponentProps<typeof LinkButton>, "variant" | "size" | "full">) {
  return <LinkButton {...props} variant="text" />;
}

/** A real <button> with the same looks (forms, dialogs, toggles). */
export function Button({
  variant = "primary",
  size = "md",
  icon = "none",
  full = false,
  type = "button",
  className,
  children,
  ...rest
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: Icon;
  full?: boolean;
  className?: string;
  children: React.ReactNode;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children">) {
  return (
    <button type={type} className={buttonClass({ variant, size, full, className })} {...rest}>
      <Inner variant={variant} icon={icon} pill={full}>{children}</Inner>
    </button>
  );
}

/** The one button of the opening picture: a light pill (owner, 2026-12-17). */
export const filmPill = "inline-flex min-h-[3.25rem] items-center justify-center rounded-full bg-[#f4efe6] px-8 text-base font-semibold text-[#10172a] transition-[background-color,scale] duration-200 hover:bg-white active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold motion-reduce:transition-none";

/** The quiet way to act over the film: white words on a thin gold line, with an arrow. */
export const lineLink = "group/btn inline-flex min-h-11 items-center gap-2.5 text-[15px] font-medium text-white [text-shadow:0_1px_12px_rgb(0_0_0/0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold [&>span]:border-b [&>span]:border-[#ffc979]/80 [&>span]:pb-1.5 [&>span]:transition-colors hover:[&>span]:border-white [&_svg]:size-4 [&_svg]:shrink-0";

/** A row of calls to action: wraps on small phones, a primary button sits next to a text link. */
export function Actions({ align = "start", className, children }: { align?: "start" | "center"; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-6 gap-y-3", align === "center" && "justify-center", className)}>
      {children}
    </div>
  );
}
