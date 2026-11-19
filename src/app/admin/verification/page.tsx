import { eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { memberships, organizations, specialistProfiles, users } from "@/db/schema";
import { verifyOrganization, verifySpecialist } from "@/actions/admin";
import { VerificationChip } from "@/components/bits";
import { requirePlatformAdmin } from "@/lib/access";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

export default async function Verification({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const admin = await requirePlatformAdmin();
  const locale = admin.user.locale;
  const tr = translator(locale);
  const db = await getDb();
  const orgs = await db.select().from(organizations).orderBy(organizations.verificationStatus, organizations.name);
  const specs = await db
    .select({ p: specialistProfiles, name: users.name, email: users.email })
    .from(specialistProfiles)
    .innerJoin(users, eq(users.id, specialistProfiles.userId))
    .orderBy(specialistProfiles.verificationStatus);
  const orgOf = specs.length
    ? await db.select({ userId: memberships.userId, org: organizations.name }).from(memberships).innerJoin(organizations, eq(organizations.id, memberships.orgId)).where(inArray(memberships.userId, specs.map((s) => s.p.userId)))
    : [];

  return (
    <div className="stack-lg">
      {sp.error && <p className="note attention" role="alert">{tr(sp.error === "scope" ? "admin.scope" : "admin.evidence")}</p>}
      <section className="stack">
        <h2>{tr("nav.directory")}</h2>
        {orgs.map((o) => (
          <article key={o.id} className="panel stack">
            <div className="spread">
              <h3>{o.name}</h3>
              <VerificationChip locale={locale} status={o.verificationStatus} />
            </div>
            <p className="small muted">{tr(`kind.${o.kind}` as MessageKey)} · {o.city}{o.isDemo ? ` · ${tr("common.demo_org")}` : ""}</p>
            {o.verificationStatus === "verified" ? (
              <p className="small">{o.verificationScope} <span className="muted">({fmtDate(locale, o.verifiedAt)} → {fmtDate(locale, o.reverifyDueAt)})</span></p>
            ) : (
              <form action={verifyOrganization} className="stack">
                <input type="hidden" name="orgId" value={o.id} />
                <label className="field">{tr("admin.scope")}<textarea name="scope" rows={2} maxLength={600} /></label>
                <label className="row small" style={{ gap: 6 }}><input type="checkbox" name="list" defaultChecked /> {tr("admin.list_publicly")}</label>
                <div className="form-actions">
                  <button className="btn small" type="submit" name="decision" value="verify">{tr("admin.verify")}</button>
                  <button className="btn danger small" type="submit" name="decision" value="reject">{tr("admin.reject")}</button>
                </div>
              </form>
            )}
          </article>
        ))}
      </section>

      <section className="stack">
        <h2>{tr("centre.team")}</h2>
        <div className="panel-flush table-wrap">
          <table className="data">
            <thead><tr><th>{tr("centre.team.name")}</th><th>{tr("centre.team.profession")}</th><th>{tr("centre.team.verification")}</th><th>{tr("admin.evidence")}</th></tr></thead>
            <tbody>
              {specs.map(({ p, name, email }) => (
                <tr key={p.userId}>
                  <td>{name}<div className="small muted">{email} · {orgOf.find((o) => o.userId === p.userId)?.org}</div></td>
                  <td>{tr(`prof.${p.profession}` as MessageKey)}{p.registerNumber && <div className="small mono muted">{p.registerNumber}</div>}</td>
                  <td><VerificationChip locale={locale} status={p.verificationStatus} /></td>
                  <td style={{ minWidth: 260 }}>
                    {p.verificationStatus === "verified" ? (
                      <span className="small">{p.verificationEvidence}</span>
                    ) : (
                      <form action={verifySpecialist} className="stack" style={{ gap: 8 }}>
                        <input type="hidden" name="userId" value={p.userId} />
                        <input type="text" name="evidence" placeholder={p.profession === "psychologist" ? "State register entry checked, date" : "Diploma / certificate checked, date"} maxLength={400} />
                        <div className="form-actions">
                          <button className="btn small" type="submit" name="decision" value="verify">{tr("admin.verify")}</button>
                          <button className="btn danger small" type="submit" name="decision" value="reject">{tr("admin.reject")}</button>
                        </div>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
