import Link from "next/link";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { communityComments, communityPosts, communityProfiles, communityReports, conversations, directMessages, users } from "@/db/schema";
import { decideMentor, moderateContent, resolveReport, setSuspension } from "@/actions/admin";
import { getGroup } from "@/content/community-groups";
import { requirePlatformAdmin } from "@/lib/access";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

export default async function CommunityModeration() {
  const admin = await requirePlatformAdmin();
  const locale = admin.user.locale;
  const tr = translator(locale);
  const db = await getDb();

  const heldPosts = await db.select({ p: communityPosts, author: users.name }).from(communityPosts).innerJoin(users, eq(users.id, communityPosts.authorId)).where(eq(communityPosts.status, "held")).orderBy(asc(communityPosts.createdAt));
  const heldComments = await db.select({ c: communityComments, author: users.name }).from(communityComments).innerJoin(users, eq(users.id, communityComments.authorId)).where(eq(communityComments.status, "held")).orderBy(asc(communityComments.createdAt));
  const reports = await db.select({ r: communityReports, reporter: users.name }).from(communityReports).innerJoin(users, eq(users.id, communityReports.reporterId)).where(eq(communityReports.status, "open")).orderBy(asc(communityReports.createdAt));
  const mentors = await db.select({ p: communityProfiles, name: users.name }).from(communityProfiles).innerJoin(users, eq(users.id, communityProfiles.userId)).where(eq(communityProfiles.mentorStatus, "pending"));
  const suspended = await db.select({ p: communityProfiles, name: users.name }).from(communityProfiles).innerJoin(users, eq(users.id, communityProfiles.userId)).where(eq(communityProfiles.status, "suspended"));

  // What each report points at. Conversations are only readable here because a participant reported them.
  const postIds = reports.filter((x) => x.r.targetType === "post").map((x) => x.r.targetId);
  const commentIds = reports.filter((x) => x.r.targetType === "comment").map((x) => x.r.targetId);
  const convIds = reports.filter((x) => x.r.targetType === "conversation").map((x) => x.r.targetId);
  const [rPosts, rComments, rConvs, rMsgs] = await Promise.all([
    postIds.length ? db.select().from(communityPosts).where(inArray(communityPosts.id, postIds)) : [],
    commentIds.length ? db.select().from(communityComments).where(inArray(communityComments.id, commentIds)) : [],
    convIds.length ? db.select().from(conversations).where(inArray(conversations.id, convIds)) : [],
    convIds.length ? db.select().from(directMessages).where(inArray(directMessages.conversationId, convIds)).orderBy(desc(directMessages.createdAt)) : [],
  ]);
  const targetOf = (type: string, id: string) => {
    if (type === "post") { const p = rPosts.find((x) => x.id === id); return p ? { text: `${p.title}\n${p.body}`, userId: p.authorId, link: `/community/p/${p.id}` } : null; }
    if (type === "comment") { const c = rComments.find((x) => x.id === id); return c ? { text: c.body, userId: c.authorId, link: `/community/p/${c.postId}` } : null; }
    if (type === "conversation") {
      const c = rConvs.find((x) => x.id === id);
      const msgs = rMsgs.filter((m) => m.conversationId === id).slice(0, 6).reverse();
      return c ? { text: msgs.map((m) => `• ${m.body}`).join("\n"), userId: null, link: null } : null;
    }
    return null;
  };

  const ContentActions = ({ type, id }: { type: "post" | "comment"; id: string }) => (
    <form action={moderateContent} className="form-actions">
      <input type="hidden" name="targetType" value={type} />
      <input type="hidden" name="targetId" value={id} />
      <button className="btn small" type="submit" name="decision" value="publish">{tr("mod.publish")}</button>
      <button className="btn danger small" type="submit" name="decision" value="remove">{tr("mod.remove")}</button>
    </form>
  );

  return (
    <div className="stack-lg">
      <p className="note small">{tr("mod.privacy")}</p>

      <section className="stack">
        <h2>{tr("mod.held")} ({heldPosts.length + heldComments.length})</h2>
        {heldPosts.length + heldComments.length === 0 && <p className="muted">{tr("admin.none")}</p>}
        {heldPosts.map(({ p, author }) => (
          <article key={p.id} className="panel stack" style={{ gap: 8, borderLeft: `4px solid ${p.heldReason === "risk_of_harm" ? "var(--attention)" : "var(--draft)"}` }}>
            <div className="post-meta"><span className="chip draft">{tr(`mod.reason.${p.heldReason ?? "story_review"}` as MessageKey)}</span><span>{getGroup(p.groupSlug)?.title[locale]}</span><span>{author}{p.anonymous ? ` (${tr("c.anonymous")})` : ""}</span><span>{fmtDate(locale, p.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span></div>
            <strong>{p.title}</strong>
            <p className="post-body small">{p.body}</p>
            <ContentActions type="post" id={p.id} />
          </article>
        ))}
        {heldComments.map(({ c, author }) => (
          <article key={c.id} className="panel stack" style={{ gap: 8, borderLeft: "4px solid var(--draft)" }}>
            <div className="post-meta"><span className="chip draft">{tr(`mod.reason.${c.heldReason ?? "unproven_treatment"}` as MessageKey)}</span><span>{tr("mod.comment")}</span><span>{author}</span></div>
            <p className="post-body small">{c.body}</p>
            <ContentActions type="comment" id={c.id} />
          </article>
        ))}
      </section>

      <section className="stack">
        <h2>{tr("mod.reports")} ({reports.length})</h2>
        {reports.length === 0 && <p className="muted">{tr("admin.none")}</p>}
        {reports.map(({ r, reporter }) => {
          const target = targetOf(r.targetType, r.targetId);
          return (
            <article key={r.id} className="panel stack" style={{ gap: 8 }}>
              <div className="post-meta"><span className="chip attention">{tr(`c.reason.${r.reason}` as MessageKey)}</span><span className="mono">{r.targetType}</span><span>{reporter}</span><span>{fmtDate(locale, r.createdAt, { day: "numeric", month: "short" })}</span></div>
              {r.details && <p className="small">«{r.details}»</p>}
              {target && <p className="post-body small note">{target.text}</p>}
              {target?.link && <Link className="small" href={target.link}>{tr("common.open")} →</Link>}
              <form action={resolveReport} className="stack" style={{ gap: 8 }}>
                <input type="hidden" name="id" value={r.id} />
                {target?.userId && <input type="hidden" name="userId" value={target.userId} />}
                <input type="text" name="resolution" placeholder={tr("admin.resolution")} maxLength={600} />
                <div className="form-actions">
                  <button className="btn secondary small" type="submit" name="action" value="dismiss">{tr("mod.dismiss")}</button>
                  {(r.targetType === "post" || r.targetType === "comment") && <button className="btn danger small" type="submit" name="action" value="remove">{tr("mod.remove")}</button>}
                  {target?.userId && <button className="btn danger small" type="submit" name="action" value="suspend">{tr("mod.suspend")}</button>}
                </div>
              </form>
            </article>
          );
        })}
      </section>

      <section className="stack">
        <h2>{tr("mod.mentors")} ({mentors.length})</h2>
        {mentors.length === 0 && <p className="muted">{tr("admin.none")}</p>}
        {mentors.map(({ p, name }) => (
          <article key={p.userId} className="panel stack" style={{ gap: 8 }}>
            <strong>{p.displayName} <span className="muted small">({name})</span></strong>
            <p className="small">{p.mentorNote}</p>
            <form action={decideMentor} className="form-actions">
              <input type="hidden" name="userId" value={p.userId} />
              <button className="btn small" type="submit" name="decision" value="approve">{tr("mod.approve_mentor")}</button>
              <button className="btn secondary small" type="submit" name="decision" value="decline">{tr("mod.decline")}</button>
            </form>
          </article>
        ))}
      </section>

      {suspended.length > 0 && (
        <section className="stack">
          <h2>{tr("mod.suspended")}</h2>
          {suspended.map(({ p, name }) => (
            <form key={p.userId} action={setSuspension} className="panel spread">
              <input type="hidden" name="userId" value={p.userId} />
              <input type="hidden" name="suspend" value="0" />
              <span>{p.displayName} <span className="muted small">({name})</span></span>
              <button className="btn secondary small" type="submit">{tr("mod.reinstate")}</button>
            </form>
          ))}
        </section>
      )}
    </div>
  );
}
