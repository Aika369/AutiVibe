import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { childCaregivers, childSpecialists, specialistProfiles, users } from "@/db/schema";
import { inviteCaregiver, removeCaregiver } from "@/actions/family";
import { caregiverChild, requireViewer } from "@/lib/access";
import { translator, type MessageKey } from "@/lib/i18n";

export default async function PeoplePage({ params, searchParams }: { params: Promise<{ childId: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ childId }, sp] = await Promise.all([params, searchParams]);
  const viewer = await requireViewer();
  const db = await getDb();
  const link = await caregiverChild(db, viewer, childId);
  const tr = translator(viewer.user.locale);

  const family = await db
    .select({ c: childCaregivers, name: users.name })
    .from(childCaregivers)
    .innerJoin(users, eq(users.id, childCaregivers.userId))
    .where(eq(childCaregivers.childId, childId));
  const team = await db
    .select({ name: users.name, profession: specialistProfiles.profession, lead: childSpecialists.isLead })
    .from(childSpecialists)
    .innerJoin(users, eq(users.id, childSpecialists.userId))
    .leftJoin(specialistProfiles, eq(specialistProfiles.userId, childSpecialists.userId))
    .where(eq(childSpecialists.childId, childId));

  return (
    <div className="stack-lg">
      <section className="stack">
        <h2>{tr("centre.team")}</h2>
        <div className="panel-flush">
          <table className="data">
            <tbody>
              {team.map((p, i) => (
                <tr key={i}><td>{p.name}</td><td className="muted">{p.profession ? tr(`prof.${p.profession}` as MessageKey) : ""}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="stack">
        <h2>{tr("family.people")}</h2>
        <div className="panel-flush">
          <table className="data">
            <tbody>
              {family.map(({ c, name }) => (
                <tr key={c.userId}>
                  <td>{name}</td>
                  <td className="muted">{tr(`relation.${c.relation}` as MessageKey)}</td>
                  <td className="small">{c.isLegalRepresentative ? <span className="chip accent">{tr("family.legal_rep")}</span> : null}</td>
                  <td>
                    {link.isLegalRepresentative && !c.isLegalRepresentative && (
                      <form action={removeCaregiver}>
                        <input type="hidden" name="childId" value={childId} />
                        <input type="hidden" name="userId" value={c.userId} />
                        <button className="btn ghost small" type="submit">{tr("child.plan.remove")}</button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {link.isLegalRepresentative && (
          <div className="stack">
            {sp.code ? (
              <>
                <div className="code-display">{sp.code}</div>
                <p className="small muted">{tr("people.invite.body")}</p>
              </>
            ) : (
              <form action={inviteCaregiver}>
                <input type="hidden" name="childId" value={childId} />
                <button className="btn secondary" type="submit">{tr("people.invite")}</button>
              </form>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
