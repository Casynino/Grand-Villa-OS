import type { CurrentUser } from "@/server/auth";

/** Practice data on the live system is the Owner's or the Developer's call, each on their own account (not while working as someone). */
export function canUsePracticeData(user: CurrentUser | null | undefined): boolean {
  if (!user || user.workAs) return false;
  if (user.actorType === "DEVELOPER") return user.permissions.has("developer.access");
  return user.roleCode === "OWNER";
}
