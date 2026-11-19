/**
 * Authorisation. Every page and every server action calls one of these
 * before touching data — server actions are reachable by direct POST, so
 * the check can never live only in the UI.
 *
 * Who sees what:
 *  - Caregiver: the children they are linked to.
 *  - Specialist: children assigned to them, and only once the family has
 *    granted the `service` consent.
 *  - Director: aggregate numbers for their centre and its team. Never a
 *    child's notes, messages or logs.
 *  - Platform admin: verification, incidents and the redacted AI log.
 *    Never a child's record.
 */
import { redirect, notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { childCaregivers, childSpecialists, children } from "@/db/schema";
import { getViewer, type Viewer } from "./session";

export type Child = typeof children.$inferSelect;

export async function requireViewer(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return viewer;
}

export async function requireSpecialist(): Promise<Viewer & { orgId: string }> {
  const viewer = await requireViewer();
  const m = viewer.memberships.find((x) => x.role === "specialist");
  if (!m) redirect("/");
  return { ...viewer, orgId: m.orgId };
}

export async function requireDirector(): Promise<Viewer & { orgId: string; orgName: string }> {
  const viewer = await requireViewer();
  const m = viewer.memberships.find((x) => x.role === "director");
  if (!m) redirect("/");
  return { ...viewer, orgId: m.orgId, orgName: m.orgName };
}

export async function requirePlatformAdmin(): Promise<Viewer> {
  const viewer = await requireViewer();
  if (!viewer.isPlatformAdmin) redirect("/");
  return viewer;
}

/** A specialist may open a child only if assigned AND the record is active. */
export async function specialistChild(db: Db, viewer: Viewer, childId: string, opts: { allowAwaiting?: boolean } = {}): Promise<Child> {
  const [row] = await db
    .select({ child: children })
    .from(childSpecialists)
    .innerJoin(children, eq(children.id, childSpecialists.childId))
    .where(and(eq(childSpecialists.userId, viewer.user.id), eq(childSpecialists.childId, childId)));
  if (!row) notFound();
  if (row.child.status !== "active" && !(opts.allowAwaiting && row.child.status === "awaiting_consent")) notFound();
  return row.child;
}

export interface CaregiverLink {
  child: Child;
  relation: string;
  isLegalRepresentative: boolean;
}

export async function caregiverChildren(db: Db, viewer: Viewer): Promise<CaregiverLink[]> {
  return db
    .select({ child: children, relation: childCaregivers.relation, isLegalRepresentative: childCaregivers.isLegalRepresentative })
    .from(childCaregivers)
    .innerJoin(children, eq(children.id, childCaregivers.childId))
    .where(eq(childCaregivers.userId, viewer.user.id))
    .orderBy(children.createdAt);
}

export async function caregiverChild(db: Db, viewer: Viewer, childId: string): Promise<CaregiverLink> {
  const links = await caregiverChildren(db, viewer);
  const link = links.find((l) => l.child.id === childId);
  if (!link) notFound();
  return link;
}
