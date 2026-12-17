import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/server/auth";
import { getT } from "@/i18n/server";
import { PageHeader } from "@/components/staff/page-header";
import { PracticeButtons } from "./buttons";
import { canUsePracticeData } from "./who";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getT())("Practice data") };
}
export const dynamic = "force-dynamic";
// Adding a whole practice day writes a few thousand rows: give it time.
export const maxDuration = 300;

/** The Owner's (and the Developer's) switch for the practice hotel day on this system (see ./actions.ts). */
export default async function PracticeDataPage() {
  const current = await getCurrentUser();
  if (!current) redirect("/staff/login");
  if (!canUsePracticeData(current)) redirect("/staff/forbidden");
  const t = await getT();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title={t("Practice data")} description={t("A practice hotel day so the system can be shown working: guests checked in, arriving and leaving, paid in cash or Lipa, some still owing, restaurant orders and a week of money.")} />
      <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
        <li>{t("Every practice guest's name ends in (test), so staff can tell them apart.")}</li>
        <li>{t("Practice money shows in income and reports until it is removed.")}</li>
        <li>{t("Remove practice data takes away only the practice records — real guests and real payments stay.")}</li>
      </ul>
      <PracticeButtons />
    </div>
  );
}
