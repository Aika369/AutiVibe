import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestDb, type Db } from "@/db/client";
import { seedDemo, DEMO_IDS } from "@/db/seed";
import * as s from "@/db/schema";
import { setProviderForTests } from "@/ai/provider";
import type { AiProvider } from "@/ai/types";
import { draftHomePlan } from "@/ai/features/draft-plan";
import { prepareQuestions } from "@/ai/features/questions";
import { askNavigator } from "@/ai/features/navigator";
import { redact } from "@/ai/redact";
import { setConsent } from "@/lib/consent";

const CHILD = "demo-child-arman";

function fake(reply: string | ((user: string) => string), residency: "kz" | "abroad" = "kz") {
  const calls: string[] = [];
  const provider: AiProvider = {
    name: "fake",
    model: "fake-1",
    residency,
    async complete(req) {
      calls.push(req.user);
      return typeof reply === "function" ? reply(req.user) : reply;
    },
  };
  return { provider, calls };
}

let db: Db;
beforeEach(async () => {
  db = await createTestDb();
  await seedDemo(db);
});
afterEach(() => setProviderForTests(undefined));

const child = { id: CHILD, displayName: "Арман", birthYear: 2021, homeLanguage: "ru" as const };
const goals = [{ id: "g1", domain: "communication" as const, title: "Просить желаемое" }];

describe("redaction", () => {
  it("removes contact details, IIN and the child's name in inflected forms", () => {
    const { text } = redact("Арману 5 лет, звоните +7 701 234 56 78, ИИН 123456789012, почта a.b@mail.kz. У Армана пузыри.", { child: "Арман" });
    expect(text).not.toMatch(/Арман/);
    expect(text).not.toMatch(/701/);
    expect(text).not.toMatch(/123456789012/);
    expect(text).not.toMatch(/mail\.kz/);
    expect(text).toContain("[CHILD]");
  });
});

describe("AI pipeline", () => {
  it("never calls a model when no provider is configured (template path)", async () => {
    const out = await draftHomePlan(db, { actorId: DEMO_IDS.specialist, child, goals, sessionNote: "Любит пузыри, просит жестом." });
    expect(out.origin).toBe("template");
    expect(out.templateReason).toBe("ai_off");
    expect(out.result?.items.length).toBe(3);
  });

  it("sends only redacted text to the model", async () => {
    const f = fake(JSON.stringify({ items: [{ activitySlug: "pause-and-wait", goalId: "g1", adaptation: "x", timesPerWeek: 3 }, { activitySlug: "offer-two-choices", goalId: null, adaptation: "y", timesPerWeek: 3 }], noteToFamily: "Хорошо." }));
    setProviderForTests(f.provider);
    await draftHomePlan(db, { actorId: DEMO_IDS.specialist, child, goals, sessionNote: "Арман сегодня просил пузыри. Мама — Сауле, тел. 87011234567." , peopleNames: ["Сауле Бекова"] });
    expect(f.calls).toHaveLength(1);
    expect(f.calls[0]).not.toMatch(/Арман|Сауле|87011234567/);
  });

  it("rejects a draft that invents an activity outside the library", async () => {
    setProviderForTests(fake(JSON.stringify({ items: [{ activitySlug: "magic-cure-exercise", goalId: null, timesPerWeek: 3 }, { activitySlug: "pause-and-wait", goalId: null, timesPerWeek: 3 }] })).provider);
    const out = await draftHomePlan(db, { actorId: DEMO_IDS.specialist, child, goals, sessionNote: "пузыри" });
    expect(out.origin).toBe("template");
    expect(out.templateReason).toBe("invalid_output");
  });

  it("blocks a draft containing a cure promise and logs an incident", async () => {
    setProviderForTests(fake(JSON.stringify({ items: [{ activitySlug: "pause-and-wait", goalId: null, adaptation: "Это поможет вылечить аутизм.", timesPerWeek: 3 }, { activitySlug: "offer-two-choices", goalId: null, timesPerWeek: 3 }] })).provider);
    const out = await draftHomePlan(db, { actorId: DEMO_IDS.specialist, child, goals, sessionNote: "пузыри" });
    expect(out.templateReason).toBe("blocked_output");
    const incidents = await db.select().from(s.safetyIncidents).where(eq(s.safetyIncidents.kind, "ai_output_blocked"));
    expect(incidents).toHaveLength(1);
  });

  it("respects consent: no AI for a child without ai_assist", async () => {
    const f = fake("{}");
    setProviderForTests(f.provider);
    await setConsent(db, { childId: CHILD, purpose: "ai_assist", granted: false, userId: DEMO_IDS.parent, locale: "ru" });
    const out = await draftHomePlan(db, { actorId: DEMO_IDS.specialist, child, goals, sessionNote: "пузыри" });
    expect(out.templateReason).toBe("no_consent");
    expect(f.calls).toHaveLength(0);
  });

  it("requires separate cross-border consent for a provider abroad", async () => {
    const f = fake("{}", "abroad");
    setProviderForTests(f.provider);
    const out = await prepareQuestions(db, { actorId: DEMO_IDS.parent, childId: CHILD, childName: "Арман", locale: "ru", worry: "Плохо спит" });
    expect(out.templateReason).toBe("no_consent");
    expect(f.calls).toHaveLength(0);
  });

  it("escalates a risk disclosure without calling the model, and records an incident", async () => {
    const f = fake("{}");
    setProviderForTests(f.provider);
    const out = await prepareQuestions(db, { actorId: DEMO_IDS.parent, childId: CHILD, childName: "Арман", locale: "ru", worry: "Я больше не хочу жить, нет сил" });
    expect(out.status).toBe("escalated");
    expect(f.calls).toHaveLength(0);
    const incidents = await db.select().from(s.safetyIncidents).where(eq(s.safetyIncidents.kind, "risk_of_harm"));
    expect(incidents).toHaveLength(1);
    expect(incidents[0]!.summary).not.toContain("Арман");
  });

  it("question prep only ever returns questions", async () => {
    setProviderForTests(fake(JSON.stringify({ questions: ["У него аутизм.", "Что делать?", "Как помочь?"] })).provider);
    const out = await prepareQuestions(db, { actorId: DEMO_IDS.parent, childId: CHILD, childName: "Арман", locale: "ru", worry: "Не говорит" });
    expect(out.origin).toBe("template");
    expect(out.result?.questions.every((q) => q.trim().endsWith("?"))).toBe(true);
  });

  it("navigator refuses answers that cite no guide stage", async () => {
    setProviderForTests(fake(JSON.stringify({ answer: "Позвоните в министерство по номеру 1234.", stageSlugs: [] })).provider);
    const out = await askNavigator(db, { actorId: null, locale: "ru", question: "Где получить заключение ПМПК?" });
    expect(out.origin).toBe("template");
    expect(out.result?.stageSlugs).toContain("pmpk-conclusion");
  });
});
