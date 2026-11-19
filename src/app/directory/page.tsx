import type { Metadata } from "next";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { organizations } from "@/db/schema";
import { reportDirectoryProblem } from "@/actions/public";
import { VerificationChip } from "@/components/bits";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";
import { getLocale, getViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Directory" };

export default async function Directory({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const [viewer, locale] = await Promise.all([getViewer(), getLocale()]);
  const tr = translator(locale);
  const db = await getDb();
  const all = await db
    .select()
    .from(organizations)
    .where(and(eq(organizations.verificationStatus, "verified"), eq(organizations.listedPublicly, true)))
    .orderBy(organizations.city, organizations.name);
  const cities = [...new Set(all.map((o) => o.city))];
  const list = sp.city ? all.filter((o) => o.city === sp.city) : all;

  return (
    <div className="page medium stack-lg">
      <div className="page-head">
        <h1>{tr("dir.title")}</h1>
        <p className="lede">{tr("dir.lede")}</p>
      </div>
      {sp.reported && <p className="note good" role="status">{tr("child.report.sent")}</p>}
      <form className="row" method="get">
        <label className="field" style={{ minWidth: 220 }}>
          {tr("dir.city")}
          <select name="city" defaultValue={sp.city ?? ""}>
            <option value="">{tr("dir.all_cities")}</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <button className="btn secondary" type="submit" style={{ alignSelf: "flex-end" }}>{tr("dir.filter")}</button>
      </form>
      {list.length === 0 && <p className="muted">{tr("dir.empty")}</p>}
      {list.map((o) => (
        <article key={o.id} className="panel stack">
          <div className="spread">
            <h2 style={{ fontSize: 20 }}>{o.name}</h2>
            <VerificationChip locale={locale} status={o.verificationStatus} />
          </div>
          <p className="small muted">
            {tr(`kind.${o.kind}` as MessageKey)} · {o.city} · {tr("dir.languages")}: {o.languages.map((l) => tr(`lang.${l}` as MessageKey)).join(", ")}
            {o.isDemo ? ` · ${tr("common.demo_org")}` : ""}
          </p>
          {o.description && <p>{o.description}</p>}
          <div className="row">{o.services.map((s) => <span key={s} className="chip plain">{tr(`svc.${s}` as MessageKey)}</span>)}</div>
          <div className="note small">
            <strong>{tr("dir.checked")}: </strong>{o.verificationScope}
            <div className="muted" style={{ marginTop: 4 }}>{tr("dir.verified_on", { date: fmtDate(locale, o.verifiedAt), next: fmtDate(locale, o.reverifyDueAt) })}</div>
          </div>
          {o.contact && <p className="mono small">{o.contact}</p>}
          {viewer && (
            <details>
              <summary className="small" style={{ cursor: "pointer", color: "var(--accent-ink)" }}>{tr("dir.report")}</summary>
              <form action={reportDirectoryProblem} className="stack" style={{ marginTop: 8 }}>
                <input type="hidden" name="orgName" value={o.name} />
                <textarea name="text" rows={2} required minLength={5} maxLength={1000} />
                <button className="btn secondary small" type="submit">{tr("messages.send")}</button>
              </form>
            </details>
          )}
        </article>
      ))}
    </div>
  );
}
