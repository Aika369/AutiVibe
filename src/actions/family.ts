"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { childCaregivers, invitations, messages, planItems, plans, activityLogs, safetyIncidents, type ConsentPurpose, type HowItWent } from "@/db/schema";
import { requireViewer, caregiverChild } from "@/lib/access";
import { setConsent, CONSENT_PURPOSES } from "@/lib/consent";
import { audit } from "@/lib/audit";
import { inviteCode, newId } from "@/lib/ids";
import { prepareQuestions } from "@/ai/features/questions";
import { screenInput } from "@/ai/guardrails";
import { redact } from "@/ai/redact";
import { t } from "@/lib/i18n";
import { loadBadges } from "@/lib/family-data";
import { newlyEarned } from "@/lib/badges";

const RELATIONS = new Set(["mother", "father", "grandparent", "guardian", "nanny", "other"]);
const LEGAL_RELATIONS = new Set(["mother", "father", "guardian"]);

export async function acceptInvitation(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const relationRaw = String(formData.get("relation") ?? "other");
  const relation = RELATIONS.has(relationRaw) ? relationRaw : "other";
  const db = await getDb();

  const [invite] = await db
    .select()
    .from(invitations)
    .where(and(eq(invitations.code, code), isNull(invitations.usedAt), gt(invitations.expiresAt, new Date())));
  if (!invite) redirect(`/join?error=1&code=${encodeURIComponent(code)}`);

  // A legal-representative invitation can only be accepted in a legal-representative capacity.
  const isRep = invite.kind === "legal_representative" ? true : false;
  if (isRep && !LEGAL_RELATIONS.has(relation)) redirect(`/join?error=relation&code=${encodeURIComponent(code)}`);

  await db
    .insert(childCaregivers)
    .values({ childId: invite.childId, userId: viewer.user.id, relation, isLegalRepresentative: isRep })
    .onConflictDoNothing();
  await db.update(invitations).set({ usedAt: new Date(), usedBy: viewer.user.id }).where(eq(invitations.code, code));
  await audit(db, viewer.user.id, "invitation.accepted", "child", invite.childId, { kind: invite.kind, relation });

  redirect(isRep ? `/family/${invite.childId}/consent?welcome=1` : `/family/${invite.childId}`);
}

export async function updateConsent(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const childId = String(formData.get("childId"));
  const purpose = String(formData.get("purpose")) as ConsentPurpose;
  const granted = formData.get("granted") === "1";
  if (!CONSENT_PURPOSES.includes(purpose)) redirect(`/family/${childId}/consent`);
  const db = await getDb();
  await caregiverChild(db, viewer, childId);
  await setConsent(db, { childId, purpose, granted, userId: viewer.user.id, locale: viewer.user.locale });
  revalidatePath(`/family/${childId}`, "layout");
  redirect(`/family/${childId}/consent`);
}

const HOW: HowItWent[] = ["went_well", "mixed", "hard"];

export async function logActivity(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const childId = String(formData.get("childId"));
  const planItemId = String(formData.get("planItemId"));
  const how = String(formData.get("how")) as HowItWent;
  const note = String(formData.get("note") ?? "").trim().slice(0, 600) || null;
  const db = await getDb();
  const { child } = await caregiverChild(db, viewer, childId);
  if (child.status !== "active" || !HOW.includes(how)) redirect(`/family/${childId}`);

  // The item must belong to this child's current plan.
  const [item] = await db
    .select({ id: planItems.id })
    .from(planItems)
    .innerJoin(plans, eq(plans.id, planItems.planId))
    .where(and(eq(planItems.id, planItemId), eq(plans.childId, childId), eq(plans.status, "sent")));
  if (!item) redirect(`/family/${childId}`);

  let help = false;
  if (note && screenInput(note, "progress_summary").action === "escalate") {
    help = true;
    await db.insert(safetyIncidents).values({
      id: newId(),
      kind: "risk_of_harm",
      source: "activity_note",
      childId,
      reportedBy: viewer.user.id,
      summary: redact(note, { child: child.displayName, people: [viewer.user.name] }).text.slice(0, 400),
    });
  }
  const before = await loadBadges(db, childId);
  await db.insert(activityLogs).values({ id: newId(), planItemId, childId, loggedBy: viewer.user.id, howItWent: how, note });
  const earned = newlyEarned(before, await loadBadges(db, childId));
  revalidatePath(`/family/${childId}`);
  const badge = earned[0] ? `&badge=${earned[0]}` : "";
  redirect(`/family/${childId}?logged=${planItemId}${badge}${help ? "&help=1" : ""}#${earned[0] ? "milestones" : `item-${planItemId}`}`);
}

export async function sendFamilyMessage(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const childId = String(formData.get("childId"));
  const body = String(formData.get("body") ?? "").trim().slice(0, 2000);
  if (!body) redirect(`/family/${childId}/messages`);
  const db = await getDb();
  const { child } = await caregiverChild(db, viewer, childId);
  if (child.status !== "active") redirect(`/family/${childId}`);

  await db.insert(messages).values({ id: newId(), childId, authorId: viewer.user.id, authorSide: "family", body });

  const verdict = screenInput(body, "question_prep");
  const help = verdict.action === "escalate";
  if (help || verdict.categories.includes("unproven_treatment")) {
    await db.insert(safetyIncidents).values({
      id: newId(),
      kind: help ? "risk_of_harm" : "unproven_treatment",
      source: "message",
      childId,
      reportedBy: viewer.user.id,
      summary: redact(body, { child: child.displayName, people: [viewer.user.name] }).text.slice(0, 400),
    });
  }
  revalidatePath(`/family/${childId}/messages`);
  redirect(`/family/${childId}/messages${help ? "?help=1" : ""}`);
}

export interface QuestionState {
  status: "idle" | "ok" | "escalated" | "redirected";
  questions?: string[];
  origin?: "ai_draft" | "template";
  reason?: string;
  worry?: string;
}

export async function prepareQuestionsAction(_prev: QuestionState, formData: FormData): Promise<QuestionState> {
  const viewer = await requireViewer();
  const childId = String(formData.get("childId"));
  const worry = String(formData.get("worry") ?? "").trim().slice(0, 1500);
  if (worry.length < 3) return { status: "idle" };
  const db = await getDb();
  const { child } = await caregiverChild(db, viewer, childId);
  const out = await prepareQuestions(db, { actorId: viewer.user.id, childId, childName: child.displayName, locale: viewer.user.locale, worry });
  if (out.status !== "ok" || !out.result) return { status: out.status, worry };
  return {
    status: "ok",
    questions: out.result.questions,
    origin: out.origin,
    reason: out.templateReason ? t(viewer.user.locale, `ai.reason.${out.templateReason}`) : undefined,
    worry,
  };
}

export async function sendQuestionsToSpecialist(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const childId = String(formData.get("childId"));
  const questions = formData.getAll("q").map(String).filter(Boolean).slice(0, 6);
  const db = await getDb();
  const { child } = await caregiverChild(db, viewer, childId);
  if (child.status !== "active" || questions.length === 0) redirect(`/family/${childId}/questions`);
  await db.insert(messages).values({
    id: newId(),
    childId,
    authorId: viewer.user.id,
    authorSide: "family",
    body: questions.map((q, i) => `${i + 1}. ${q}`).join("\n"),
  });
  redirect(`/family/${childId}/messages`);
}

export async function inviteCaregiver(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const childId = String(formData.get("childId"));
  const db = await getDb();
  const link = await caregiverChild(db, viewer, childId);
  if (!link.isLegalRepresentative) redirect(`/family/${childId}/people`);
  const code = inviteCode();
  await db.insert(invitations).values({
    code,
    childId,
    kind: "caregiver",
    createdBy: viewer.user.id,
    expiresAt: new Date(Date.now() + 14 * 86_400_000),
  });
  await audit(db, viewer.user.id, "invitation.created", "child", childId, { kind: "caregiver" });
  redirect(`/family/${childId}/people?code=${code}`);
}

export async function removeCaregiver(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const childId = String(formData.get("childId"));
  const userId = String(formData.get("userId"));
  const db = await getDb();
  const link = await caregiverChild(db, viewer, childId);
  if (!link.isLegalRepresentative || userId === viewer.user.id) redirect(`/family/${childId}/people`);
  const [target] = await db
    .select()
    .from(childCaregivers)
    .where(and(eq(childCaregivers.childId, childId), eq(childCaregivers.userId, userId)));
  // Legal representatives cannot remove each other in-app; that needs a human review.
  if (!target || target.isLegalRepresentative) redirect(`/family/${childId}/people`);
  await db.delete(childCaregivers).where(and(eq(childCaregivers.childId, childId), eq(childCaregivers.userId, userId)));
  await audit(db, viewer.user.id, "caregiver.removed", "child", childId, { userId });
  redirect(`/family/${childId}/people`);
}

