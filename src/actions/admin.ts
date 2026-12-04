"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { communityComments, communityPosts, communityProfiles, communityReports, organizations, safetyIncidents, specialistProfiles } from "@/db/schema";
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

/* ───────────────────────────── Community moderation ───────────────────── */


export async function moderateContent(formData: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const type = String(formData.get("targetType"));
  const id = String(formData.get("targetId"));
  const decision = String(formData.get("decision")); // publish | remove
  const db = await getDb();
  const status = decision === "publish" ? "published" : "removed";
  if (type === "post") await db.update(communityPosts).set({ status, ...(status === "published" ? { heldReason: null, lastActivityAt: new Date() } : {}) }).where(eq(communityPosts.id, id));
  else if (type === "comment") await db.update(communityComments).set({ status, ...(status === "published" ? { heldReason: null } : {}) }).where(eq(communityComments.id, id));
  await audit(db, admin.user.id, `community.${status}`, type, id);
  redirect("/admin/community");
}

export async function resolveReport(formData: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const id = String(formData.get("id"));
  const action = String(formData.get("action")); // dismiss | remove | suspend
  const resolution = String(formData.get("resolution") ?? "").trim().slice(0, 600) || action;
  const db = await getDb();
  const [report] = await db.select().from(communityReports).where(eq(communityReports.id, id));
  if (!report) redirect("/admin/community");
  if (action === "remove") {
    if (report.targetType === "post") await db.update(communityPosts).set({ status: "removed", heldReason: "moderator" }).where(eq(communityPosts.id, report.targetId));
    if (report.targetType === "comment") await db.update(communityComments).set({ status: "removed", heldReason: "moderator" }).where(eq(communityComments.id, report.targetId));
  }
  if (action === "suspend") {
    const userId = String(formData.get("userId") ?? "");
    if (userId) await db.update(communityProfiles).set({ status: "suspended" }).where(eq(communityProfiles.userId, userId));
  }
  await db.update(communityReports).set({ status: "resolved", resolution, resolvedBy: admin.user.id }).where(eq(communityReports.id, id));
  await audit(db, admin.user.id, `report.${action}`, "community_report", id);
  redirect("/admin/community");
}

export async function decideMentor(formData: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const userId = String(formData.get("userId"));
  const approve = formData.get("decision") === "approve";
  const db = await getDb();
  await db.update(communityProfiles).set({ mentorStatus: approve ? "approved" : "declined" }).where(eq(communityProfiles.userId, userId));
  await audit(db, admin.user.id, `mentor.${approve ? "approved" : "declined"}`, "user", userId);
  redirect("/admin/community");
}

export async function setSuspension(formData: FormData): Promise<void> {
  const admin = await requirePlatformAdmin();
  const userId = String(formData.get("userId"));
  const suspend = formData.get("suspend") === "1";
  const db = await getDb();
  await db.update(communityProfiles).set({ status: suspend ? "suspended" : "active" }).where(eq(communityProfiles.userId, userId));
  await audit(db, admin.user.id, suspend ? "community.suspended" : "community.reinstated", "user", userId);
  redirect("/admin/community");
}
