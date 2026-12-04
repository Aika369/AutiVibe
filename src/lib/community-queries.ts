import { and, count, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "@/db/client";
import { communityComments, communityPosts, communityProfiles, communityThanks, conversations, type PostKind } from "@/db/schema";
import { authorInfo, type AuthorInfo } from "./community";

export type PostRow = typeof communityPosts.$inferSelect & {
  comments: number;
  thanks: number;
  specialistAnswered: boolean;
  author: AuthorInfo | undefined;
};

export async function listPosts(
  db: Db,
  opts: { groupSlug?: string; kind?: PostKind; tag?: string; unansweredBySpecialist?: boolean; limit?: number },
): Promise<PostRow[]> {
  const where = [eq(communityPosts.status, "published")];
  if (opts.groupSlug) where.push(eq(communityPosts.groupSlug, opts.groupSlug));
  if (opts.kind) where.push(eq(communityPosts.kind, opts.kind));
  if (opts.tag) where.push(sql`${communityPosts.tags} @> ${JSON.stringify([opts.tag])}::jsonb`);
  const posts = await db
    .select()
    .from(communityPosts)
    .where(and(...where))
    .orderBy(desc(communityPosts.lastActivityAt))
    .limit(opts.limit ?? 40);
  const ids = posts.map((p) => p.id);
  if (ids.length === 0) return [];

  const [commentCounts, thankCounts, commenters] = await Promise.all([
    db.select({ postId: communityComments.postId, n: count() }).from(communityComments).where(and(inArray(communityComments.postId, ids), eq(communityComments.status, "published"))).groupBy(communityComments.postId),
    db.select({ id: communityThanks.targetId, n: count() }).from(communityThanks).where(and(eq(communityThanks.targetType, "post"), inArray(communityThanks.targetId, ids))).groupBy(communityThanks.targetId),
    db.select({ postId: communityComments.postId, authorId: communityComments.authorId }).from(communityComments).where(and(inArray(communityComments.postId, ids), eq(communityComments.status, "published"))),
  ]);
  const authors = await authorInfo(db, [...posts.map((p) => p.authorId), ...commenters.map((c) => c.authorId)]);
  const answered = new Set(commenters.filter((c) => authors.get(c.authorId)?.verifiedSpecialist).map((c) => c.postId));

  let rows: PostRow[] = posts.map((p) => ({
    ...p,
    comments: commentCounts.find((c) => c.postId === p.id)?.n ?? 0,
    thanks: thankCounts.find((c) => c.id === p.id)?.n ?? 0,
    specialistAnswered: answered.has(p.id),
    author: authors.get(p.authorId),
  }));
  if (opts.unansweredBySpecialist) rows = rows.filter((r) => r.kind === "question" && !r.specialistAnswered);
  return rows;
}

export async function getProfile(db: Db, userId: string) {
  const [p] = await db.select().from(communityProfiles).where(eq(communityProfiles.userId, userId));
  return p ?? null;
}

/** Message requests waiting for this user's answer. */
export async function pendingRequests(db: Db, userId: string): Promise<number> {
  const rows = await db
    .select({ id: conversations.id, a: conversations.userA, b: conversations.userB, by: conversations.requestedBy })
    .from(conversations)
    .where(eq(conversations.status, "requested"));
  return rows.filter((r) => (r.a === userId || r.b === userId) && r.by !== userId).length;
}
