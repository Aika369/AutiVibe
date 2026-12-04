/**
 * Gentle, family-only milestones.
 *
 * Design rules (product decision, see docs/COMMUNITY.md § Gamification):
 *  - Badges celebrate what the family did, never how the child "performed".
 *  - Nothing can be lost: no streaks, no expiry, no "you missed a day".
 *  - Nothing is compared: badges are never shown to other families, the
 *    centre or the community, and there are no points or leaderboards.
 *  - Badges are computed from logs, not stored, so they can't drift.
 */
import { getActivity } from "@/content/activities";

export type BadgeId =
  | "first_try"
  | "first_week"
  | "whole_plan"
  | "tries_10"
  | "tries_25"
  | "tries_50"
  | "family_team"
  | "note_writer"
  | "moving_together"
  | "four_weeks";

export const BADGE_ORDER: BadgeId[] = [
  "first_try",
  "first_week",
  "note_writer",
  "whole_plan",
  "family_team",
  "moving_together",
  "tries_10",
  "four_weeks",
  "tries_25",
  "tries_50",
];

export interface BadgeLog {
  planItemId: string;
  activitySlug: string;
  loggedBy: string;
  doneAt: Date;
  note: string | null;
}

export interface BadgeState {
  id: BadgeId;
  earned: boolean;
  earnedAt: Date | null;
}

/** Week key (Monday-based) in Asia/Almaty, UTC+5. */
export function weekKey(d: Date): string {
  const local = new Date(d.getTime() + 5 * 3_600_000);
  const day = (local.getUTCDay() + 6) % 7;
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - day * 86_400_000).toISOString().slice(0, 10);
}

export function computeBadges(logsInput: BadgeLog[], currentPlanItemIds: string[]): BadgeState[] {
  const logs = [...logsInput].sort((a, b) => a.doneAt.getTime() - b.doneAt.getTime());
  const earned = new Map<BadgeId, Date>();
  const mark = (id: BadgeId, at: Date) => {
    if (!earned.has(id)) earned.set(id, at);
  };

  const perWeek = new Map<string, number>();
  const people = new Set<string>();
  const triedItems = new Set<string>();
  const planSet = new Set(currentPlanItemIds);
  let movement = 0;

  logs.forEach((log, i) => {
    const n = i + 1;
    if (n === 1) mark("first_try", log.doneAt);
    if (n === 10) mark("tries_10", log.doneAt);
    if (n === 25) mark("tries_25", log.doneAt);
    if (n === 50) mark("tries_50", log.doneAt);

    const wk = weekKey(log.doneAt);
    perWeek.set(wk, (perWeek.get(wk) ?? 0) + 1);
    if (perWeek.get(wk) === 3) mark("first_week", log.doneAt);
    if (perWeek.size >= 4) mark("four_weeks", log.doneAt);

    people.add(log.loggedBy);
    if (people.size >= 2) mark("family_team", log.doneAt);

    if (log.note && log.note.trim()) mark("note_writer", log.doneAt);

    const level = getActivity(log.activitySlug)?.level;
    if (level === "sensory" || level === "sensorimotor") {
      movement += 1;
      if (movement === 3) mark("moving_together", log.doneAt);
    }

    if (planSet.has(log.planItemId)) {
      triedItems.add(log.planItemId);
      if (planSet.size > 0 && triedItems.size === planSet.size) mark("whole_plan", log.doneAt);
    }
  });

  return BADGE_ORDER.map((id) => ({ id, earned: earned.has(id), earnedAt: earned.get(id) ?? null }));
}

export function newlyEarned(before: BadgeState[], after: BadgeState[]): BadgeId[] {
  const had = new Set(before.filter((b) => b.earned).map((b) => b.id));
  return after.filter((b) => b.earned && !had.has(b.id)).map((b) => b.id);
}
