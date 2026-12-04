"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, inArray, ne } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  aiRuns,
  childSpecialists,
  children,
  goals,
  invitations,
  messages,
  planItems,
  plans,
  safetyIncidents,
  sessionNotes,
  specialistProfiles,
  summaries,
  users,
  childCaregivers,
  type Domain,
  type PyramidLevelId,
  type IncidentKind,
  type Locale,
} from "@/db/schema";
import { requireSpecialist, specialistChild } from "@/lib/access";
import { audit } from "@/lib/audit";
import { config } from "@/lib/config";
import { inviteCode, newId } from "@/lib/ids";
import { getActivity } from "@/content/activities";
import { PYRAMID_LEVEL_IDS } from "@/content/pyramid";
import { draftHomePlan } from "@/ai/features/draft-plan";
import { computePracticeFacts, summariseProgress } from "@/ai/features/summary";
import { redact } from "@/ai/redact";

const DOMAINS: Domain[] = ["communication", "joint_attention", "play", "daily_living", "regulation", "motor", "learning"];
const LOCALES: Locale[] = ["ru", "kk", "en"];
const str = (f: FormData, k: string, max = 2000) => String(f.get(k) ?? "").trim().slice(0, max);

async function peopleNames(db: Awaited<ReturnType<typeof getDb>>, childId: string): Promise<string[]> {
  const rows = await db
    .select({ name: users.name })
    .from(childCaregivers)
    .innerJoin(users, eq(users.id, childCaregivers.userId))
    .where(eq(childCaregivers.childId, childId));
  return rows.map((r) => r.name);
}

/* ───────────────────────────── Children ───────────────────────────────── */

export async function addChild(formData: FormData): Promise<void> {
  const viewer = await requireSpecialist();
  const db = await getDb();

  // Law on Psychological Activity: psychologists must be verified against the state register first.
  const [profile] = await db.select().from(specialistProfiles).where(eq(specialistProfiles.userId, viewer.user.id));
  if (!profile || (profile.profession === "psychologist" && profile.verificationStatus !== "verified")) {
    redirect("/workspace?blocked=1");
  }

  const displayName = str(formData, "displayName", 40);
  const year = Number(formData.get("birthYear"));
  const lang = String(formData.get("homeLanguage")) as Locale;
  const nowYear = new Date().getFullYear();
  if (displayName.length < 2 || !Number.isInteger(year) || year < nowYear - 18 || year > nowYear || !LOCALES.includes(lang)) {
    redirect("/workspace/new?error=1");
  }

  const childId = newId();
  await db.insert(children).values({
    id: childId,
    orgId: viewer.orgId,
    displayName,
    birthYear: year,
    homeLanguage: lang,
    strengths: str(formData, "strengths", 1000) || null,
    createdBy: viewer.user.id,
  });
  await db.insert(childSpecialists).values({ childId, userId: viewer.user.id, isLead: true });
  const code = inviteCode();
  await db.insert(invitations).values({
    code,
    childId,
    kind: "legal_representative",
    createdBy: viewer.user.id,
    expiresAt: new Date(Date.now() + 14 * 86_400_000),
  });
  await audit(db, viewer.user.id, "child.created", "child", childId);
  redirect(`/workspace/children/${childId}?code=${code}`);
}

export async function addGoal(formData: FormData): Promise<void> {
  const viewer = await requireSpecialist();
  const childId = str(formData, "childId", 64);
  const db = await getDb();
  await specialistChild(db, viewer, childId);
  const domain = String(formData.get("domain")) as Domain;
  const title = str(formData, "title", 200);
  if (!DOMAINS.includes(domain) || title.length < 3) redirect(`/workspace/children/${childId}#goals`);
  const levelRaw = String(formData.get("pyramidLevel") ?? "");
  const pyramidLevel = PYRAMID_LEVEL_IDS.includes(levelRaw as PyramidLevelId) ? (levelRaw as PyramidLevelId) : null;
  await db.insert(goals).values({ id: newId(), childId, createdBy: viewer.user.id, domain, pyramidLevel, title, successLooksLike: str(formData, "success", 300) || null });
  revalidatePath(`/workspace/children/${childId}`);
  redirect(`/workspace/children/${childId}#goals`);
}

export async function setGoalStatus(formData: FormData): Promise<void> {
  const viewer = await requireSpecialist();
  const childId = str(formData, "childId", 64);
  const goalId = str(formData, "goalId", 64);
  const status = String(formData.get("status"));
  const db = await getDb();
  await specialistChild(db, viewer, childId);
  if (status === "active" || status === "achieved" || status === "paused") {
    await db.update(goals).set({ status }).where(and(eq(goals.id, goalId), eq(goals.childId, childId)));
  }
  redirect(`/workspace/children/${childId}#goals`);
}

/* ───────────────────────────── Session → draft plan ───────────────────── */

export async function saveNoteAndDraftPlan(formData: FormData): Promise<void> {
  const viewer = await requireSpecialist();
  const childId = str(formData, "childId", 64);
  const body = str(formData, "body", 4000);
  const db = await getDb();
  const child = await specialistChild(db, viewer, childId);
  if (body.length < 5) redirect(`/workspace/children/${childId}?noteError=1#session`);

  const noteId = newId();
  await db.insert(sessionNotes).values({ id: noteId, childId, authorId: viewer.user.id, body, sessionDate: new Date() });

  const activeGoals = await db
    .select({ id: goals.id, domain: goals.domain, title: goals.title })
    .from(goals)
    .where(and(eq(goals.childId, childId), eq(goals.status, "active")));

  const out = await draftHomePlan(db, {
    actorId: viewer.user.id,
    child,
    goals: activeGoals,
    sessionNote: body,
    peopleNames: [...(await peopleNames(db, childId)), viewer.user.name],
  });

  // Only one open draft at a time: an older one is discarded.
  const old = await db.select({ id: plans.id, aiRunId: plans.aiRunId }).from(plans).where(and(eq(plans.childId, childId), eq(plans.status, "draft")));
  if (old.length) {
    await db.update(plans).set({ status: "archived" }).where(inArray(plans.id, old.map((o) => o.id)));
    const runIds = old.map((o) => o.aiRunId).filter((x): x is string => !!x);
    if (runIds.length) await db.update(aiRuns).set({ humanDecision: "discarded" }).where(inArray(aiRuns.id, runIds));
  }

  if (out.status === "escalated") {
    redirect(`/workspace/children/${childId}?escalated=1#session`);
  }

  const planId = newId();
  await db.insert(plans).values({
    id: planId,
    childId,
    sessionNoteId: noteId,
    status: "draft",
    origin: out.origin === "ai_draft" ? "ai_draft" : "specialist",
    aiRunId: out.runId,
    noteToFamily: out.result?.noteToFamily ?? null,
    createdBy: viewer.user.id,
  });
  const items = out.result?.items ?? [];
  if (items.length) {
    await db.insert(planItems).values(
      items.map((i, position) => ({ id: newId(), planId, goalId: i.goalId, activitySlug: i.activitySlug, adaptation: i.adaptation, timesPerWeek: i.timesPerWeek, position })),
    );
  }
  const reason = out.templateReason ? `&reason=${out.templateReason}` : "";
  redirect(`/workspace/children/${childId}?drafted=${out.origin}${reason}#plan`);
}

export async function savePlan(formData: FormData): Promise<void> {
  const viewer = await requireSpecialist();
  const childId = str(formData, "childId", 64);
  const planId = str(formData, "planId", 64);
  const intent = String(formData.get("intent"));
  const db = await getDb();
  await specialistChild(db, viewer, childId);
  const [plan] = await db.select().from(plans).where(and(eq(plans.id, planId), eq(plans.childId, childId), eq(plans.status, "draft")));
  if (!plan) redirect(`/workspace/children/${childId}#plan`);

  if (intent === "discard") {
    await db.update(plans).set({ status: "archived" }).where(eq(plans.id, planId));
    if (plan.aiRunId) await db.update(aiRuns).set({ humanDecision: "discarded" }).where(eq(aiRuns.id, plan.aiRunId));
    redirect(`/workspace/children/${childId}#plan`);
  }

  const items = await db.select().from(planItems).where(eq(planItems.planId, planId));
  const goalIds = new Set((await db.select({ id: goals.id }).from(goals).where(eq(goals.childId, childId))).map((g) => g.id));
  let changed = false;

  for (const item of items) {
    if (formData.get(`remove_${item.id}`) === "on") {
      await db.delete(planItems).where(eq(planItems.id, item.id));
      changed = true;
      continue;
    }
    const slug = String(formData.get(`slug_${item.id}`) ?? item.activitySlug);
    const adaptation = str(formData, `adapt_${item.id}`, 400) || null;
    const times = Math.min(7, Math.max(1, Number(formData.get(`times_${item.id}`)) || item.timesPerWeek));
    const goalRaw = String(formData.get(`goal_${item.id}`) ?? "");
    const goalId = goalIds.has(goalRaw) ? goalRaw : null;
    const next = { activitySlug: getActivity(slug) ? slug : item.activitySlug, adaptation, timesPerWeek: times, goalId };
    if (next.activitySlug !== item.activitySlug || next.adaptation !== item.adaptation || next.timesPerWeek !== item.timesPerWeek || next.goalId !== item.goalId) {
      changed = true;
      await db.update(planItems).set(next).where(eq(planItems.id, item.id));
    }
  }

  const addSlug = String(formData.get("add_slug") ?? "");
  if (addSlug && getActivity(addSlug)) {
    changed = true;
    await db.insert(planItems).values({ id: newId(), planId, activitySlug: addSlug, timesPerWeek: 3, position: items.length + 1 });
  }

  const note = str(formData, "noteToFamily", 400) || null;
  if (note !== plan.noteToFamily) {
    changed = true;
    await db.update(plans).set({ noteToFamily: note }).where(eq(plans.id, planId));
  }

  if (plan.aiRunId && changed) await db.update(aiRuns).set({ humanDecision: "edited" }).where(eq(aiRuns.id, plan.aiRunId));

  if (intent === "approve") {
    const finalItems = await db.select().from(planItems).where(eq(planItems.planId, planId));
    if (finalItems.length === 0) redirect(`/workspace/children/${childId}?planError=empty#plan`);
    if (config.requireReviewedContent && finalItems.some((i) => getActivity(i.activitySlug)?.review.status !== "reviewed")) {
      redirect(`/workspace/children/${childId}?planError=unreviewed#plan`);
    }
    await db.update(plans).set({ status: "archived" }).where(and(eq(plans.childId, childId), eq(plans.status, "sent"), ne(plans.id, planId)));
    await db.update(plans).set({ status: "sent", approvedBy: viewer.user.id, approvedAt: new Date() }).where(eq(plans.id, planId));
    if (plan.aiRunId) {
      const [run] = await db.select({ d: aiRuns.humanDecision }).from(aiRuns).where(eq(aiRuns.id, plan.aiRunId));
      if (!run?.d) await db.update(aiRuns).set({ humanDecision: "accepted" }).where(eq(aiRuns.id, plan.aiRunId));
    }
    await audit(db, viewer.user.id, "plan.sent", "child", childId, { planId, origin: plan.origin });
    redirect(`/workspace/children/${childId}?sent=1#plan`);
  }
  redirect(`/workspace/children/${childId}?saved=1#plan`);
}

/* ───────────────────────────── Summary ────────────────────────────────── */

export async function makeSummary(formData: FormData): Promise<void> {
  const viewer = await requireSpecialist();
  const childId = str(formData, "childId", 64);
  const db = await getDb();
  const child = await specialistChild(db, viewer, childId);
  const now = new Date();
  const since = new Date(now.getTime() - 14 * 86_400_000);
  const locale = viewer.user.locale;
  const facts = await computePracticeFacts(db, childId, since, locale, now);
  const out = await summariseProgress(db, {
    actorId: viewer.user.id,
    child,
    locale,
    facts,
    peopleNames: await peopleNames(db, childId),
  });
  if (out.status === "escalated") redirect(`/workspace/children/${childId}?escalated=1#summary`);
  await db.insert(summaries).values({
    id: newId(),
    childId,
    periodStart: since,
    periodEnd: now,
    facts: facts as unknown as Record<string, unknown>,
    narrative: out.result?.narrative ?? "",
    origin: out.origin,
    aiRunId: out.runId,
    requestedBy: viewer.user.id,
  });
  const reason = out.templateReason ? `&reason=${out.templateReason}` : "";
  redirect(`/workspace/children/${childId}?summarised=1${reason}#summary`);
}

/* ───────────────────────────── Messages & safety ──────────────────────── */

export async function sendSpecialistMessage(formData: FormData): Promise<void> {
  const viewer = await requireSpecialist();
  const childId = str(formData, "childId", 64);
  const body = str(formData, "body", 2000);
  const db = await getDb();
  await specialistChild(db, viewer, childId);
  if (body) await db.insert(messages).values({ id: newId(), childId, authorId: viewer.user.id, authorSide: "specialist", body });
  revalidatePath(`/workspace/children/${childId}`);
  redirect(`/workspace/children/${childId}#messages`);
}

const KINDS: IncidentKind[] = ["risk_of_harm", "unproven_treatment", "credential_complaint", "data_incident", "other"];

export async function reportConcern(formData: FormData): Promise<void> {
  const viewer = await requireSpecialist();
  const childId = str(formData, "childId", 64);
  const kind = String(formData.get("kind")) as IncidentKind;
  const summary = str(formData, "summary", 1000);
  const db = await getDb();
  const child = await specialistChild(db, viewer, childId);
  if (!KINDS.includes(kind) || summary.length < 5) redirect(`/workspace/children/${childId}#safety`);
  await db.insert(safetyIncidents).values({
    id: newId(),
    kind,
    source: "specialist_report",
    childId,
    reportedBy: viewer.user.id,
    summary: redact(summary, { child: child.displayName, people: await peopleNames(db, childId) }).text,
  });
  redirect(`/workspace/children/${childId}?reported=1#safety`);
}
