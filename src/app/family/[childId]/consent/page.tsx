import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { consents, organizations, type ConsentPurpose } from "@/db/schema";
import { updateConsent } from "@/actions/family";
import { caregiverChild, requireViewer } from "@/lib/access";
import { CONSENT_PURPOSES, CONSENT_TEXT_VERSION, activeConsents } from "@/lib/consent";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

export default async function ConsentPage({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  const viewer = await requireViewer();
  const db = await getDb();
  const link = await caregiverChild(db, viewer, childId);
  const locale = viewer.user.locale;
  const tr = translator(locale);
  const active = await activeConsents(db, childId);
  const [org] = await db.select({ name: organizations.name }).from(organizations).where(eq(organizations.id, link.child.orgId));
  const history = await db.select().from(consents).where(eq(consents.childId, childId)).orderBy(desc(consents.grantedAt));
  const lastGrant = (p: ConsentPurpose) => history.find((h) => h.purpose === p && !h.revokedAt);

  return (
    <div className="stack">
      <p className="muted">{tr("consent.lede")}</p>
      {!link.isLegalRepresentative && <p className="note draft">{tr("consent.not_rep")}</p>}
      {CONSENT_PURPOSES.map((purpose) => {
        const on = active.has(purpose);
        const grant = lastGrant(purpose);
        return (
          <section key={purpose} className="panel stack" aria-labelledby={`c-${purpose}`}>
            <div className="spread">
              <h3 id={`c-${purpose}`}>{tr(`consent.${purpose}.title` as MessageKey)}</h3>
              <span className={`chip ${on ? "good" : "plain"}`}>{on ? tr("consent.given") : tr("consent.not_given")}</span>
            </div>
            <p>{tr(`consent.${purpose}.body` as MessageKey, { centre: org?.name ?? "" })}</p>
            <div className="spread">
              <span className="label">{purpose === "service" ? tr("consent.required") : tr("consent.optional")}</span>
              {grant && <span className="small muted">{fmtDate(locale, grant.grantedAt)} · {tr("consent.version", { v: grant.textVersion })}</span>}
            </div>
            {link.isLegalRepresentative && (
              <form action={updateConsent}>
                <input type="hidden" name="childId" value={childId} />
                <input type="hidden" name="purpose" value={purpose} />
                <input type="hidden" name="granted" value={on ? "0" : "1"} />
                <button className={`btn ${on ? "danger small" : ""}`} type="submit">{on ? tr("consent.withdraw") : tr("consent.give")}</button>
              </form>
            )}
          </section>
        );
      })}
      <p className="small muted">{tr("consent.version", { v: CONSENT_TEXT_VERSION })}</p>
    </div>
  );
}
