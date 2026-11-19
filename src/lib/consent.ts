/**
 * Consent is granular and unbundled: each purpose is granted and revoked
 * on its own, only by a legal representative, and every change is kept.
 * See docs/COMPLIANCE.md § Consent.
 */
import { and, eq, isNull } from "drizzle-orm";
import type { Db } from "@/db/client";
import { childCaregivers, children, consents, type ConsentPurpose, type Locale } from "@/db/schema";
import { newId } from "./ids";
import { audit } from "./audit";

/** Bump when the wording shown to families changes; old grants keep their version. */
export const CONSENT_TEXT_VERSION = "2026-11.1";

export const CONSENT_PURPOSES: ConsentPurpose[] = ["service", "ai_assist", "ai_cross_border", "research_contact"];

export async function activeConsents(db: Db, childId: string): Promise<Set<ConsentPurpose>> {
  const rows = await db
    .select({ purpose: consents.purpose })
    .from(consents)
    .where(and(eq(consents.childId, childId), isNull(consents.revokedAt)));
  return new Set(rows.map((r) => r.purpose));
}

export async function isLegalRepresentative(db: Db, userId: string, childId: string): Promise<boolean> {
  const rows = await db
    .select({ rep: childCaregivers.isLegalRepresentative })
    .from(childCaregivers)
    .where(and(eq(childCaregivers.childId, childId), eq(childCaregivers.userId, userId)));
  return rows[0]?.rep === true;
}

export async function setConsent(
  db: Db,
  opts: { childId: string; purpose: ConsentPurpose; granted: boolean; userId: string; locale: Locale },
): Promise<void> {
  if (!(await isLegalRepresentative(db, opts.userId, opts.childId))) {
    throw new Error("Only a legal representative can change consent.");
  }
  const current = await activeConsents(db, opts.childId);
  const has = current.has(opts.purpose);

  if (opts.granted && !has) {
    await db.insert(consents).values({
      id: newId(),
      childId: opts.childId,
      purpose: opts.purpose,
      grantedBy: opts.userId,
      textVersion: CONSENT_TEXT_VERSION,
      locale: opts.locale,
    });
    await audit(db, opts.userId, "consent.granted", "child", opts.childId, { purpose: opts.purpose, version: CONSENT_TEXT_VERSION });
    if (opts.purpose === "service") {
      await db
        .update(children)
        .set({ status: "active", activatedAt: new Date() })
        .where(and(eq(children.id, opts.childId), eq(children.status, "awaiting_consent")));
    }
  } else if (!opts.granted && has) {
    await db
      .update(consents)
      .set({ revokedAt: new Date(), revokedBy: opts.userId })
      .where(and(eq(consents.childId, opts.childId), eq(consents.purpose, opts.purpose), isNull(consents.revokedAt)));
    await audit(db, opts.userId, "consent.revoked", "child", opts.childId, { purpose: opts.purpose });
    if (opts.purpose === "service") {
      // Withdrawing the service consent closes the shared record to the centre.
      await db.update(children).set({ status: "paused" }).where(eq(children.id, opts.childId));
    }
  }
}
