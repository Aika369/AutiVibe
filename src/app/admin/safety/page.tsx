import { desc } from "drizzle-orm";
import { getDb } from "@/db/client";
import { safetyIncidents } from "@/db/schema";
import { updateIncident } from "@/actions/admin";
import { requirePlatformAdmin } from "@/lib/access";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

export default async function Safety({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const admin = await requirePlatformAdmin();
  const locale = admin.user.locale;
  const tr = translator(locale);
  const db = await getDb();
  const rows = await db.select().from(safetyIncidents).orderBy(desc(safetyIncidents.createdAt)).limit(200);
  const order = { open: 0, triaged: 1, resolved: 2 } as const;
  rows.sort((a, b) => order[a.status] - order[b.status]);
  return (
    <div className="stack">
      {sp.error && <p className="note attention" role="alert">{tr("admin.resolution")}</p>}
      {rows.length === 0 && <p className="muted">{tr("admin.none")}</p>}
      {rows.map((r) => (
        <article key={r.id} className="panel stack" style={{ borderLeft: `4px solid ${r.status === "open" ? "var(--attention)" : r.status === "triaged" ? "var(--draft)" : "var(--line)"}` }}>
          <div className="spread">
            <div className="row">
              <span className={`chip ${r.kind === "risk_of_harm" ? "attention" : "plain"}`}>{tr(`incident.${r.kind}` as MessageKey)}</span>
              <span className="small muted mono">{r.source}</span>
            </div>
            <span className="small muted">{fmtDate(locale, r.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} · {tr(`istatus.${r.status}` as MessageKey)}</span>
          </div>
          <p>{r.summary}</p>
          {r.resolution && <p className="small note good">{r.resolution}</p>}
          {r.status !== "resolved" && (
            <form action={updateIncident} className="stack" style={{ gap: 8 }}>
              <input type="hidden" name="id" value={r.id} />
              {r.status === "triaged" && <textarea name="resolution" placeholder={tr("admin.resolution")} rows={2} maxLength={1000} />}
              <div className="form-actions">
                {r.status === "open" && <button className="btn small" type="submit" name="next" value="triaged">{tr("admin.triage")}</button>}
                {r.status === "triaged" && <button className="btn small" type="submit" name="next" value="resolved">{tr("admin.resolve")}</button>}
              </div>
            </form>
          )}
        </article>
      ))}
    </div>
  );
}
