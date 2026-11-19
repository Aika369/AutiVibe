"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  aiRuns, childCaregivers, childSpecialists, children, goals, invitations, messages, planItems, plans, sessionNotes,
  specialistProfiles, summaries, users, type Domain, type Locale,
} from "@/db/schema";
import { requireSpecialist, specialistChild } from "@/lib/access";
import { config } from "@/lib/config";
import { inviteCode, newId } from "@/lib/ids";
import { audit } from "@/lib/audit";
import { getActivity, retrieveActivities } from "@/content/activities";
import { draftHomePlan, type PlanDraft } from "@/ai/features/draft-plan";
import { computePracticeFacts, summariseProgress, templateNarrative } from "@/ai/features/summary";
import { screenOutput } from "@/ai/guardrails";

const DOMAINS: Domain[] = ["communication", "joint_attention", "play", "daily_living", "regulation", "motor", "learning"];
const LOCALES: Locale[] = ["ru", "kk", "en"];

export async function addChild(formData: FormData) {
  const viewer = await requireSpecialist();
  const db = await getDb();
  // Unverified professionals cannot be given a child's record.
  const [profile] = await db.select().from(specialistProfiles).where(eq(specialistProfiles.userId, viewer.user.id));
  if (profile?.verificationStatus !== "verified") redirect("/workspace?error=unverified");

  const displayName = String(formData.get("displayName") ?? "").trim().split(/\s+/)[0]?.slice(0, 40) ?? "";
  const birthYear = Number(formData.get("birthYear"));
  const homeLanguage = String(formData.get("homeLanguage")) as Locale;
  const thisYear = new Date().getFullYear();
  if (!displayName || !Number.isInteger(birthYear) || birthYear < thisYear - 25 || birthYear > thisYear || !LOCALES.includes(homeLanguage)) {
    redirect("/workspace?error=child");
  }
  const childId = newId();
  await db.insert(children).values({ id: childId, orgId: viewer.orgId, displayName, birthYear, homeLanguage, createdBy: viewer.user.id });
  await db.insert(childSpecialists).values({ childId, userId: viewer.user.id, isLead: true });
  await db.insert(invitations).values({
    code: inviteCode(), childId, kind: "legal_representative", createdBy: viewer.user.id,
    expiresAt: new Date(Date.now() + 14 * 86_400_000),
  });
  await audit(db, viewer.user.id, "child.created", "child", childId);
  revalidatePath("/workspace");
  redirect("/workspace?ok=child");
}

export async function addGoal(formData: FormData) {
  const viewer = await requireSpecialist();
  const childId = String(formData.get("childId"));
  const db = await getDb();
  await specialistChild(db, viewer, childId);
  const title = String(formData.get("title") ?? "").trim().slice(0, 200);
  const domain = String(formData.get("domain")) as Domain;
  const successLooksLike = String(formData.get("successLooksLike") ?? "").trim().slice(0, 300) || null;
  if (!title || !DOMAINS.includes(domain)) redirect(`/workspace/child/${childId}?error=goal`);
  await db.insert(goals).values({ id: newId(), childId, createdBy: viewer.user.id, domain, title, successLooksLike });
  revalidatePath(`/workspace/child/${childId}`);
  redirect(`/workspace/child/${childId}#goals`);
}

export async function replyToFamily(formData: FormData) {
  const viewer = await requireSpecialist();
  const childId = String(formData.get("childId"));
  const body = String(formData.get("body") ?? "").trim().slice(0, 2000);
  if (!body) return;
  const db = await getDb();
  await specialistChild(db, viewer, childId);
  await db.insert(messages).values({ id: newId(), childId, authorId: viewer.user.id, authorSide: "specialist", body });
  revalidatePath(`/workspace/child/${childId}`);
  redirect(`/workspace/child/${childId}#thread`);
}

async function peopleNames(db: Awaited<ReturnType<typeof getDb>>, childId: string): Promise<string[]> {
  const cg = await db.select({ name: users.name }).from(childCaregivers).innerJoin(users, eq(users.id, childCaregivers.userId)).where(eq(childCaregivers.childId, childId));
  const sp = await db.select({ name: users.name }).from(childSpecialists).innerJoin(users, eq(users.id, childSpecialists.userId)).where(eq(childSpecialists.childId, childId));
  return [...cg, ...sp].map((r) => r.name);
}

/** Session note → draft home plan (assistant or standard suggestions) → editor. */
export async function startPlanFromSession(formData: FormData) {
  const viewer = await requireSpecialist();
  const childId = String(formData.get("childId"));
  const note = String(formData.get("note") ?? "").trim().slice(0, 4000);
  const db = await getDb();
  const child = await specialistChild(db, viewer, childId);
  if (note.length < 10) redirect(`/workspace/child/${childId}/session?error=note`);

  const noteId = newId();
  await db.insert(sessionNotes).values({ id: noteId, childId, authorId: viewer.user.id, body: note, sessionDate: new Date() });
  const activeGoals = await db
    .select({ id: goals.id, domain: goals.domain, title: goals.title })
    .from(goals)
    .where(and(eq(goals.childId, childId), eq(goals.status, "active")));

  const out = await draftHomePlan(db, {
    actorId: viewer.user.id,
    child: { id: child.id, displayName: child.displayName, birthYear: child.birthYear, homeLanguage: child.homeLanguage },
    goals: activeGoals,
    sessionNote: note,
    peopleNames: await peopleNames(db, childId),
  });

  // A flagged note still gets a plan: the specialist is a professional with
  // their own duties; the incident has been logged for the safeguarding lead.
  const draft: PlanDraft =
    out.result ?? {
      items: retrieveActivities(note, [...new Set(activeGoals.map((g) => g.domain))], { requireReviewed: config.requireReviewedContent, limit: 3 }).map((a) => ({
        activitySlug: a.slug,
        goalId: activeGoals.find((g) => g.domain === a.domain)?.id ?? null,
        adaptation: null,
        timesPerWeek: 3,
      })),
      noteToFamily: null,
    };

  const planId = newId();
  await db.insert(plans).values({
    id: planId, childId, sessionNoteId: noteId, status: "draft",
    origin: out.origin === "ai_draft" ? "ai_draft" : "specialist",
    aiRunId: out.runId, noteToFamily: draft.noteToFamily, createdBy: viewer.user.id,
  });
  if (draft.items.length) {
    await db.insert(planItems).values(
      draft.items.map((i, idx) => ({ id: newId(), planId, goalId: i.goalId, activitySlug: i.activitySlug, adaptation: i.adaptation, timesPerWeek: i.timesPerWeek, position: idx })),
    );
  }
  const reason = out.origin === "ai_draft" ? "" : `?why=${out.templateReason ?? (out.status === "escalated" ? "flagged" : "ai_off")}`;
  redirect(`/workspace/child/${childId}/plan/${planId}${reason}`);
}

export async function savePlan(formData: FormData) {
  const viewer = await requireSpecialist();
  const planId = String(formData.get("planId"));
  const intent = String(formData.get("intent"));
  const db = await getDb();
  const [plan] = await db.select().from(plans).where(eq(plans.id, planId));
  if (!plan || plan.status !== "draft") redirect("/workspace");
  const child = await specialistChild(db, viewer, plan.childId);
  const base = `/workspace/child/${child.id}/plan/${planId}`;

  const childGoals = new Set((await db.select({ id: goals.id }).from(goals).where(eq(goals.childId, child.id))).map((g) => g.id));
  const items = await db.select().from(planItems).where(eq(planItems.planId, planId)).orderBy(planItems.position);
  let edited = false;

  for (const item of items) {
    if (formData.get(`remove_${item.id}`) === "on") {
      await db.delete(planItems).where(eq(planItems.id, item.id));
      edited = true;
      continue;
    }
    const slug = String(formData.get(`slug_${item.id}`) ?? item.activitySlug);
    const activity = getActivity(slug);
    const usable = activity && (!config.requireReviewedContent || activity.review.status === "reviewed");
    const goalRaw = String(formData.get(`goal_${item.id}`) ?? "");
    const next = {
      activitySlug: usable ? slug : item.activitySlug,
      goalId: childGoals.has(goalRaw) ? goalRaw : null,
      adaptation: String(formData.get(`adapt_${item.id}`) ?? "").trim().slice(0, 500) || null,
      timesPerWeek: Math.min(7, Math.max(1, Number(formData.get(`times_${item.id}`)) || item.timesPerWeek)),
    };
    if (next.activitySlug !== item.activitySlug || next.goalId !== item.goalId || next.adaptation !== item.adaptation || next.timesPerWeek !== item.timesPerWeek) {
      edited = true;
      await db.update(planItems).set(next).where(eq(planItems.id, item.id));
    }
  }

  const newSlug = String(formData.get("new_slug") ?? "");
  const newActivity = newSlug ? getActivity(newSlug) : undefined;
  if (newActivity && (!config.requireReviewedContent || newActivity.review.status === "reviewed")) {
    await db.insert(planItems).values({ id: newId(), planId, goalId: null, activitySlug: newSlug, timesPerWeek: 3, position: items.length });
    edited = true;
  }

  const noteToFamily = String(formData.get("noteToFamily") ?? "").trim().slice(0, 600) || null;
  if (noteToFamily !== plan.noteToFamily) edited = true;
  await db.update(plans).set({ noteToFamily }).where(eq(plans.id, planId));
  if (edited && plan.aiRunId) await db.update(aiRuns).set({ humanDecision: "edited" }).where(eq(aiRuns.id, plan.aiRunId));

  if (intent !== "approve") redirect(`${base}?ok=saved`);

  const finalItems = await db.select().from(planItems).where(eq(planItems.planId, planId));
  if (finalItems.length === 0) redirect(`${base}?error=empty`);

  // The same wording rules apply to people as to the assistant: nothing sent
  // to a family through AutiVibe may state a diagnosis, advise on medication
  // or diet, or promise a result.
  const check = screenOutput([noteToFamily ?? "", ...finalItems.map((i) => i.adaptation ?? "")].join("\n"), "draft_plan");
  if (!check.ok) redirect(`${base}?error=blocked&reason=${check.categories[0]}`);

  await db.update(plans).set({ status: "archived" }).where(and(eq(plans.childId, child.id), eq(plans.status, "sent")));
  await db.update(plans).set({ status: "sent", approvedBy: viewer.user.id, approvedAt: new Date() }).where(eq(plans.id, planId));
  if (plan.aiRunId && !edited) {
    const [run] = await db.select({ d: aiRuns.humanDecision }).from(aiRuns).where(eq(aiRuns.id, plan.aiRunId));
    if (run && run.d === null) await db.update(aiRuns).set({ humanDecision: "accepted" }).where(eq(aiRuns.id, plan.aiRunId));
  }
  await audit(db, viewer.user.id, "plan.sent", "plan", planId, { origin: plan.origin, items: finalItems.length });
  revalidatePath(`/workspace/child/${child.id}`);
  redirect(`/workspace/child/${child.id}?ok=sent`);
}

export async function discardPlan(formData: FormData) {
  const viewer = await requireSpecialist();
  const planId = String(formData.get("planId"));
  const db = await getDb();
  const [plan] = await db.select().from(plans).where(eq(plans.id, planId));
  if (!plan || plan.status !== "draft") redirect("/workspace");
  await specialistChild(db, viewer, plan.childId);
  await db.update(plans).set({ status: "archived" }).where(eq(plans.id, planId));
  if (plan.aiRunId) await db.update(aiRuns).set({ humanDecision: "discarded" }).where(eq(aiRuns.id, plan.aiRunId));
  redirect(`/workspace/child/${plan.childId}`);
}

/** Build the pre-session summary: facts in code, wording by template or assistant. */
export async function makeSummary(formData: FormData) {
  const viewer = await requireSpecialist();
  const childId = String(formData.get("childId"));
  const db = await getDb();
  const child = await specialistChild(db, viewer, childId);

  const [lastNote] = await db.select({ at: sessionNotes.sessionDate }).from(sessionNotes).where(eq(sessionNotes.childId, childId)).orderBy(desc(sessionNotes.sessionDate)).limit(1);
  const fortnight = new Date(Date.now() - 14 * 86_400_000);
  const since = lastNote && lastNote.at > fortnight ? lastNote.at : fortnight;
  const locale = viewer.user.locale;
  const facts = await computePracticeFacts(db, childId, since, locale);

  const out = await summariseProgress(db, {
    actorId: viewer.user.id, child: { id: child.id, displayName: child.displayName }, locale, facts,
    peopleNames: await peopleNames(db, childId),
  });
  await db.insert(summaries).values({
    id: newId(), childId, periodStart: since, periodEnd: new Date(),
    facts: facts as unknown as Record<string, unknown>,
    narrative: out.result?.narrative ?? templateNarrative(facts, locale),
    origin: out.origin === "ai_draft" ? "ai_draft" : "template",
    aiRunId: out.runId, requestedBy: viewer.user.id,
  });
  revalidatePath(`/workspace/child/${childId}`);
  redirect(`/workspace/child/${childId}${out.status === "escalated" ? "?flag=1" : ""}#summary`);
}
