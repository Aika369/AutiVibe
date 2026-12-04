import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { getDb } from "@/db/client";
import { goals, invitations, planItems, plans, sessionNotes, summaries, users, type Domain } from "@/db/schema";
import { addGoal, makeSummary, reportConcern, saveNoteAndDraftPlan, savePlan, sendSpecialistMessage, setGoalStatus } from "@/actions/workspace";
import { getActivity, usableActivities } from "@/content/activities";
import type { PracticeFacts } from "@/ai/features/summary";
import { Provenance } from "@/components/bits";
import { PyramidView } from "@/components/pyramid";
import { PYRAMID } from "@/content/pyramid";
import type { Activity } from "@/content/activities";
import type { PyramidLevelId } from "@/db/schema";
import { Thread } from "@/components/thread";
import { requireSpecialist, specialistChild } from "@/lib/access";
import { activeConsents, CONSENT_PURPOSES } from "@/lib/consent";
import { config } from "@/lib/config";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

const DOMAINS: Domain[] = ["communication", "joint_attention", "play", "daily_living", "regulation", "motor", "learning"];

export default async function ChildRecord({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ childId }, sp] = await Promise.all([params, searchParams]);
  const viewer = await requireSpecialist();
  const db = await getDb();
  const child = await specialistChild(db, viewer, childId, { allowAwaiting: true });
  const locale = viewer.user.locale;
  const tr = translator(locale);
  const age = new Date().getFullYear() - child.birthYear;

  if (child.status === "awaiting_consent") {
    const [invite] = await db
      .select()
      .from(invitations)
      .where(and(eq(invitations.childId, childId), isNull(invitations.usedAt), gt(invitations.expiresAt, new Date())))
      .orderBy(desc(invitations.createdAt))
      .limit(1);
    return (
      <div className="page narrow stack">
        <h1>{child.displayName}</h1>
        <p className="muted">{tr("child.age", { n: age })} · {tr(`lang.${child.homeLanguage}` as MessageKey)}</p>
        <h2>{tr("new.done.title")}</h2>
        {invite ? <div className="code-display">{invite.code}</div> : null}
        <p>{tr("new.done.body")}</p>
        <p className="note draft">{tr("ws.awaiting")}</p>
      </div>
    );
  }

  const [goalRows, draftRow, sentRow, latestSummary, consents, lastNote] = await Promise.all([
    db.select().from(goals).where(eq(goals.childId, childId)).orderBy(goals.createdAt),
    db.select().from(plans).where(and(eq(plans.childId, childId), eq(plans.status, "draft"))).orderBy(desc(plans.createdAt)).limit(1),
    db.select({ p: plans, by: users.name }).from(plans).leftJoin(users, eq(users.id, plans.approvedBy)).where(and(eq(plans.childId, childId), eq(plans.status, "sent"))).orderBy(desc(plans.approvedAt)).limit(1),
    db.select().from(summaries).where(eq(summaries.childId, childId)).orderBy(desc(summaries.createdAt)).limit(1),
    activeConsents(db, childId),
    db.select().from(sessionNotes).where(eq(sessionNotes.childId, childId)).orderBy(desc(sessionNotes.sessionDate)).limit(1),
  ]);
  const draft = draftRow[0];
  const sent = sentRow[0];
  const draftItems = draft ? await db.select().from(planItems).where(eq(planItems.planId, draft.id)).orderBy(planItems.position) : [];
  const sentItems = sent ? await db.select().from(planItems).where(eq(planItems.planId, sent.p.id)).orderBy(planItems.position) : [];
  const summary = latestSummary[0];
  const facts = summary?.facts as PracticeFacts | undefined;
  const library = usableActivities(config.requireReviewedContent);
  const levelsTopDown = [...PYRAMID].sort((a, b) => b.order - a.order).filter((l) => l.homeActivities);
  /** Activity options grouped by pyramid level, top level first. */
  const grouped = (list: Activity[]) =>
    levelsTopDown.map((l) => (
      <optgroup key={l.id} label={l.title[locale]}>
        {list.filter((x) => x.level === l.id).map((x) => <option key={x.slug} value={x.slug}>{x.title[locale]}</option>)}
      </optgroup>
    ));
  const planForPyramid = draftItems.length ? draftItems : sentItems;
  const levelCounts: Partial<Record<PyramidLevelId, number>> = {};
  for (const i of planForPyramid) {
    const lv = getActivity(i.activitySlug)?.level;
    if (lv) levelCounts[lv] = (levelCounts[lv] ?? 0) + 1;
  }
  const activeGoals = goalRows.filter((g) => g.status === "active");
  const reasonText = sp.reason ? tr(`ai.reason.${sp.reason}` as MessageKey) : null;

  return (
    <div className="page stack-lg">
      <div className="page-head">
        <span className="label">{tr("nav.workspace")}</span>
        <div className="spread">
          <h1>{child.displayName}</h1>
          <span className="muted">{tr("child.age", { n: age })} · {tr(`lang.${child.homeLanguage}` as MessageKey)}</span>
        </div>
        {sp.code && (
          <div className="note good">
            <strong>{tr("new.done.title")}: </strong>
            <span className="mono">{sp.code}</span>
          </div>
        )}
        {sp.escalated && <p className="note attention" role="alert">{tr("child.escalated")}</p>}
      </div>

      <div className="grid-2">
        {/* ── Left: the plan loop ── */}
        <div className="stack-lg">
          <section id="summary" className="panel stack">
            <div className="spread">
              <h2>{tr("child.summary")}</h2>
              {summary && <Provenance locale={locale} origin={summary.origin} reason={sp.summarised ? reasonText : null} />}
            </div>
            {summary && facts ? (
              <>
                <p className="small muted">{fmtDate(locale, summary.periodStart)} – {fmtDate(locale, summary.periodEnd)}</p>
                <p>{summary.narrative}</p>
                <details>
                  <summary className="small" style={{ cursor: "pointer", color: "var(--accent-ink)" }}>{tr("child.summary.facts")}</summary>
                  <div className="table-wrap" style={{ marginTop: 10 }}>
                    <table className="data">
                      <thead><tr><th>{tr("table.activity")}</th><th className="num">{tr("table.done")}</th><th className="num">{tr("table.target")}</th><th className="num">{tr("how.went_well")}</th><th className="num">{tr("how.mixed")}</th><th className="num">{tr("how.hard")}</th></tr></thead>
                      <tbody>
                        {facts.items.map((i) => (
                          <tr key={i.activitySlug}><td>{i.title}</td><td className="num">{i.done}</td><td className="num">{i.targetPerWeek || "—"}</td><td className="num">{i.wentWell}</td><td className="num">{i.mixed}</td><td className="num">{i.hard}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
                {facts.familyNotes.length > 0 && (
                  <div className="stack" style={{ gap: 6 }}>
                    <span className="label">{tr("child.summary.family_words")}</span>
                    {facts.familyNotes.map((n, i) => <blockquote key={i} className="note small" style={{ margin: 0 }}>{n}</blockquote>)}
                  </div>
                )}
              </>
            ) : (
              <p className="muted">{tr("child.summary.none")}</p>
            )}
            <form action={makeSummary}>
              <input type="hidden" name="childId" value={child.id} />
              <button className="btn secondary" type="submit">{tr("child.summary.make")}</button>
            </form>
          </section>

          <section id="session" className="panel stack">
            <h2>{tr("child.session")}</h2>
            {lastNote[0] && <p className="small muted">{fmtDate(locale, lastNote[0].sessionDate)}: {lastNote[0].body.slice(0, 160)}{lastNote[0].body.length > 160 ? "…" : ""}</p>}
            <form action={saveNoteAndDraftPlan} className="stack">
              <input type="hidden" name="childId" value={child.id} />
              <label className="field">
                {tr("child.session_note")}
                <span className="field-hint">{tr("child.session_note.hint")}</span>
                <textarea name="body" required minLength={5} maxLength={4000} rows={5} />
              </label>
              {activeGoals.length === 0 && <p className="small note draft">{tr("child.no_goals")}</p>}
              <div className="form-actions"><button className="btn" type="submit">{tr("child.draft_plan")}</button></div>
            </form>
          </section>

          <section id="plan" className="stack">
            {draft && (
              <form action={savePlan} className="panel stack" aria-labelledby="draft-title">
                <input type="hidden" name="childId" value={child.id} />
                <input type="hidden" name="planId" value={draft.id} />
                <div className="spread">
                  <h2 id="draft-title">{tr("child.plan_draft")}</h2>
                  <Provenance locale={locale} origin={draft.origin} reason={sp.drafted ? reasonText : null} />
                </div>
                <p className="note draft small">{tr("ai.review_first")}</p>
                {sp.planError === "unreviewed" && <p className="note attention small">{tr("child.plan.unreviewed")}</p>}
                {sp.planError === "empty" && <p className="note attention small">{tr("child.plan.empty")}</p>}
                {sp.saved && <p className="note good small" role="status">{tr("settings.saved")}</p>}

                <label className="field">
                  {tr("child.plan.note")}
                  <textarea name="noteToFamily" defaultValue={draft.noteToFamily ?? ""} maxLength={400} rows={2} />
                </label>

                {draftItems.map((item, idx) => {
                  const a = getActivity(item.activitySlug);
                  return (
                    <fieldset key={item.id} className="stack" style={{ border: "1px solid var(--line)", borderRadius: 6, padding: 14, margin: 0 }}>
                      <legend className="label" style={{ padding: "0 6px" }}>{idx + 1} · {a ? `${tr(`domain.${a.domain}` as MessageKey)} · ${tr(`level.${a.level}` as MessageKey)}` : ""}</legend>
                      <label className="field">
                        {tr("child.plan.activity")}
                        <select name={`slug_${item.id}`} defaultValue={item.activitySlug}>
                          {grouped(library)}
                        </select>
                      </label>
                      {a && <p className="small muted">{a.why[locale]}</p>}
                      <label className="field">
                        {tr("child.plan.adaptation")}
                        <textarea name={`adapt_${item.id}`} defaultValue={item.adaptation ?? ""} maxLength={400} rows={2} />
                      </label>
                      <div className="row" style={{ alignItems: "flex-end" }}>
                        <label className="field" style={{ width: 130 }}>
                          {tr("child.plan.times")}
                          <input type="number" name={`times_${item.id}`} min={1} max={7} defaultValue={item.timesPerWeek} />
                        </label>
                        <label className="field" style={{ flex: 1, minWidth: 180 }}>
                          {tr("child.plan.goal")}
                          <select name={`goal_${item.id}`} defaultValue={item.goalId ?? ""}>
                            <option value="">{tr("child.plan.no_goal")}</option>
                            {activeGoals.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
                          </select>
                        </label>
                        <label className="row small" style={{ gap: 6, minHeight: 44 }}>
                          <input type="checkbox" name={`remove_${item.id}`} /> {tr("child.plan.remove")}
                        </label>
                      </div>
                    </fieldset>
                  );
                })}

                <label className="field">
                  {tr("child.plan.add")}
                  <select name="add_slug" defaultValue="">
                    <option value="">—</option>
                    {grouped(library.filter((x) => !draftItems.some((i) => i.activitySlug === x.slug)))}
                  </select>
                </label>

                <div className="form-actions">
                  <button className="btn" type="submit" name="intent" value="approve">{tr("child.plan.approve")}</button>
                  <button className="btn secondary" type="submit" name="intent" value="save">{tr("child.plan.save")}</button>
                  <button className="btn ghost" type="submit" name="intent" value="discard" formNoValidate>{tr("child.plan.discard")}</button>
                </div>
              </form>
            )}

            {sent && (
              <div className="panel stack">
                <div className="spread">
                  <h2>{tr("child.plan_current")}</h2>
                  <span className="small muted">{tr("child.plan.sent", { date: fmtDate(locale, sent.p.approvedAt) })} · {sent.by}</span>
                </div>
                {sp.sent && <p className="note good small" role="status">{tr("child.plan.sent_ok")}</p>}
                {sent.p.noteToFamily && <p className="note small">{sent.p.noteToFamily}</p>}
                <ol style={{ margin: 0, paddingLeft: 22, display: "flex", flexDirection: "column", gap: 8 }}>
                  {sentItems.map((i) => (
                    <li key={i.id}>
                      <strong>{getActivity(i.activitySlug)?.title[locale] ?? i.activitySlug}</strong>
                      <span className="small muted"> · {tr("family.times_week", { n: i.timesPerWeek })}</span>
                      {i.adaptation && <div className="small muted">{i.adaptation}</div>}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </section>
        </div>

        {/* ── Right: context ── */}
        <aside className="stack-lg">
          {planForPyramid.length > 0 && (
            <section className="panel stack">
              <h3>{tr(draftItems.length ? "pyramid.where_draft" : "pyramid.where")}</h3>
              <PyramidView locale={locale} counts={levelCounts} />
            </section>
          )}
          <section className="panel stack">
            <h3>{tr("child.about")}</h3>
            {child.strengths ? <p className="small">{child.strengths}</p> : <p className="small muted">—</p>}
          </section>

          <section id="goals" className="panel stack">
            <h3>{tr("child.goals")}</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
              {goalRows.map((g) => (
                <li key={g.id} className="stack" style={{ gap: 4 }}>
                  <div className="spread" style={{ alignItems: "flex-start" }}>
                    <span style={{ fontWeight: 500, opacity: g.status === "active" ? 1 : 0.6 }}>{g.title}</span>
                    <form action={setGoalStatus}>
                      <input type="hidden" name="childId" value={child.id} />
                      <input type="hidden" name="goalId" value={g.id} />
                      <select name="status" defaultValue={g.status} aria-label={tr("ws.col.status")} style={{ padding: "4px 6px", fontSize: 13, width: "auto" }}>
                        <option value="active">{tr("goal.active")}</option>
                        <option value="achieved">{tr("goal.achieved")}</option>
                        <option value="paused">{tr("goal.paused")}</option>
                      </select>
                      <button className="btn ghost small" type="submit">{tr("common.save")}</button>
                    </form>
                  </div>
                  <span className="label">{tr(`domain.${g.domain}` as MessageKey)}{g.pyramidLevel ? ` · ${tr(`level.${g.pyramidLevel}` as MessageKey)}` : ""}</span>
                  {g.successLooksLike && <span className="small muted">{g.successLooksLike}</span>}
                </li>
              ))}
            </ul>
            <details>
              <summary className="small" style={{ cursor: "pointer", color: "var(--accent-ink)" }}>{tr("child.add_goal")}</summary>
              <form action={addGoal} className="stack" style={{ marginTop: 10 }}>
                <input type="hidden" name="childId" value={child.id} />
                <label className="field">{tr("child.domain")}
                  <select name="domain">{DOMAINS.map((d) => <option key={d} value={d}>{tr(`domain.${d}` as MessageKey)}</option>)}</select>
                </label>
                <label className="field">{tr("pyramid.goal_level")}
                  <select name="pyramidLevel" defaultValue="">
                    <option value="">—</option>
                    {[...PYRAMID].sort((a, b) => b.order - a.order).map((l) => <option key={l.id} value={l.id}>{l.title[locale]}</option>)}
                  </select>
                </label>
                <label className="field">{tr("child.goal_title")}<input type="text" name="title" required minLength={3} maxLength={200} /></label>
                <label className="field">{tr("child.goal_success")}<input type="text" name="success" maxLength={300} /></label>
                <button className="btn secondary small" type="submit">{tr("child.add_goal")}</button>
              </form>
            </details>
          </section>

          <section className="panel stack">
            <h3>{tr("child.consents")}</h3>
            <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 6 }}>
              {CONSENT_PURPOSES.map((p) => (
                <li key={p} className="spread small">
                  <span>{tr(`consent.${p}.title` as MessageKey)}</span>
                  <span className={`chip ${consents.has(p) ? "good" : "plain"}`}>{consents.has(p) ? tr("consent.given") : tr("consent.not_given")}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="messages" className="panel stack">
            <h3>{tr("family.messages")}</h3>
            <Thread db={db} childId={child.id} viewerId={viewer.user.id} locale={locale} />
            <form action={sendSpecialistMessage} className="stack">
              <input type="hidden" name="childId" value={child.id} />
              <label className="visually-hidden" htmlFor="reply">{tr("messages.placeholder_family")}</label>
              <textarea id="reply" name="body" placeholder={tr("messages.placeholder_family")} maxLength={2000} required rows={3} />
              <div className="form-actions"><button className="btn small" type="submit">{tr("messages.send")}</button></div>
            </form>
          </section>

          <section id="safety" className="panel stack">
            <h3>{tr("child.report")}</h3>
            {sp.reported && <p className="note good small" role="status">{tr("child.report.sent")}</p>}
            <form action={reportConcern} className="stack">
              <input type="hidden" name="childId" value={child.id} />
              <label className="field">{tr("child.report.kind")}
                <select name="kind">
                  {(["risk_of_harm", "unproven_treatment", "credential_complaint", "data_incident", "other"] as const).map((k) => <option key={k} value={k}>{tr(`incident.${k}` as MessageKey)}</option>)}
                </select>
              </label>
              <textarea name="summary" placeholder={tr("child.report.placeholder")} maxLength={1000} required minLength={5} rows={2} />
              <button className="btn danger small" type="submit">{tr("child.report")}</button>
            </form>
          </section>
        </aside>
      </div>
    </div>
  );
}
