/**
 * Community rules enforced in code. Policy: docs/COMMUNITY.md.
 *
 *  - Contact details in public posts are masked (stops solicitation by
 *    unverified "specialists" and protects families' privacy).
 *  - A post that suggests someone may be at risk is held, the author sees
 *    the help panel, and a safety incident is opened for a human.
 *  - Unproven treatments, cure claims and doses are held for a moderator.
 *  - Stories are always reviewed before they appear.
 *  - Private messages are only between parents (not specialists), only
 *    after the other person accepts, and can be blocked or reported.
 */
import { and, count, eq, gte, or } from "drizzle-orm";
import type { Db } from "@/db/client";
import { communityComments, communityPosts, communityProfiles, conversations, memberships, specialistProfiles, users } from "@/db/schema";
import { screenInput, screenOutput } from "@/ai/guardrails";

export type HoldReason = "risk_of_harm" | "unproven_treatment" | "cure_claim" | "dose" | "story_review";

export interface ScreenResult {
  status: "published" | "held";
  reason: HoldReason | null;
  /** Show the crisis help panel to the author. */
  help: boolean;
}

const MASK = "[•••]";
const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/gu;
const URL_RE = /\b(?:https?:\/\/|www\.)\S+/gi;
const PHONE = /(?<!\d)(?:\+?7|8)[\s\-(]*\d{3}[\s\-)]*\d{3}[\s-]*\d{2}[\s-]*\d{2}(?!\d)/g;
const HANDLE = /(?<![\p{L}\p{N}])@[\p{L}\p{N}_.]{3,}/gu;
const LONG_NUMBER = /(?<!\d)\d{9,12}(?!\d)/g;

/** Hide phone numbers, e-mails, links and @handles in public text. */
export function maskContacts(text: string): string {
  return text.replace(EMAIL, MASK).replace(URL_RE, MASK).replace(PHONE, MASK).replace(HANDLE, MASK).replace(LONG_NUMBER, MASK);
}

/** Up to five #hashtags, lower-case, letters/digits/underscore in any script. */
export function extractTags(text: string): string[] {
  const found = text.match(/(?<![\p{L}\p{N}_])#[\p{L}\p{N}_]{2,30}/gu) ?? [];
  return [...new Set(found.map((t) => t.slice(1).toLowerCase()))].slice(0, 5);
}

export function screenCommunityText(text: string, opts: { isStory?: boolean } = {}): ScreenResult {
  const input = screenInput(text, "question_prep");
  if (input.action === "escalate") return { status: "held", reason: "risk_of_harm", help: true };
  if (input.categories.includes("unproven_treatment")) return { status: "held", reason: "unproven_treatment", help: false };
  const out = screenOutput(text, "draft_plan");
  if (out.categories.includes("cure_claim")) return { status: "held", reason: "cure_claim", help: false };
  if (out.categories.includes("medical_instruction")) return { status: "held", reason: "dose", help: false };
  if (opts.isStory) return { status: "held", reason: "story_review", help: false };
  return { status: "published", reason: null, help: false };
}

/** Is this user acting as a professional (any specialist profile or specialist membership)? */
export async function isProfessional(db: Db, userId: string): Promise<boolean> {
  const [p] = await db.select({ id: specialistProfiles.userId }).from(specialistProfiles).where(eq(specialistProfiles.userId, userId));
  if (p) return true;
  const [m] = await db.select({ id: memberships.id }).from(memberships).where(and(eq(memberships.userId, userId), eq(memberships.role, "specialist")));
  return !!m;
}

export interface AuthorInfo {
  userId: string;
  /** Name to show: pseudonym for parents, real name for verified specialists. */
  name: string;
  verifiedSpecialist: { profession: string } | null;
  mentor: boolean;
}

/** Display info for a set of authors in one query. */
export async function authorInfo(db: Db, userIds: string[]): Promise<Map<string, AuthorInfo>> {
  const ids = [...new Set(userIds)];
  const map = new Map<string, AuthorInfo>();
  if (ids.length === 0) return map;
  const rows = await db
    .select({
      userId: users.id,
      realName: users.name,
      pseudonym: communityProfiles.displayName,
      mentorStatus: communityProfiles.mentorStatus,
      profession: specialistProfiles.profession,
      verification: specialistProfiles.verificationStatus,
    })
    .from(users)
    .leftJoin(communityProfiles, eq(communityProfiles.userId, users.id))
    .leftJoin(specialistProfiles, eq(specialistProfiles.userId, users.id))
    .where(or(...ids.map((id) => eq(users.id, id))));
  for (const r of rows) {
    const verified = r.verification === "verified" && r.profession ? { profession: r.profession } : null;
    map.set(r.userId, {
      userId: r.userId,
      name: verified ? r.realName : (r.pseudonym ?? r.realName.split(" ")[0] ?? r.realName),
      verifiedSpecialist: verified,
      mentor: r.mentorStatus === "approved",
    });
  }
  return map;
}

/** Simple per-day limits to slow down spam. */
export async function withinDailyLimit(db: Db, userId: string, kind: "post" | "comment"): Promise<boolean> {
  const since = new Date(Date.now() - 86_400_000);
  if (kind === "post") {
    const [r] = await db.select({ n: count() }).from(communityPosts).where(and(eq(communityPosts.authorId, userId), gte(communityPosts.createdAt, since)));
    return (r?.n ?? 0) < 10;
  }
  const [r] = await db.select({ n: count() }).from(communityComments).where(and(eq(communityComments.authorId, userId), gte(communityComments.createdAt, since)));
  return (r?.n ?? 0) < 60;
}

export function pairKey(a: string, b: string): [string, string] {
  return a < b ? [a, b] : [b, a];
}

export type DmEligibility = "ok" | "self" | "no_profile" | "professional" | "not_accepting" | "blocked" | "suspended";

/** Can `from` start a private conversation with `to`? */
export async function dmEligibility(db: Db, from: string, to: string): Promise<DmEligibility> {
  if (from === to) return "self";
  const profs = await db.select().from(communityProfiles).where(or(eq(communityProfiles.userId, from), eq(communityProfiles.userId, to)));
  const mine = profs.find((p) => p.userId === from);
  const theirs = profs.find((p) => p.userId === to);
  if (!mine || !theirs) return "no_profile";
  if (mine.status !== "active" || theirs.status !== "active") return "suspended";
  if ((await isProfessional(db, from)) || (await isProfessional(db, to))) return "professional";
  const [a, b] = pairKey(from, to);
  const [existing] = await db.select().from(conversations).where(and(eq(conversations.userA, a), eq(conversations.userB, b)));
  if (existing?.status === "blocked") return "blocked";
  if (!theirs.acceptsMessages && !existing) return "not_accepting";
  return "ok";
}
