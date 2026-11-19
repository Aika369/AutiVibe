import { and, count, eq, gte, inArray, isNotNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { activityLogs, aiRuns, childSpecialists, children, memberships, messages, organizations, specialistProfiles, users } from "@/db/schema";
import { inviteSpecialist } from "@/actions/centre";
import { Meter, VerificationChip } from "@/components/bits";
import { requireDirector } from "@/lib/access";
import { computeCentreMetrics, type CentreMetrics } from "@/lib/metrics";
import { fmtNumber, fmtPercent, translator, type MessageKey } from "@/lib/i18n";

/** Per-seat price used for the invoice estimate (KZT per active child per month). */
const SEAT_PRICE_KZT = 2_200;

type Row = { key: string; value: string; raw: number | null; target: number; targetLabel: string; better: "higher" | "lower" };

export default async function CentreDashboard({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const director = await requireDirector();
  const db = await getDb();
  const locale = director.user.locale;
  const tr = translator(locale);

  const [org] = await db.select().from(organizations).where(eq(organizations.id, director.orgId));
  const kids = await db.select({ id: children.id, status: children.status, activatedAt: children.activatedAt }).from(children).where(eq(children.orgId, director.orgId));
  const ids = kids.map((k) => k.id);
  const [logs, msgs] = ids.length
    ? await Promise.all([
        db.select({ childId: activityLogs.childId, doneAt: activityLogs.doneAt }).from(activityLogs).where(inArray(activityLogs.childId, ids)),
        db.select({ childId: messages.childId, authorSide: messages.authorSide, createdAt: messages.createdAt }).from(messages).where(inArray(messages.childId, ids)),
      ])
    : [[], []];
  const m: CentreMetrics = computeCentreMetrics({ children: kids, logs, messages: msgs });

  const hours = (h: number | null) => (h === null ? tr("m.na") : tr("unit.hours", { n: fmtNumber(locale, h, { maximumFractionDigits: 1 }) }));
  const rows: Row[] = [
    { key: "activation", value: fmtPercent(locale, m.activationRate), raw: m.activationRate, target: 0.5, targetLabel: "≥ 50%", better: "higher" },
    { key: "ttfv", value: hours(m.medianHoursToFirstValue), raw: m.medianHoursToFirstValue, target: 48, targetLabel: `< ${tr("unit.hours", { n: 48 })}`, better: "lower" },
    { key: "weekly", value: fmtPercent(locale, m.weeklyEngagement), raw: m.weeklyEngagement, target: 0.55, targetLabel: "≥ 55%", better: "higher" },
    { key: "completions", value: m.medianCompletionsPerEngagedFamily === null ? tr("m.na") : fmtNumber(locale, m.medianCompletionsPerEngagedFamily), raw: m.medianCompletionsPerEngagedFamily, target: 3, targetLabel: "≥ 3", better: "higher" },
    { key: "r4", value: fmtPercent(locale, m.retention4w), raw: m.retention4w, target: 0.45, targetLabel: "≥ 45%", better: "higher" },
    { key: "r12", value: fmtPercent(locale, m.retention12w), raw: m.retention12w, target: 0.3, targetLabel: "≥ 30%", better: "higher" },
    { key: "response", value: hours(m.medianResponseHours), raw: m.medianResponseHours, target: 24, targetLabel: `< ${tr("unit.hours", { n: 24 })}`, better: "lower" },
  ];
  const status = (r: Row) => (r.raw === null ? "plain" : (r.better === "higher" ? r.raw >= r.target : r.raw < r.target) ? "good" : "attention");

  const team = await db
    .select({ id: users.id, name: users.name, profession: specialistProfiles.profession, ver: specialistProfiles.verificationStatus })
    .from(memberships)
    .innerJoin(users, eq(users.id, memberships.userId))
    .leftJoin(specialistProfiles, eq(specialistProfiles.userId, users.id))
    .where(and(eq(memberships.orgId, director.orgId), eq(memberships.role, "specialist")));
  const caseload = ids.length
    ? await db.select({ userId: childSpecialists.userId, n: count() }).from(childSpecialists).where(inArray(childSpecialists.childId, ids)).groupBy(childSpecialists.userId)
    : [];

  const since = new Date(Date.now() - 30 * 86_400_000);
  const teamIds = team.map((t) => t.id);
  const decisions = teamIds.length
    ? await db
        .select({ d: aiRuns.humanDecision, n: count() })
        .from(aiRuns)
        .where(and(eq(aiRuns.feature, "draft_plan"), inArray(aiRuns.actorId, teamIds), gte(aiRuns.createdAt, since), isNotNull(aiRuns.humanDecision)))
        .groupBy(aiRuns.humanDecision)
    : [];
  const dn = (k: string) => decisions.find((d) => d.d === k)?.n ?? 0;
  const totalDecisions = dn("accepted") + dn("edited") + dn("discarded");

  return (
    <div className="page stack-lg">
      <div className="page-head">
        <span className="label">{org?.name}</span>
        <h1>{tr("centre.title")}</h1>
        <p className="note small">{tr("centre.privacy")}</p>
      </div>

      <section className="stats" aria-label={tr("centre.seats")}>
        <div className="stat">
          <span className="label">{tr("centre.seats")}</span>
          <span className="stat-value">{m.activeChildren}<span className="muted" style={{ fontSize: 16 }}> / {org?.seatsContracted ?? 0}</span></span>
          <span className="stat-sub">{tr("centre.seats.body", { active: m.activeChildren, contracted: org?.seatsContracted ?? 0 })}</span>
        </div>
        <div className="stat">
          <span className="label">{tr("status.awaiting_consent")}</span>
          <span className="stat-value">{m.awaitingConsent}</span>
        </div>
        <div className="stat">
          <span className="label">{tr("centre.invoice")}</span>
          <span className="stat-value">{fmtNumber(locale, m.activeChildren * SEAT_PRICE_KZT)} ₸</span>
          <span className="stat-sub">{tr("centre.invoice.body", { n: m.activeChildren, price: fmtNumber(locale, SEAT_PRICE_KZT) })}</span>
        </div>
        <div className="stat">
          <span className="label">{tr("m.waiting")}</span>
          <span className="stat-value" style={{ color: m.familyMessagesWaitingOver24h ? "var(--attention)" : undefined }}>{m.familyMessagesWaitingOver24h}</span>
        </div>
      </section>

      <section className="stack">
        <h2>{tr("centre.engagement")}</h2>
        <div className="panel-flush table-wrap">
          <table className="data">
            <thead><tr><th>{tr("centre.metric")}</th><th className="num">{tr("centre.value")}</th><th className="num">{tr("centre.target")}</th><th style={{ width: 140 }}></th><th>{tr("centre.how")}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.key}>
                  <td style={{ fontWeight: 500 }}>{tr(`m.${r.key}` as MessageKey)}</td>
                  <td className="num"><span className={`chip ${status(r)}`}>{r.value}</span></td>
                  <td className="num muted" style={{ whiteSpace: "nowrap" }}>{r.targetLabel}</td>
                  <td>{r.better === "higher" && r.target <= 1 ? <Meter value={r.raw} target={r.target} /> : null}</td>
                  <td className="small muted">{tr(`m.${r.key}.how` as MessageKey)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel stack">
        <h2>{tr("centre.ai")}</h2>
        <p>{tr("centre.ai.body", { total: totalDecisions, accepted: dn("accepted"), edited: dn("edited"), discarded: dn("discarded") })}</p>
      </section>

      <section id="team" className="stack">
        <h2>{tr("centre.team")}</h2>
        <div className="panel-flush table-wrap">
          <table className="data">
            <thead><tr><th>{tr("centre.team.name")}</th><th>{tr("centre.team.profession")}</th><th className="num">{tr("centre.team.caseload")}</th><th>{tr("centre.team.verification")}</th></tr></thead>
            <tbody>
              {team.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td className="muted">{p.profession ? tr(`prof.${p.profession}` as MessageKey) : "—"}</td>
                  <td className="num">{caseload.find((c) => c.userId === p.id)?.n ?? 0}</td>
                  <td>{p.ver ? <VerificationChip locale={locale} status={p.ver} /> : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sp.invited && <p className="note good small" role="status">{tr("settings.saved")}</p>}
        {sp.inviteError && <p className="note attention small" role="alert">{tr(sp.inviteError === "register" ? "centre.invite.register" : "login.bad_identifier")}</p>}
        <details className="panel">
          <summary style={{ cursor: "pointer", fontWeight: 500, color: "var(--accent-ink)" }}>{tr("centre.invite")}</summary>
          <form action={inviteSpecialist} className="stack" style={{ marginTop: 14 }}>
            <div className="grid-3" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <label className="field">{tr("centre.invite.name")}<input type="text" name="name" required minLength={3} maxLength={80} /></label>
              <label className="field">{tr("centre.invite.email")}<input type="email" name="email" required /></label>
              <label className="field">{tr("centre.invite.profession")}
                <select name="profession">
                  {(["speech_therapist", "defectologist", "aba_specialist", "psychologist", "occupational_therapist", "other"] as const).map((p) => <option key={p} value={p}>{tr(`prof.${p}` as MessageKey)}</option>)}
                </select>
              </label>
              <label className="field">{tr("centre.invite.register")}<input type="text" name="registerNumber" maxLength={40} /></label>
            </div>
            <div className="form-actions"><button className="btn" type="submit">{tr("centre.invite.submit")}</button></div>
          </form>
        </details>
      </section>
    </div>
  );
}
