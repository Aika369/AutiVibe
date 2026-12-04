import { describe, expect, it } from "vitest";
import { ACTIVITIES } from "@/content/activities";
import { PYRAMID } from "@/content/pyramid";
import { GROUPS } from "@/content/community-groups";
import { DAILY_WORDS } from "@/content/daily-words";
import { BADGE_ORDER } from "@/lib/badges";
import { t, type MessageKey } from "@/lib/i18n";
import { screenOutput } from "@/ai/guardrails";

const LOCALES = ["ru", "kk", "en"] as const;

describe("pyramid and activity library", () => {
  it("every activity has a valid level and full RU/KK/EN text", () => {
    const ids = new Set(PYRAMID.map((l) => l.id));
    for (const a of ACTIVITIES) {
      expect(ids.has(a.level), a.slug).toBe(true);
      for (const l of LOCALES) {
        expect(a.title[l], `${a.slug} ${l}`).toBeTruthy();
        expect(a.steps[l].length, `${a.slug} ${l}`).toBeGreaterThan(1);
      }
    }
  });

  it("offers no home activities at the primitive-reflex level", () => {
    expect(ACTIVITIES.filter((a) => a.level === "reflexes")).toEqual([]);
    expect(PYRAMID.find((l) => l.id === "reflexes")?.homeActivities).toBe(false);
  });

  it("has activities at every level that offers them", () => {
    for (const l of PYRAMID.filter((x) => x.homeActivities)) {
      expect(ACTIVITIES.some((a) => a.level === l.id), l.id).toBe(true);
    }
  });

  it("slugs are unique", () => {
    expect(new Set(ACTIVITIES.map((a) => a.slug)).size).toBe(ACTIVITIES.length);
  });

  it("no family-facing content uses cure or dose language", () => {
    const texts = [
      ...ACTIVITIES.flatMap((a) => LOCALES.flatMap((l) => [a.title[l], a.why[l], a.easier[l], ...a.steps[l]])),
      ...DAILY_WORDS.flatMap((w) => LOCALES.map((l) => w[l])),
    ];
    for (const text of texts) expect(screenOutput(text, "draft_plan").categories, text).toEqual([]);
  });
});

describe("interface strings used with dynamic keys exist in all languages", () => {
  const keys: string[] = [
    ...BADGE_ORDER.flatMap((b) => [`badge.${b}.title`, `badge.${b}.body`]),
    ...PYRAMID.map((l) => `level.${l.id}`),
    ...["topic", "age", "city"].map((k) => `c.groups.${k}`),
    ...["risk_of_harm", "unproven_treatment", "cure_claim", "dose", "story_review"].flatMap((r) => [`c.held.${r}`, `mod.reason.${r}`]),
    ...["unsafe_advice", "harassment", "spam", "selling", "privacy", "other"].map((r) => `c.reason.${r}`),
    ...["self", "no_profile", "professional", "not_accepting", "blocked", "suspended"].map((r) => `c.dm.${r}`),
    ...["none", "pending", "approved", "declined"].map((s) => `c.mentor.status.${s}`),
    ...[1, 2, 3, 4, 5].map((n) => `wb.score.${n}`),
    ...["kind", "privacy", "no_cure", "not_medical", "no_selling", "specialists", "messages", "moderation"].map((r) => `c.rule.${r}`),
    ...["post", "question", "story"].map((k) => `c.kind.${k}`),
  ];
  it.each(keys)("%s", (key) => {
    for (const l of LOCALES) {
      const s = t(l, key as MessageKey);
      expect(s, `${key} ${l}`).not.toBe(key);
      expect(s.length, `${key} ${l}`).toBeGreaterThan(0);
    }
  });

  it("every group has a title in all languages", () => {
    for (const g of GROUPS) for (const l of LOCALES) expect(g.title[l]).toBeTruthy();
  });
});
