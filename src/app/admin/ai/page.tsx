import { count, desc, gte } from "drizzle-orm";
import { getDb } from "@/db/client";
import { aiRuns } from "@/db/schema";
import { POLICY_VERSION } from "@/ai/policy";
import { requirePlatformAdmin } from "@/lib/access";
import { config } from "@/lib/config";
import { fmtDate, translator } from "@/lib/i18n";

export default async function AiLog() {
  const admin = await requirePlatformAdmin();
  const locale = admin.user.locale;
  const tr = translator(locale);
  const db = await getDb();
  const since = new Date(Date.now() - 30 * 86_400_000);
  const rows = await db.select().from(aiRuns).orderBy(desc(aiRuns.createdAt)).limit(60);
  const byAction = await db.select({ a: aiRuns.guardrailAction, n: count() }).from(aiRuns).where(gte(aiRuns.createdAt, since)).groupBy(aiRuns.guardrailAction);
  const byFeature = await db.select({ f: aiRuns.feature, p: aiRuns.provider, n: count() }).from(aiRuns).where(gte(aiRuns.createdAt, since)).groupBy(aiRuns.feature, aiRuns.provider);
  return (
    <div className="stack-lg">
      <section className="stats">
        {(["allow", "redirect", "escalate", "blocked_output"] as const).map((a) => (
          <div key={a} className="stat">
            <span className="label">{a}</span>
            <span className="stat-value">{byAction.find((x) => x.a === a)?.n ?? 0}</span>
            <span className="stat-sub">30 d</span>
          </div>
        ))}
      </section>
      <section className="panel stack">
        <div className="spread">
          <h2>{tr("admin.tab.ai")}</h2>
          <span className="small mono muted">policy {POLICY_VERSION} · {config.ai.provider}/{config.ai.residency}</span>
        </div>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Feature</th><th>Provider</th><th className="num">Runs (30 d)</th></tr></thead>
            <tbody>{byFeature.map((r, i) => <tr key={i}><td className="mono">{r.f}</td><td className="mono">{r.p}</td><td className="num">{r.n}</td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="panel-flush table-wrap">
        <table className="data">
          <thead><tr><th>When</th><th>Feature</th><th>Guardrail</th><th>Decision</th><th>Input (redacted)</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="small muted" style={{ whiteSpace: "nowrap" }}>{fmtDate(locale, r.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                <td className="mono small">{r.feature}<div className="muted">{r.provider}{r.model ? ` · ${r.model}` : ""}</div></td>
                <td><span className={`chip ${r.guardrailAction === "allow" ? "plain" : r.guardrailAction === "escalate" || r.guardrailAction === "blocked_output" ? "attention" : "draft"}`}>{r.guardrailAction}</span>{r.guardrailCategories.length > 0 && <div className="small muted mono">{r.guardrailCategories.join(", ")}</div>}</td>
                <td className="small">{r.humanDecision ?? "—"}</td>
                <td className="small" style={{ maxWidth: 380 }}>{r.inputRedacted.slice(0, 220)}{r.inputRedacted.length > 220 ? "…" : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
