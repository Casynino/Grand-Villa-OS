import { msg } from "@/i18n/msg";

/** Labels and badge tones for booking-request statuses (shared by server & client components). */
export const BOOKING_REQUEST_STATUS: Record<string, { label: string; className: string }> = {
  NEW: { label: msg("New"), className: "bg-[oklch(0.8_0.14_80)] text-[oklch(0.25_0.05_70)]" },
  REVIEWING: { label: msg("Reviewing"), className: "bg-sky-100 text-sky-900" },
  CONTACTED: { label: msg("Contacted"), className: "bg-violet-100 text-violet-900" },
  CONFIRMED: { label: msg("Confirmed"), className: "bg-emerald-100 text-emerald-900" },
  CONVERTED: { label: msg("Converted to reservation"), className: "bg-emerald-700 text-white" },
  REJECTED: { label: msg("Rejected"), className: "bg-red-100 text-red-900" },
  CANCELLED: { label: msg("Cancelled"), className: "bg-muted text-muted-foreground" },
};

export const MANUAL_REQUEST_SOURCES = [["WHATSAPP", "WhatsApp"], ["PHONE", msg("Phone")], ["INSTAGRAM", "Instagram"], ["DIRECT", msg("Direct / email")], ["OTHER", msg("Other")]] as const;
