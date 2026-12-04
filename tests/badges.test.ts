import { describe, expect, it } from "vitest";
import { computeBadges, newlyEarned, type BadgeLog } from "@/lib/badges";

const d = (iso: string) => new Date(iso);
const log = (over: Partial<BadgeLog>): BadgeLog => ({ planItemId: "i1", activitySlug: "pause-and-wait", loggedBy: "mum", doneAt: d("2026-11-02T14:00:00Z"), note: null, ...over });
const earned = (logs: BadgeLog[], plan: string[] = ["i1", "i2"]) => new Set(computeBadges(logs, plan).filter((b) => b.earned).map((b) => b.id));

describe("family badges", () => {
  it("first try, then a week with three tries", () => {
    expect(earned([log({})])).toEqual(new Set(["first_try"]));
    const week = [log({ doneAt: d("2026-11-02T14:00:00Z") }), log({ doneAt: d("2026-11-03T14:00:00Z") }), log({ doneAt: d("2026-11-05T14:00:00Z") })];
    expect(earned(week).has("first_week")).toBe(true);
  });

  it("counts the whole family and the whole plan", () => {
    const b = earned([log({ loggedBy: "mum", planItemId: "i1" }), log({ loggedBy: "dad", planItemId: "i2" })]);
    expect(b.has("family_team")).toBe(true);
    expect(b.has("whole_plan")).toBe(true);
  });

  it("rewards movement activities and notes", () => {
    const b = earned([1, 2, 3].map((i) => log({ activitySlug: "animal-walks", doneAt: d(`2026-11-0${i}T10:00:00Z`), note: i === 1 ? "понравилось" : null })));
    expect(b.has("moving_together")).toBe(true);
    expect(b.has("note_writer")).toBe(true);
  });

  it("never takes a badge away (no streaks): a long gap changes nothing", () => {
    const before = computeBadges([log({}), log({ loggedBy: "dad" })], ["i1"]);
    const after = computeBadges([log({}), log({ loggedBy: "dad" }), log({ doneAt: d("2027-03-01T10:00:00Z") })], ["i1"]);
    for (const b of before.filter((x) => x.earned)) expect(after.find((x) => x.id === b.id)?.earned).toBe(true);
    expect(newlyEarned(before, after)).toEqual([]);
  });
});
