import { describe, expect, it } from "vitest";
import { createTestDb } from "@/db/client";
import { seedDemo, DEMO_IDS } from "@/db/seed";
import { dmEligibility, extractTags, maskContacts, screenCommunityText } from "@/lib/community";

describe("community text rules", () => {
  it("masks phones, e-mails, links and handles", () => {
    const out = maskContacts("Пишите +7 701 234 56 78, или 87011234567, a.b@mail.kz, https://clinic.kz, @super_therapist");
    expect(out).not.toMatch(/701|mail\.kz|clinic|super_therapist/);
    expect(out).toContain("[•••]");
  });

  it("extracts hashtags in Cyrillic and Latin", () => {
    expect(extractTags("Про #ПМПК и #алматы, а ещё #sleep")).toEqual(["пмпк", "алматы", "sleep"]);
  });

  it("publishes ordinary posts", () => {
    expect(screenCommunityText("Как вы приучали к горшку? Нам 4 года, пока не получается.").status).toBe("published");
  });

  it("holds risk-of-harm posts and asks to show help", () => {
    const r = screenCommunityText("Не хочу больше жить, сил нет");
    expect(r).toEqual({ status: "held", reason: "risk_of_harm", help: true });
  });

  it("holds unproven treatments, cure claims and doses", () => {
    expect(screenCommunityText("Нам помогла микрополяризация").reason).toBe("unproven_treatment");
    expect(screenCommunityText("Этот курс может вылечить аутизм за 3 месяца").reason).toBe("cure_claim");
    expect(screenCommunityText("Даём 3 мг перед сном").reason).toBe("dose");
  });

  it("always holds stories for review", () => {
    expect(screenCommunityText("Наша история: как мы пошли в садик", { isStory: true }).reason).toBe("story_review");
  });
});

describe("private messages", () => {
  it("are only between parents, never to or from specialists, never to self", async () => {
    const db = await createTestDb();
    await seedDemo(db);
    expect(await dmEligibility(db, DEMO_IDS.parent, "demo-user-dinara")).toBe("ok");
    expect(await dmEligibility(db, DEMO_IDS.parent, DEMO_IDS.specialist)).toBe("professional");
    expect(await dmEligibility(db, DEMO_IDS.specialist, DEMO_IDS.parent)).toBe("professional");
    expect(await dmEligibility(db, DEMO_IDS.parent, DEMO_IDS.parent)).toBe("self");
    expect(await dmEligibility(db, DEMO_IDS.parent, DEMO_IDS.director)).toBe("no_profile");
  });
});
