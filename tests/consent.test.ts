import { describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createTestDb } from "@/db/client";
import { seedDemo, DEMO_IDS } from "@/db/seed";
import * as s from "@/db/schema";
import { activeConsents, setConsent } from "@/lib/consent";

describe("consent", () => {
  it("only a legal representative can change consent", async () => {
    const db = await createTestDb();
    await seedDemo(db);
    await expect(
      setConsent(db, { childId: "demo-child-arman", purpose: "ai_assist", granted: false, userId: DEMO_IDS.specialist, locale: "ru" }),
    ).rejects.toThrow();
  });

  it("withdrawing the service consent pauses the shared record, and history is kept", async () => {
    const db = await createTestDb();
    await seedDemo(db);
    await setConsent(db, { childId: "demo-child-arman", purpose: "service", granted: false, userId: DEMO_IDS.parent, locale: "ru" });
    const [child] = await db.select().from(s.children).where(eq(s.children.id, "demo-child-arman"));
    expect(child?.status).toBe("paused");
    expect((await activeConsents(db, "demo-child-arman")).has("service")).toBe(false);
    const rows = await db.select().from(s.consents).where(eq(s.consents.childId, "demo-child-arman"));
    expect(rows.some((r) => r.purpose === "service" && r.revokedAt)).toBe(true);
    const log = await db.select().from(s.auditLog).where(eq(s.auditLog.action, "consent.revoked"));
    expect(log).toHaveLength(1);
  });
});
