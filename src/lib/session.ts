/**
 * Sessions: an opaque random token in an httpOnly cookie; only its hash is
 * stored. No third-party identity provider, no JWT to leak claims.
 */
import { cookies } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { cache } from "react";
import { getDb, type Db } from "@/db/client";
import { childCaregivers, memberships, organizations, sessions, users, type Locale, type OrgRole } from "@/db/schema";
import { randomToken, sha256 } from "./ids";
import { config } from "./config";

const COOKIE = "av_session";
const LOCALE_COOKIE = "av_locale";
const SESSION_DAYS = 30;

export type User = typeof users.$inferSelect;

export interface Viewer {
  user: User;
  memberships: { orgId: string; orgName: string; role: OrgRole }[];
  isCaregiver: boolean;
  isPlatformAdmin: boolean;
}

export async function createSession(db: Db, userId: string): Promise<void> {
  const token = randomToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000);
  await db.insert(sessions).values({ tokenHash: sha256(token), userId, expiresAt });
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProduction,
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const db = await getDb();
    await db.delete(sessions).where(eq(sessions.tokenHash, sha256(token)));
  }
  jar.delete(COOKIE);
}

/** The signed-in person and what they can reach, or null. Cached per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const db = await getDb();
  const [row] = await db
    .select({ user: users })
    .from(sessions)
    .innerJoin(users, eq(users.id, sessions.userId))
    .where(and(eq(sessions.tokenHash, sha256(token)), gt(sessions.expiresAt, new Date())));
  if (!row) return null;

  return loadViewer(db, row.user);
});

export async function loadViewer(db: Db, user: User): Promise<Viewer> {
  const orgs = await db
    .select({ orgId: memberships.orgId, role: memberships.role, orgName: organizations.name })
    .from(memberships)
    .innerJoin(organizations, eq(organizations.id, memberships.orgId))
    .where(eq(memberships.userId, user.id));
  const [link] = await db
    .select({ childId: childCaregivers.childId })
    .from(childCaregivers)
    .where(eq(childCaregivers.userId, user.id))
    .limit(1);

  return {
    user,
    memberships: orgs,
    isCaregiver: !!link,
    isPlatformAdmin: user.platformRole === "platform_admin",
  };
}

const LOCALES: Locale[] = ["ru", "kk", "en"];

export async function getLocale(): Promise<Locale> {
  const viewer = await getViewer();
  if (viewer) return viewer.user.locale;
  const jar = await cookies();
  const c = jar.get(LOCALE_COOKIE)?.value as Locale | undefined;
  return c && LOCALES.includes(c) ? c : "ru";
}

export async function setLocaleCookie(locale: Locale): Promise<void> {
  const jar = await cookies();
  jar.set(LOCALE_COOKIE, locale, { sameSite: "lax", path: "/", maxAge: 365 * 86_400 });
}

/** Where a signed-in person lands. */
export function homeFor(viewer: Viewer): string {
  if (viewer.isPlatformAdmin) return "/admin";
  if (viewer.memberships.some((m) => m.role === "specialist")) return "/workspace";
  if (viewer.memberships.some((m) => m.role === "director")) return "/centre";
  if (viewer.isCaregiver) return "/family";
  return "/";
}
