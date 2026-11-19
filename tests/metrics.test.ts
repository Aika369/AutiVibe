import { describe, expect, it } from "vitest";
import { computeCentreMetrics, median } from "@/lib/metrics";

const NOW = new Date("2026-11-18T12:00:00Z");
const daysAgo = (d: number, h = 0) => new Date(NOW.getTime() - d * 86_400_000 + h * 3_600_000);

describe("centre metrics", () => {
  it("median", () => {
    expect(median([])).toBeNull();
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 2, 3])).toBe(2.5);
  });

  it("computes activation, engagement, retention and response time as documented", () => {
    const children = [
      { id: "a", status: "active", activatedAt: daysAgo(90) }, // practises steadily
      { id: "b", status: "active", activatedAt: daysAgo(30) }, // never practised
      { id: "c", status: "active", activatedAt: daysAgo(3) },  // too new to judge activation
      { id: "d", status: "awaiting_consent", activatedAt: null },
    ];
    const logs = [
      { childId: "a", doneAt: daysAgo(89) },
      ...Array.from({ length: 13 }, (_, w) => ({ childId: "a", doneAt: daysAgo(90 - 7 * w - 2) })),
      { childId: "a", doneAt: daysAgo(1) },
      { childId: "c", doneAt: daysAgo(2) },
    ];
    const messages = [
      { childId: "a", authorSide: "family" as const, createdAt: daysAgo(5) },
      { childId: "a", authorSide: "specialist" as const, createdAt: daysAgo(5, 10) },
      { childId: "b", authorSide: "family" as const, createdAt: daysAgo(3) },
    ];
    const m = computeCentreMetrics({ children, logs, messages }, NOW);
    expect(m.activeChildren).toBe(3);
    expect(m.awaitingConsent).toBe(1);
    expect(m.activationRate).toBe(0.5); // a yes, b no, c not judged
    expect(m.weeklyEngagement).toBeCloseTo(2 / 3);
    expect(m.retention4w).toBe(0.5); // a active in week 4, b not
    expect(m.retention12w).toBe(1); // only a is old enough
    expect(m.medianResponseHours).toBe(10);
    expect(m.familyMessagesWaitingOver24h).toBe(1);
  });
});
