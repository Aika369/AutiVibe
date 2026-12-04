import { and, desc, eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { activityLogs, planItems, plans } from "@/db/schema";
import { computeBadges, type BadgeState } from "./badges";

export async function currentPlanItemIds(db: Db, childId: string): Promise<string[]> {
  const [plan] = await db
    .select({ id: plans.id })
    .from(plans)
    .where(and(eq(plans.childId, childId), eq(plans.status, "sent")))
    .orderBy(desc(plans.approvedAt))
    .limit(1);
  if (!plan) return [];
  const items = await db.select({ id: planItems.id }).from(planItems).where(eq(planItems.planId, plan.id));
  return items.map((i) => i.id);
}

export async function loadBadges(db: Db, childId: string): Promise<BadgeState[]> {
  const logs = await db
    .select({
      planItemId: activityLogs.planItemId,
      activitySlug: planItems.activitySlug,
      loggedBy: activityLogs.loggedBy,
      doneAt: activityLogs.doneAt,
      note: activityLogs.note,
    })
    .from(activityLogs)
    .innerJoin(planItems, eq(planItems.id, activityLogs.planItemId))
    .where(eq(activityLogs.childId, childId));
  return computeBadges(logs, await currentPlanItemIds(db, childId));
}
