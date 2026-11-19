"use server";

import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { memberships, specialistProfiles, users, type Profession } from "@/db/schema";
import { requireDirector } from "@/lib/access";
import { audit } from "@/lib/audit";
import { newId } from "@/lib/ids";

const PROFESSIONS: Profession[] = ["psychologist", "defectologist", "speech_therapist", "aba_specialist", "occupational_therapist", "other"];

/**
 * Adds a specialist to the centre. They sign in with the e-mail given here.
 * Every new specialist starts as "pending" and appears in the platform's
 * verification queue; psychologists cannot take on children until their
 * state-register entry has been checked.
 */
export async function inviteSpecialist(formData: FormData): Promise<void> {
  const director = await requireDirector();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const profession = String(formData.get("profession")) as Profession;
  const registerNumber = String(formData.get("registerNumber") ?? "").trim().slice(0, 40) || null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || name.length < 3 || !PROFESSIONS.includes(profession)) {
    redirect("/centre?inviteError=1#team");
  }
  if (profession === "psychologist" && !registerNumber) redirect("/centre?inviteError=register#team");

  const db = await getDb();
  let [user] = await db.select().from(users).where(eq(users.email, email));
  if (!user) [user] = await db.insert(users).values({ id: newId(), name, email, locale: director.user.locale }).returning();

  const [existing] = await db.select().from(memberships).where(and(eq(memberships.orgId, director.orgId), eq(memberships.userId, user!.id)));
  if (!existing) await db.insert(memberships).values({ id: newId(), orgId: director.orgId, userId: user!.id, role: "specialist" });
  await db.insert(specialistProfiles).values({ userId: user!.id, profession, registerNumber }).onConflictDoNothing();
  await audit(db, director.user.id, "specialist.invited", "user", user!.id, { orgId: director.orgId, profession });
  redirect("/centre?invited=1#team");
}
