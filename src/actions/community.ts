"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { and, eq, or } from "drizzle-orm";
import { getDb } from "@/db/client";
import {
  communityComments,
  communityPosts,
  communityProfiles,
  communityReports,
  communityThanks,
  conversations,
  directMessages,
  safetyIncidents,
  type PostKind,
  type ReportTarget,
} from "@/db/schema";
import { getGroup } from "@/content/community-groups";
import { requireViewer } from "@/lib/access";
import { audit } from "@/lib/audit";
import { dmEligibility, extractTags, isProfessional, maskContacts, pairKey, screenCommunityText, withinDailyLimit } from "@/lib/community";
import { newId } from "@/lib/ids";
import { redact } from "@/ai/redact";
import { screenInput } from "@/ai/guardrails";

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

async function requireMember() {
  const viewer = await requireViewer();
  const db = await getDb();
  const [profile] = await db.select().from(communityProfiles).where(eq(communityProfiles.userId, viewer.user.id));
  if (!profile) redirect("/community/join");
  if (profile.status !== "active") redirect("/community?suspended=1");
  return { viewer, db, profile };
}

async function riskIncident(db: Awaited<ReturnType<typeof getDb>>, userId: string, name: string, text: string, source: string) {
  await db.insert(safetyIncidents).values({
    id: newId(),
    kind: "risk_of_harm",
    source,
    reportedBy: userId,
    summary: redact(text, { people: [name] }).text.slice(0, 400),
  });
}

/* ───────────────────────────── Profile ────────────────────────────────── */

export async function joinCommunity(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const db = await getDb();
  if (formData.get("rules") !== "on") redirect("/community/join?error=rules");
  const displayName = str(formData, "displayName", 40) || viewer.user.name.split(" ")[0]!;
  await db
    .insert(communityProfiles)
    .values({
      userId: viewer.user.id,
      displayName: maskContacts(displayName),
      city: str(formData, "city", 60) || null,
      bio: maskContacts(str(formData, "bio", 300)) || null,
      acceptsMessages: formData.get("acceptsMessages") === "on",
      rulesAcceptedAt: new Date(),
    })
    .onConflictDoNothing();
  await audit(db, viewer.user.id, "community.joined", "user", viewer.user.id);
  redirect("/community");
}

export async function updateCommunityProfile(formData: FormData): Promise<void> {
  const { viewer, db } = await requireMember();
  await db
    .update(communityProfiles)
    .set({
      displayName: maskContacts(str(formData, "displayName", 40)) || viewer.user.name.split(" ")[0]!,
      city: str(formData, "city", 60) || null,
      bio: maskContacts(str(formData, "bio", 300)) || null,
      acceptsMessages: formData.get("acceptsMessages") === "on",
    })
    .where(eq(communityProfiles.userId, viewer.user.id));
  redirect("/community/profile?saved=1");
}

/** Peer mentors: parents further along who volunteer. Approved by moderators. */
export async function applyAsMentor(formData: FormData): Promise<void> {
  const { viewer, db, profile } = await requireMember();
  if (await isProfessional(db, viewer.user.id)) redirect("/community/profile");
  const note = maskContacts(str(formData, "mentorNote", 600));
  if (note.length < 20 || profile.mentorStatus === "approved") redirect("/community/profile?mentorError=1");
  await db.update(communityProfiles).set({ mentorStatus: "pending", mentorNote: note }).where(eq(communityProfiles.userId, viewer.user.id));
  redirect("/community/profile?mentorApplied=1");
}

/* ───────────────────────────── Posts & comments ───────────────────────── */

const KINDS: PostKind[] = ["post", "question", "story"];

export async function createPost(formData: FormData): Promise<void> {
  const { viewer, db } = await requireMember();
  const groupSlug = str(formData, "group", 60);
  const kind = (KINDS.includes(String(formData.get("kind")) as PostKind) ? String(formData.get("kind")) : "post") as PostKind;
  const title = maskContacts(str(formData, "title", 140));
  const body = maskContacts(str(formData, "body", 5000));
  if (!getGroup(groupSlug)) redirect("/community");
  const back = `/community/g/${groupSlug}`;
  if (title.length < 3 || body.length < 5) redirect(`${back}?error=short#new`);
  if (!(await withinDailyLimit(db, viewer.user.id, "post"))) redirect(`${back}?error=limit#new`);

  const screen = screenCommunityText(`${title}\n${body}`, { isStory: kind === "story" });
  const id = newId();
  await db.insert(communityPosts).values({
    id,
    groupSlug,
    authorId: viewer.user.id,
    kind,
    anonymous: formData.get("anonymous") === "on",
    title,
    body,
    tags: extractTags(`${title} ${body}`),
    status: screen.status,
    heldReason: screen.reason,
  });
  if (screen.reason === "risk_of_harm") await riskIncident(db, viewer.user.id, viewer.user.name, body, "community_post");
  revalidatePath("/community");
  if (screen.status === "held") redirect(`${back}?held=${screen.reason}${screen.help ? "&help=1" : ""}`);
  redirect(`/community/p/${id}`);
}

export async function createComment(formData: FormData): Promise<void> {
  const { viewer, db } = await requireMember();
  const postId = str(formData, "postId", 64);
  const body = maskContacts(str(formData, "body", 3000));
  const [post] = await db.select().from(communityPosts).where(and(eq(communityPosts.id, postId), eq(communityPosts.status, "published")));
  if (!post) redirect("/community");
  const back = `/community/p/${postId}`;
  if (body.length < 2) redirect(back);
  if (!(await withinDailyLimit(db, viewer.user.id, "comment"))) redirect(`${back}?error=limit#reply`);
  const screen = screenCommunityText(body);
  await db.insert(communityComments).values({ id: newId(), postId, authorId: viewer.user.id, body, status: screen.status, heldReason: screen.reason });
  if (screen.reason === "risk_of_harm") await riskIncident(db, viewer.user.id, viewer.user.name, body, "community_comment");
  if (screen.status === "published") await db.update(communityPosts).set({ lastActivityAt: new Date() }).where(eq(communityPosts.id, postId));
  revalidatePath(back);
  redirect(`${back}${screen.status === "held" ? `?held=${screen.reason}${screen.help ? "&help=1" : ""}` : ""}#reply`);
}

export async function toggleThanks(formData: FormData): Promise<void> {
  const { viewer, db } = await requireMember();
  const targetType = String(formData.get("targetType")) === "comment" ? "comment" : "post";
  const targetId = str(formData, "targetId", 64);
  const back = str(formData, "back", 200);
  const where = and(eq(communityThanks.targetType, targetType), eq(communityThanks.targetId, targetId), eq(communityThanks.userId, viewer.user.id));
  const [existing] = await db.select().from(communityThanks).where(where);
  if (existing) await db.delete(communityThanks).where(where);
  else await db.insert(communityThanks).values({ targetType, targetId, userId: viewer.user.id });
  redirect(back.startsWith("/community") ? back : "/community");
}

/** Authors can remove their own post or comment. */
export async function deleteOwn(formData: FormData): Promise<void> {
  const { viewer, db } = await requireMember();
  const type = String(formData.get("targetType"));
  const id = str(formData, "targetId", 64);
  if (type === "post") {
    await db.update(communityPosts).set({ status: "removed", heldReason: "author" }).where(and(eq(communityPosts.id, id), eq(communityPosts.authorId, viewer.user.id)));
    redirect("/community");
  }
  const [c] = await db.select().from(communityComments).where(and(eq(communityComments.id, id), eq(communityComments.authorId, viewer.user.id)));
  if (c) await db.update(communityComments).set({ status: "removed", heldReason: "author" }).where(eq(communityComments.id, id));
  redirect(c ? `/community/p/${c.postId}` : "/community");
}

/* ───────────────────────────── Reports ────────────────────────────────── */

const REPORT_TARGETS: ReportTarget[] = ["post", "comment", "conversation", "user"];
const REASONS = new Set(["unsafe_advice", "harassment", "spam", "privacy", "selling", "other"]);

export async function reportContent(formData: FormData): Promise<void> {
  const { viewer, db } = await requireMember();
  const targetType = String(formData.get("targetType")) as ReportTarget;
  const targetId = str(formData, "targetId", 64);
  const reason = String(formData.get("reason"));
  const back = str(formData, "back", 200);
  if (!REPORT_TARGETS.includes(targetType) || !REASONS.has(reason)) redirect("/community");
  if (targetType === "conversation") {
    // Only a participant can report a conversation — and that is what lets moderators read it.
    const [c] = await db.select().from(conversations).where(and(eq(conversations.id, targetId), or(eq(conversations.userA, viewer.user.id), eq(conversations.userB, viewer.user.id))));
    if (!c) redirect("/community/messages");
  }
  await db.insert(communityReports).values({ id: newId(), targetType, targetId, reporterId: viewer.user.id, reason, details: maskContacts(str(formData, "details", 600)) || null });
  redirect(`${back.startsWith("/community") ? back : "/community"}${back.includes("?") ? "&" : "?"}reported=1`);
}

/* ───────────────────────────── Private messages ───────────────────────── */

export async function startConversation(formData: FormData): Promise<void> {
  const { viewer, db } = await requireMember();
  const to = str(formData, "to", 64);
  const body = str(formData, "body", 2000);
  const back = str(formData, "back", 200) || "/community";
  const eligibility = await dmEligibility(db, viewer.user.id, to);
  if (eligibility !== "ok") redirect(`${back}${back.includes("?") ? "&" : "?"}dm=${eligibility}`);
  if (body.length < 2) redirect(back);

  const [a, b] = pairKey(viewer.user.id, to);
  let [conv] = await db.select().from(conversations).where(and(eq(conversations.userA, a), eq(conversations.userB, b)));
  if (!conv) {
    [conv] = await db.insert(conversations).values({ id: newId(), userA: a, userB: b, requestedBy: viewer.user.id }).returning();
  } else if (conv.status === "declined") {
    await db.update(conversations).set({ status: "requested", requestedBy: viewer.user.id }).where(eq(conversations.id, conv.id));
  }
  const help = await sendInto(db, conv!.id, viewer.user.id, body);
  redirect(`/community/messages/${conv!.id}${help ? "?help=1" : ""}`);
}

async function sendInto(db: Awaited<ReturnType<typeof getDb>>, conversationId: string, senderId: string, body: string): Promise<boolean> {
  await db.insert(directMessages).values({ id: newId(), conversationId, senderId, body });
  await db.update(conversations).set({ lastMessageAt: new Date() }).where(eq(conversations.id, conversationId));
  // Private messages are not read by moderators. If the writer seems to be at
  // risk, they see the help panel; nothing is shared unless a participant reports.
  return screenInput(body, "question_prep").action === "escalate";
}

async function myConversation(conversationId: string) {
  const { viewer, db, profile } = await requireMember();
  const [conv] = await db
    .select()
    .from(conversations)
    .where(and(eq(conversations.id, conversationId), or(eq(conversations.userA, viewer.user.id), eq(conversations.userB, viewer.user.id))));
  if (!conv) redirect("/community/messages");
  return { viewer, db, profile, conv };
}

export async function sendDirectMessage(formData: FormData): Promise<void> {
  const id = str(formData, "conversationId", 64);
  const { viewer, db, conv } = await myConversation(id);
  const body = str(formData, "body", 2000);
  const back = `/community/messages/${id}`;
  if (!body || conv.status === "blocked" || conv.status === "declined") redirect(back);
  // Until the other person accepts, the requester can't send more than one follow-up.
  if (conv.status === "requested" && conv.requestedBy === viewer.user.id) {
    const sent = await db.select({ id: directMessages.id }).from(directMessages).where(eq(directMessages.conversationId, id));
    if (sent.length >= 2) redirect(`${back}?wait=1`);
  }
  const help = await sendInto(db, id, viewer.user.id, body);
  redirect(`${back}${help ? "?help=1" : ""}`);
}

export async function respondConversation(formData: FormData): Promise<void> {
  const id = str(formData, "conversationId", 64);
  const { viewer, db, conv } = await myConversation(id);
  const decision = String(formData.get("decision"));
  if (decision === "block") {
    await db.update(conversations).set({ status: "blocked", blockedBy: viewer.user.id }).where(eq(conversations.id, id));
    await audit(db, viewer.user.id, "conversation.blocked", "conversation", id);
    redirect("/community/messages?blocked=1");
  }
  if (conv.requestedBy === viewer.user.id || conv.status !== "requested") redirect(`/community/messages/${id}`);
  await db.update(conversations).set({ status: decision === "accept" ? "accepted" : "declined" }).where(eq(conversations.id, id));
  redirect(decision === "accept" ? `/community/messages/${id}` : "/community/messages");
}

export async function unblockConversation(formData: FormData): Promise<void> {
  const id = str(formData, "conversationId", 64);
  const { viewer, db, conv } = await myConversation(id);
  if (conv.status === "blocked" && conv.blockedBy === viewer.user.id) {
    await db.update(conversations).set({ status: "accepted", blockedBy: null }).where(eq(conversations.id, id));
  }
  redirect(`/community/messages/${id}`);
}
