"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { organizations, safetyIncidents, specialistProfiles } from "@/db/schema";
import { requirePlatformAdmin } from "@/lib/access";
import { audit } from "@/lib/audit";

const YEAR = 365 * 86_400_000;

export async function verifyOrganization(formData: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const orgId = String(formData.get("orgId"));
  const decision = String(formData.get("decision"));
  const scope = String(formData.get("scope") ?? "").trim().slice(0, 600);
  const db = await getDb();
  if (decision === "verify") {
    if (scope.length < 10) redirect("/admin/verification?error=scope");
    await db
      .update(organizations)
      .set({ verificationStatus: "verified", verificationScope: scope, verifiedAt: new Date(), verifiedBy: admin.user.id, reverifyDueAt: new Date(Date.now() + YEAR), listedPublicly: formData.get("list") === "on" })
      .where(eq(organizations.id, orgId));
  } else if (decision === "reject") {
    await db.update(organizations).set({ verificationStatus: "rejected", listedPublicly: false }).where(eq(organizations.id, orgId));
  }
  await audit(db, admin.user.id, `organization.${decision}`, "organization", orgId, { scope });
  redirect("/admin/verification");
}

export async function verifySpecialist(formData: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const userId = String(formData.get("userId"));
  const decision = String(formData.get("decision"));
  const evidence = String(formData.get("evidence") ?? "").trim().slice(0, 400);
  const db = await getDb();
  if (decision === "verify") {
    if (evidence.length < 5) redirect("/admin/verification?error=evidence");
    await db
      .update(specialistProfiles)
      .set({ verificationStatus: "verified", verificationEvidence: evidence, verifiedAt: new Date(), verifiedBy: admin.user.id, reverifyDueAt: new Date(Date.now() + YEAR) })
      .where(eq(specialistProfiles.userId, userId));
  } else if (decision === "reject") {
    await db.update(specialistProfiles).set({ verificationStatus: "rejected" }).where(eq(specialistProfiles.userId, userId));
  }
  await audit(db, admin.user.id, `specialist.${decision}`, "user", userId, { evidence });
  redirect("/admin/verification");
}

export async function updateIncident(formData: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const id = String(formData.get("id"));
  const next = String(formData.get("next"));
  const resolution = String(formData.get("resolution") ?? "").trim().slice(0, 1000) || null;
  const db = await getDb();
  if (next === "triaged") {
    await db.update(safetyIncidents).set({ status: "triaged", triagedBy: admin.user.id, triagedAt: new Date() }).where(eq(safetyIncidents.id, id));
  } else if (next === "resolved") {
    if (!resolution) redirect("/admin/safety?error=resolution");
    await db.update(safetyIncidents).set({ status: "resolved", resolution }).where(eq(safetyIncidents.id, id));
  }
  await audit(db, admin.user.id, `incident.${next}`, "safety_incident", id);
  redirect("/admin/safety");
}
