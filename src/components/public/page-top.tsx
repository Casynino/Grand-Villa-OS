import { cn } from "@/lib/utils";
import { containers, typeScale } from "./kit/tokens";

/** The first words of an inner page: its name set large, a sentence and the way on beside it. */
export function PageTop({ id, title, children, className }: { id: string; title: React.ReactNode; children?: React.ReactNode; className?: string }) {
  return (
    <header className={cn(containers.page, "grid gap-5 pb-7 pt-[calc(var(--pub-header-h)+2rem)] text-pub-fg lg:grid-cols-12 lg:items-end lg:gap-12 lg:pb-10 lg:pt-[calc(var(--pub-header-h)+3.25rem)]", className)}>
      <h1 id={id} className={cn(typeScale.display, "text-balance text-[clamp(2.125rem,1.4rem+2.9vw,3.875rem)]! leading-[1.04]! lg:col-span-7")}>{title}</h1>
      {children && <div className="lg:col-span-5 lg:pb-2">{children}</div>}
    </header>
  );
}

/** The quiet end of an inner page: a few words and one button, in the middle. */
export function PageEnd({ id, title, body, children }: { id: string; title: React.ReactNode; body?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={cn(containers.page, "flex flex-col items-center pb-20 pt-16 text-center text-pub-fg sm:pb-28 sm:pt-20 lg:pb-32 lg:pt-28")}>
      <h2 id={id} className={typeScale.heading}>{title}</h2>
      {body && <p className={cn(typeScale.body, "mt-3 max-w-[28rem] text-pub-muted")}>{body}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">{children}</div>
    </section>
  );
}
