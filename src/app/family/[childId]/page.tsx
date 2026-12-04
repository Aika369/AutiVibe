import Link from "next/link";
import { and, desc, eq, gte, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { activityLogs, planItems, plans, users } from "@/db/schema";
import { logActivity } from "@/actions/family";
import { getActivity } from "@/content/activities";
import { HelpPanel, ReviewChip } from "@/components/bits";
import { BadgeArt } from "@/components/badge-art";
import { PyramidView } from "@/components/pyramid";
import { wordForDay } from "@/content/daily-words";
import { loadBadges } from "@/lib/family-data";
import { setDailyWord } from "@/actions/wellbeing";
import type { PyramidLevelId } from "@/db/schema";
import { caregiverChild, requireViewer } from "@/lib/access";
import { config } from "@/lib/config";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

/** Monday 00:00 in Asia/Almaty (UTC+5), as a UTC Date. */
function weekStart(now = new Date()): Date {
  const local = new Date(now.getTime() + 5 * 3_600_000);
  const day = (local.getUTCDay() + 6) % 7;
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - day * 86_400_000 - 5 * 3_600_000);
}

export default async function FamilyWeek({
  params,
  searchParams,
}: {
  params: Promise<{ childId: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const [{ childId }, sp] = await Promise.all([params, searchParams]);
  const viewer = await requireViewer();
  const db = await getDb();
  const { child } = await caregiverChild(db, viewer, childId);
  const locale = viewer.user.locale;
  const tr = translator(locale);

  if (child.status !== "active") {
    return (
      <div className="stack">
        <p className="note draft">{tr("family.awaiting_consent")}</p>
        <p><Link className="btn" href={`/family/${child.id}/consent`}>{tr("consent.title")}</Link></p>
      </div>
    );
  }

  const [plan] = await db
    .select({ plan: plans, specialist: users.name })
    .from(plans)
    .leftJoin(users, eq(users.id, plans.approvedBy))
    .where(and(eq(plans.childId, child.id), eq(plans.status, "sent")))
    .orderBy(desc(plans.approvedAt))
    .limit(1);

  const items = plan ? await db.select().from(planItems).where(eq(planItems.planId, plan.plan.id)).orderBy(planItems.position) : [];
  const since = weekStart();
  const weekLogs = items.length
    ? await db
        .select({ planItemId: activityLogs.planItemId })
        .from(activityLogs)
        .where(and(eq(activityLogs.childId, child.id), gte(activityLogs.doneAt, since), inArray(activityLogs.planItemId, items.map((i) => i.id))))
    : [];
  const doneCount = new Map<string, number>();
  for (const l of weekLogs) doneCount.set(l.planItemId, (doneCount.get(l.planItemId) ?? 0) + 1);

  const recent = await db
    .select({ log: activityLogs, slug: planItems.activitySlug, who: users.name })
    .from(activityLogs)
    .innerJoin(planItems, eq(planItems.id, activityLogs.planItemId))
    .innerJoin(users, eq(users.id, activityLogs.loggedBy))
    .where(eq(activityLogs.childId, child.id))
    .orderBy(desc(activityLogs.doneAt))
    .limit(6);

  const visible = items.filter((i) => {
    const a = getActivity(i.activitySlug);
    return a && (!config.requireReviewedContent || a.review.status === "reviewed");
  });

  const badges = await loadBadges(db, child.id);
  const earned = badges.filter((b) => b.earned);
  const nextUp = badges.find((b) => !b.earned);
  const levelCounts: Partial<Record<PyramidLevelId, number>> = {};
  for (const i of visible) {
    const lv = getActivity(i.activitySlug)!.level;
    levelCounts[lv] = (levelCounts[lv] ?? 0) + 1;
  }

  return (
    <div className="stack-lg">
      {sp.help && <HelpPanel locale={locale} />}

      {viewer.user.showDailyWord && (
        <aside className="daily-word" aria-label={tr("dw.label")}>
          <span className="label">{tr("dw.label")}</span>
          <span>{wordForDay(locale)}</span>
          <form action={setDailyWord} className="no-print">
            <input type="hidden" name="on" value="0" />
            <input type="hidden" name="back" value={`/family/${child.id}`} />
            <button className="link-button" type="submit">{tr("dw.hide")}</button>
          </form>
        </aside>
      )}

      {sp.badge && (
        <p className="note good" role="status">
          <strong>{tr("badge.new")}</strong> {tr(`badge.${sp.badge}.title` as MessageKey)} — {tr(`badge.${sp.badge}.body` as MessageKey)}
        </p>
      )}

      <section className="stack">
        <div className="spread">
          <h2>{tr("family.week")}</h2>
          {plan && <span className="small muted">{tr("family.from", { name: plan.specialist ?? "" })} · {fmtDate(locale, plan.plan.approvedAt)}</span>}
        </div>
        {plan?.plan.noteToFamily && <p className="note">{plan.plan.noteToFamily}</p>}
        {!plan && <p className="note">{tr("family.no_plan")}</p>}
      </section>

      {visible.map((item) => {
        const a = getActivity(item.activitySlug)!;
        const done = doneCount.get(item.id) ?? 0;
        const justLogged = sp.logged === item.id;
        return (
          <article key={item.id} id={`item-${item.id}`} className="plan-card" aria-labelledby={`t-${item.id}`}>
            <div className="plan-card-head">
              <span className="label">{tr(`domain.${a.domain}` as MessageKey)} · {tr(`level.${a.level}` as MessageKey)}</span>
              <h3 id={`t-${item.id}`} className="plan-card-title">{a.title[locale]}</h3>
              <div className="plan-card-meta">
                <div className="tally" aria-label={tr("family.done_week", { done, target: item.timesPerWeek })}>
                  {Array.from({ length: Math.max(item.timesPerWeek, done) }, (_, i) => (
                    <span key={i} className={i < done ? "on" : ""} />
                  ))}
                </div>
                <span className="small muted">{tr("family.done_week", { done, target: item.timesPerWeek })}</span>
                <span className="small muted">· {tr("family.minutes", { n: a.minutes })}</span>
              </div>
            </div>
            {item.adaptation && (
              <div className="adaptation">
                <span className="label">{tr("family.specialist_note")}</span>
                {item.adaptation}
              </div>
            )}
            <details className="howto" open={visible.length === 1 || undefined}>
              <summary>{tr("family.how")}</summary>
              <div className="howto-body">
                <p><strong>{tr("family.why")}.</strong> {a.why[locale]}</p>
                <ol>{a.steps[locale].map((s, i) => <li key={i}>{s}</li>)}</ol>
                <p><strong>{tr("family.materials")}:</strong> {a.materials[locale]}</p>
                <p><strong>{tr("family.easier")}:</strong> {a.easier[locale]}</p>
                <div><ReviewChip locale={locale} review={a.review} /></div>
              </div>
            </details>
            <form action={logActivity} className="log-form">
              <input type="hidden" name="childId" value={child.id} />
              <input type="hidden" name="planItemId" value={item.id} />
              {justLogged && <p className="note good small" role="status">{tr("family.log.saved")}</p>}
              <span className="small" style={{ fontWeight: 500 }}>{tr("family.log.title")}</span>
              <label className="visually-hidden" htmlFor={`note-${item.id}`}>{tr("family.log.note")}</label>
              <textarea id={`note-${item.id}`} name="note" placeholder={tr("family.log.note")} maxLength={600} />
              <div className="how-buttons">
                {(["went_well", "mixed", "hard"] as const).map((h) => (
                  <button key={h} type="submit" name="how" value={h} className={h}>
                    <span className="glyph" aria-hidden="true" />
                    {tr(`how.${h}`)}
                  </button>
                ))}
              </div>
            </form>
          </article>
        );
      })}

      <section id="milestones" className="stack">
        <div className="spread">
          <h2>{tr("badge.title")}</h2>
          <span className="small muted">{tr("badge.count", { n: earned.length, total: badges.length })}</span>
        </div>
        <p className="small muted">{tr("badge.lede")}</p>
        <div className="badges">
          {[...earned, ...(nextUp ? [nextUp] : [])].map((b) => (
            <div key={b.id} className={`badge${b.earned ? "" : " locked"}${sp.badge === b.id ? " new" : ""}`}>
              <BadgeArt id={b.id} earned={b.earned} />
              <div>
                <div className="badge-title">{tr(`badge.${b.id}.title` as MessageKey)}</div>
                <div className="small muted">{b.earned ? fmtDate(locale, b.earnedAt, { day: "numeric", month: "short" }) : tr("badge.next")}</div>
              </div>
            </div>
          ))}
        </div>
        <div className="form-actions">
          <Link className="btn secondary" href={`/family/${child.id}/stickers`}>{tr("st.open", { name: child.displayName })}</Link>
          <Link className="btn ghost" href="/wellbeing">{tr("wb.link")}</Link>
        </div>
      </section>

      {visible.length > 0 && (
        <section className="stack">
          <h2>{tr("pyramid.where")}</h2>
          <PyramidView locale={locale} counts={levelCounts} />
        </section>
      )}

      {recent.length > 0 && (
        <section className="stack">
          <h2>{tr("family.history")}</h2>
          <ul className="log-list">
            {recent.map((r) => (
              <li key={r.log.id}>
                <span className="mono small muted">{fmtDate(locale, r.log.doneAt, { day: "numeric", month: "short" })}</span>
                <div>
                  <div>{getActivity(r.slug)?.title[locale] ?? r.slug}</div>
                  {r.log.note && <div className="small muted">«{r.log.note}»</div>}
                  <div className="small muted">{r.who.split(" ")[0]}</div>
                </div>
                <span className={`chip ${r.log.howItWent === "went_well" ? "good" : r.log.howItWent === "mixed" ? "draft" : "attention"}`}>{tr(`how.${r.log.howItWent}`)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
