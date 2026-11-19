import { describe, expect, it } from "vitest";
import { count, eq } from "drizzle-orm";
import { createTestDb } from "@/db/client";
import { seedDemo } from "@/db/seed";
import * as s from "@/db/schema";

describe("demo seed", () => {
  it("creates a realistic, consistent demo centre", async () => {
    const db = await createTestDb();
    await seedDemo(db);
    const [kids] = await db.select({ n: count() }).from(s.children);
    expect(kids?.n).toBe(12);
    const awaiting = await db.select().from(s.children).where(eq(s.children.status, "awaiting_consent"));
    expect(awaiting).toHaveLength(2);
    const [logs] = await db.select({ n: count() }).from(s.activityLogs);
    expect(logs?.n).toBeGreaterThan(50);
  });
});
