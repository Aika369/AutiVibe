import { describe, expect, it } from "vitest";
import { templateNarrative, type PracticeFacts } from "@/ai/features/summary";
import { screenOutput } from "@/ai/guardrails";

const facts: PracticeFacts = {
  periodDays: 14,
  totalDone: 11,
  daysWithPractice: 9,
  lastPracticeDaysAgo: 0,
  items: [
    { activitySlug: "a", title: "Пауза и ожидание", targetPerWeek: 3, done: 5, wentWell: 4, mixed: 1, hard: 0 },
    { activitySlug: "b", title: "Покажи рукой", targetPerWeek: 3, done: 2, wentWell: 0, mixed: 0, hard: 2 },
  ],
  familyNotes: ["Получилось!"],
  familyMessagesInPeriod: 1,
};

describe("template narrative", () => {
  it("uses correct Russian plurals", () => {
    const text = templateNarrative(facts, "ru");
    expect(text).toContain("14 дней");
    expect(text).toContain("11 занятий");
    expect(text).toContain("9 разных дней");
    expect(text).toContain("1 заметку");
    expect(text).toContain("«Покажи рукой»: 2 раза");
  });
  it("never trips its own output guardrails, in any language", () => {
    for (const l of ["ru", "kk", "en"] as const) {
      expect(screenOutput(templateNarrative(facts, l), "progress_summary").categories).toEqual([]);
      expect(screenOutput(templateNarrative({ ...facts, totalDone: 0, items: [], familyNotes: [] }, l), "progress_summary").categories).toEqual([]);
    }
  });
});
