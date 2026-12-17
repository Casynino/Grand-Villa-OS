"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/server/db";
import { audit } from "@/server/audit";
import { getCurrentUser, requestMeta } from "@/server/auth";
import { AppError, runAction, type ActionResult } from "@/server/errors";
import { msg } from "@/i18n/msg";
import { addPracticeData, allowLiveOnce, removePracticeData } from "../../../../../../scripts/test-scenario";
import { canUsePracticeData } from "./who";

/** Only the Owner or the Developer, each signed in as themselves — checked here again, on the server. */
async function allowed() {
  const user = await getCurrentUser();
  if (!canUsePracticeData(user)) throw new AppError(msg("Only the Owner or the Developer can add or remove practice data."), "FORBIDDEN");
  return user!;
}

/**
 * PRACTICE DATA ON THE LIVE SYSTEM (owner, 2026-12-17): a practice hotel day — guests checked in, arriving and leaving, paid in cash or
 * Lipa, some still owing, restaurant orders, a week of money — so the boss sees the system working. Every practice record is marked
 * (names end in "(test)", phones +255 700 900…, "[TEST SCENARIO]" in notes) and "Remove practice data" takes exactly those away.
 */
export async function practiceDataAction(mode: "add" | "remove"): Promise<ActionResult<null>> {
  return runAction(async () => {
    const user = await allowed();
    allowLiveOnce();
    if (mode === "add") await addPracticeData(); else await removePracticeData();
    const { ipAddress } = await requestMeta();
    await audit(db, { userId: user.id, label: user.fullName, ipAddress }, { action: mode === "add" ? "practice_data.added" : "practice_data.removed", entityType: "PracticeData", entityId: "practice", after: { mode } });
    revalidatePath("/staff", "layout");
    return null;
  }, mode === "add" ? msg("Practice data added.") : msg("Practice data removed."));
}
