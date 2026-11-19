import Link from "next/link";
import { and, desc, eq, gt, gte, inArray, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { activityLogs, childSpecialists, children, invitations, messages, specialistProfiles } from "@/db/schema";
import { requireSpecialist } from "@/lib/access";
import { translator, type MessageKey } from "@/lib/i18n";

const DAY = 86_400_000;

export default async function Workspace({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const viewer = await requireSpecialist();
  const db = await getDb();
  const tr = translator(viewer.user.locale);
  const [profile] = await db.select().from(specialistProfiles).where(eq(specialistProfiles.userId, viewer.user.id));
  const blocked = !profile || (profile.profession === "psychologist" && profile.verificationStatus !== "verified");

  const kids = await db
    .select({ c: children })
    .from(childSpecialists)
    .innerJoin(children, eq(children.id, childSpecialists.childId))
    .where(eq(childSpecialists.userId, viewer.user.id))
    .orderBy(children.displayName);
  const ids = kids.map((k) => k.c.id);
  const now = Date.now();

  const logs = ids.length
    ? await db.select({ childId: activityLogs.childId, doneAt: activityLogs.doneAt }).from(activityLogs).where(and(inArray(activityLogs.childId, ids), gte(activityLogs.doneAt, new Date(now - 60 * DAY)))).orderBy(desc(activityLogs.doneAt))
    : [];
  const msgs = ids.length
    ? await db.select({ childId: messages.childId, side: messages.authorSide, at: messages.createdAt }).from(messages).where(inArray(messages.childId, ids)).orderBy(desc(messages.createdAt))
    : [];
  const codes = ids.length
    ? await db.select({ childId: invitations.childId, code: invitations.code }).from(invitations).where(and(inArray(invitations.childId, ids), isNull(invitations.usedAt), eq(invitations.kind, "legal_representative"), gt(invitations.expiresAt, new Date())))
    : [];

  const rows = kids.map(({ c }) => {
    const mine = logs.filter((l) => l.childId === c.id);
    const week = mine.filter((l) => now - l.doneAt.getTime() < 7 * DAY).length;
    const last = mine[0]?.doneAt;
    const thread = msgs.filter((m) => m.childId === c.id);
    let waiting = 0;
    for (const m of thread) { if (m.side === "family") waiting++; else break; }
    return { c, week, last, waiting, code: codes.find((x) => x.childId === c.id)?.code };
  });
  rows.sort((a, b) => b.waiting - a.waiting || (a.c.status === "active" ? 0 : 1) - (b.c.status === "active" ? 0 : 1));

  const lastLabel = (d?: Date) => {
    if (!d) return tr("ws.never");
    const days = Math.floor((now - d.getTime()) / DAY);
    return days === 0 ? tr("ws.today") : tr("ws.days_ago", { n: days });
  };

  return (
    <div className="page stack">
      <div className="page-head">
        <div className="spread">
          <h1>{tr("ws.title")}</h1>
          {!blocked && <Link className="btn" href="/workspace/new">{tr("ws.add")}</Link>}
        </div>
        {(blocked || sp.blocked) && <p className="note attention">{tr("ws.pending_verification")}</p>}
      </div>
      {rows.length === 0 ? (
        <p className="note">{tr("ws.empty")}</p>
      ) : (
        <div className="panel-flush table-wrap">
          <table className="data">
            <thead>
              <tr>
                <th>{tr("ws.col.child")}</th>
                <th>{tr("ws.col.status")}</th>
                <th className="num">{tr("ws.col.practice")}</th>
                <th>{tr("ws.col.last")}</th>
                <th className="num">{tr("ws.col.messages")}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.c.id} className="link-row">
                  <td>
                    <Link className="row-link" href={`/workspace/children/${r.c.id}`}>{r.c.displayName}</Link>
                    <div className="small muted">{new Date().getFullYear() - r.c.birthYear} · {tr(`lang.${r.c.homeLanguage}` as MessageKey)}</div>
                  </td>
                  <td>
                    {r.c.status === "active" ? (
                      <span className="chip good">{tr("status.active")}</span>
                    ) : (
                      <div className="stack" style={{ gap: 4 }}>
                        <span className="chip draft">{tr(`status.${r.c.status}` as MessageKey)}</span>
                        {r.code && <span className="small mono muted">{r.code}</span>}
                      </div>
                    )}
                  </td>
                  <td className="num">{r.c.status === "active" ? r.week : "—"}</td>
                  <td className="small">{r.c.status === "active" ? <span className={r.last && now - r.last.getTime() < 7 * DAY ? "" : "muted"}>{lastLabel(r.last)}</span> : "—"}</td>
                  <td className="num">{r.waiting ? <span className="chip attention">{r.waiting}</span> : <span className="muted">0</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
