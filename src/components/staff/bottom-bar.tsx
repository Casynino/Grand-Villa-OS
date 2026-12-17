"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Armchair, Banknote, BarChart3, BedDouble, Boxes, CalendarDays, CirclePlus, ClipboardCheck, ClipboardList, Clock, History, Home, Inbox, Receipt, ScrollText, Search,
  ShieldCheck, Wallet,
} from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { GlassSidebar, type SidebarProps } from "./glass-sidebar";
import { usePhoneMenu } from "./phone-menu";
import { useT } from "@/i18n/client";
import { msg } from "@/i18n/msg";

/**
 * The last places of the bar, filled from the pages this person really has in their own menu (already cut to their rights), first match first.
 * The menu itself opens from the burger at the top only, never from down here (Nino, 2026-12-17).
 */
const MORE = [
  { href: "/staff/rooms", icon: BedDouble, label: msg("Rooms") },
  { href: "/staff/restaurant/pos", icon: CirclePlus, label: msg("Sell") },
  { href: "/staff/restaurant/tables", icon: Armchair, label: msg("Tables") },
  { href: "/staff/restaurant/history", icon: History, label: msg("History") },
  { href: "/staff/finance", icon: Wallet, label: msg("Finance") },
  { href: "/staff/payments", icon: Banknote, label: msg("Income") },
  { href: "/staff/expenses", icon: Receipt, label: msg("Expenses") },
  { href: "/staff/procurement", icon: ClipboardCheck, label: msg("Procurement") },
  { href: "/staff/stock-requests", icon: ClipboardList, label: msg("Purchases") },
  { href: "/staff/inventory", icon: Boxes, label: msg("Inventory") },
  { href: "/staff/shifts/all", icon: Clock, label: msg("Shifts") },
] as const;
const PLACES = 5;

/** Phone navigation: a flat bottom tab bar (Home · Find · Bookings · Online · Rooms, or the person's own pages). */
export function StaffBottomBar({ home, sidebar, requests, canBook, user, console: consoleMode = false }: {
  home: string; requests: number; canBook: boolean;
  /** The side menu, drawn in the drawer. */
  sidebar: SidebarProps;
  user: {
    name: string; role: string;
    /** A Developer account — the menu says so too. */
    developer?: boolean;
    /** The Developer is working as this person (name / role are theirs) — the menu says so, and the card is not a link to an account page that is not the Developer's. */
    workAs?: boolean;
  };
  /** The Developer's own console (not working as anyone): the tabs are the console's pages, not the hotel's. */
  console?: boolean;
}) {
  const pathname = usePathname();
  const { open, setOpen } = usePhoneMenu();
  const t = useT();
  const mine = new Set(sidebar.sections.flatMap((s) => s.items.map((i) => i.href)));
  const base = consoleMode
    ? [
      { href: home, label: t("Home"), icon: Home, exact: true },
      { href: "/staff/developer/audit", label: t.ctx("nav", "Audit"), icon: ScrollText },
      { href: "/staff/developer/business", label: t.ctx("nav", "Business"), icon: BarChart3 },
      { href: "/staff/developer/access", label: t.ctx("nav", "Access"), icon: ShieldCheck },
    ]
    : [
      { href: home, label: t("Home"), icon: Home, exact: true },
      { href: "/staff/search", label: t("Find"), icon: Search },
      ...(canBook ? [{ href: "/staff/reservations", label: t("Bookings"), icon: CalendarDays }, { href: "/staff/booking-requests", label: t.ctx("nav", "Online"), icon: Inbox, badge: requests }] : []),
    ];
  const tabs = consoleMode ? base : [
    ...base,
    ...MORE.filter((m) => m.href !== home && mine.has(m.href)).slice(0, PLACES - base.length).map((m) => ({ href: m.href, label: t.ctx("nav", m.label), icon: m.icon })),
  ];
  // Only the closest page is lit (Find, Tables… sit under other pages' addresses).
  const here = tabs.filter((x) => ("exact" in x ? pathname === x.href : pathname === x.href || pathname.startsWith(`${x.href}/`))).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const tab = "relative flex flex-1 flex-col items-center gap-1 pb-1 pt-2.5 text-[11px] font-medium";
  return (
    <nav aria-label={t("Quick navigation")} className="fixed inset-x-0 bottom-0 z-40 print:hidden border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur-xl lg:hidden">
      <div className="flex">
        {tabs.map((tb) => {
          const active = tb.href === here;
          const I = tb.icon;
          return (
            <Link key={tb.href} href={tb.href} aria-current={active ? "page" : undefined} className={cn(tab, active ? "text-[oklch(0.55_0.11_75)] dark:text-gold" : "text-muted-foreground")}>
              {active && <span className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-[oklch(0.72_0.12_80)]" />}
              <I className="size-5" />
              {tb.label}
              {"badge" in tb && tb.badge ? <span className="absolute left-1/2 top-1.5 ml-2 grid min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">{tb.badge}</span> : null}
            </Link>
          );
        })}
        <Sheet open={open} onOpenChange={setOpen}>
          {/* The drawer is only a frame (as in the owner's Target console): the glass panel inside it is the side menu, with its own round close button. */}
          <SheetContent side="left" showCloseButton={false} initialFocus={false}
            className="flex h-[100dvh] flex-col gap-0 border-0 bg-transparent pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-0 pt-[max(0.75rem,env(safe-area-inset-top))] text-foreground shadow-none data-[side=left]:w-[16.5rem] data-[side=left]:max-w-[84vw] data-[side=left]:sm:w-[19rem]">
            <SheetTitle className="sr-only">{t("Staff navigation")}</SheetTitle>
            {user.developer && user.workAs && <p className="mx-0 mb-2 rounded-xl bg-fuchsia-700 px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-white">{t("DEVELOPER MODE — you are working as {name} ({role})", { name: user.name, role: t(user.role) })}</p>}
            <div className="min-h-0 flex-1"><GlassSidebar mode="sheet" sidebar={sidebar} onNavigate={() => setOpen(false)} onClose={() => setOpen(false)} /></div>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
