"use server";

import { redirect } from "next/navigation";
import { and, eq, gt, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { childCaregivers, invitations, users } from "@/db/schema";
import { newId } from "@/lib/ids";
import { parseIdentifier } from "@/lib/identifier";
import { createSession, getLocale, getViewer } from "@/lib/session";
import { audit } from "@/lib/audit";

/**
 * Accept an invitation to a child's record.
 *  - A new person is created from the name and contact they give.
 *  - An existing account must sign in first: an invitation code never
 *    signs anyone into an account that already exists.
 *  - A legal-representative invitation requires the explicit confirmation.
 */
export async function acceptInvitation(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const db = await getDb();
  const [invite] = await db
    .select()
    .from(invitations)
    .where(and(eq(invitations.code, code), isNull(invitations.usedAt), gt(invitations.expiresAt, new Date())));
  if (!invite) redirect(`/join/${encodeURIComponent(code)}?error=invalid`);

  const relation = String(formData.get("relation") ?? "").trim().slice(0, 60);
  const confirmedRep = formData.get("legalRep") === "on";
  if (!relation) redirect(`/join/${code}?error=relation`);
  if (invite.kind === "legal_representative" && !confirmedRep) redirect(`/join/${code}?error=rep`);

  let userId: string;
  const viewer = await getViewer();
  if (viewer) {
    userId = viewer.user.id;
  } else {
    const name = String(formData.get("name") ?? "").trim().slice(0, 80);
    const id = parseIdentifier(String(formData.get("identifier") ?? ""));
    if (!name || !id) redirect(`/join/${code}?error=details`);
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(id.kind === "email" ? eq(users.email, id.value) : eq(users.phone, id.value));
    if (existing) redirect(`/login?next=${encodeURIComponent(`/join/${code}`)}`);
    userId = newId();
    await db.insert(users).values({
      id: userId,
      name,
      email: id.kind === "email" ? id.value : null,
      phone: id.kind === "phone" ? id.value : null,
      locale: await getLocale(),
    });
    await createSession(db, userId);
  }

  const [already] = await db
    .select()
    .from(childCaregivers)
    .where(and(eq(childCaregivers.childId, invite.childId), eq(childCaregivers.userId, userId)));
  if (!already) {
    await db.insert(childCaregivers).values({
      childId: invite.childId,
      userId,
      relation,
      isLegalRepresentative: invite.kind === "legal_representative",
    });
  }
  await db.update(invitations).set({ usedAt: new Date(), usedBy: userId }).where(eq(invitations.code, code));
  await audit(db, userId, "invitation.accepted", "child", invite.childId, { kind: invite.kind });

  redirect(invite.kind === "legal_representative" ? `/family/choices?child=${invite.childId}` : `/family?child=${invite.childId}`);
}
