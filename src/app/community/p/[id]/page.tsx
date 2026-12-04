import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { communityComments, communityPosts, communityThanks } from "@/db/schema";
import { createComment, deleteOwn, startConversation, toggleThanks } from "@/actions/community";
import { getGroup } from "@/content/community-groups";
import { HelpPanel } from "@/components/bits";
import { AuthorLine, HeldNotice, ReportForm } from "@/components/community-bits";
import { requireViewer } from "@/lib/access";
import { authorInfo, dmEligibility } from "@/lib/community";
import { getProfile } from "@/lib/community-queries";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

export default async function PostPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const viewer = await requireViewer();
  const db = await getDb();
  const profile = await getProfile(db, viewer.user.id);
  if (!profile) redirect("/community/join");
  const [post] = await db.select().from(communityPosts).where(eq(communityPosts.id, id));
  if (!post || (post.status !== "published" && post.authorId !== viewer.user.id)) notFound();
  const locale = viewer.user.locale;
  const tr = translator(locale);
  const group = getGroup(post.groupSlug);
  const back = `/community/p/${id}`;

  const comments = await db
    .select()
    .from(communityComments)
    .where(and(eq(communityComments.postId, id), inArray(communityComments.status, ["published", "held"])))
    .orderBy(asc(communityComments.createdAt));
  const visible = comments.filter((c) => c.status === "published" || c.authorId === viewer.user.id);
  const authors = await authorInfo(db, [post.authorId, ...visible.map((c) => c.authorId)]);
  const thanks = await db.select().from(communityThanks).where(inArray(communityThanks.targetId, [id, ...visible.map((c) => c.id)]));
  const thanked = (tid: string) => thanks.some((t) => t.targetId === tid && t.userId === viewer.user.id);
  const thanksN = (tid: string) => thanks.filter((t) => t.targetId === tid).length;
  const specialistAnswers = visible.filter((c) => authors.get(c.authorId)?.verifiedSpecialist);
  const others = visible.filter((c) => !authors.get(c.authorId)?.verifiedSpecialist);
  const canDm = !post.anonymous && (await dmEligibility(db, viewer.user.id, post.authorId)) === "ok";

  const ThanksButton = ({ targetType, targetId }: { targetType: "post" | "comment"; targetId: string }) => (
    <form action={toggleThanks} className="inline-form">
      <input type="hidden" name="targetType" value={targetType} />
      <input type="hidden" name="targetId" value={targetId} />
      <input type="hidden" name="back" value={back} />
      <button className={`btn small ${thanked(targetId) ? "" : "secondary"}`} type="submit" aria-pressed={thanked(targetId)}>
        {tr("c.thanks")}{thanksN(targetId) ? ` · ${thanksN(targetId)}` : ""}
      </button>
    </form>
  );

  const Comment = ({ c, specialist }: { c: (typeof comments)[number]; specialist?: boolean }) => (
    <div className={`comment${specialist ? " specialist" : ""}`}>
      <div className="post-meta">
        <AuthorLine locale={locale} author={authors.get(c.authorId)} />
        <span>{fmtDate(locale, c.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
        {c.status === "held" && <span className="chip draft">{tr("c.pending_review")}</span>}
      </div>
      <div className="post-body">{c.body}</div>
      {specialist && <p className="small muted">{tr("c.specialist_disclaimer")}</p>}
      <div className="row" style={{ gap: 12 }}>
        {c.status === "published" && <ThanksButton targetType="comment" targetId={c.id} />}
        {c.authorId === viewer.user.id ? (
          <form action={deleteOwn} className="inline-form">
            <input type="hidden" name="targetType" value="comment" />
            <input type="hidden" name="targetId" value={c.id} />
            <button className="link-button" type="submit">{tr("c.delete")}</button>
          </form>
        ) : <ReportForm locale={locale} targetType="comment" targetId={c.id} back={back} />}
      </div>
    </div>
  );

  return (
    <div className="page medium stack-lg">
      {sp.help && <HelpPanel locale={locale} />}
      {sp.held && <HeldNotice locale={locale} reason={sp.held} />}
      {sp.reported && <p className="note good small" role="status">{tr("c.reported")}</p>}
      {sp.dm && <p className="note draft small">{tr(`c.dm.${sp.dm}` as MessageKey)}</p>}

      <article className="stack">
        <div className="post-meta">
          {group && <Link href={`/community/g/${group.slug}`}>{group.title[locale]}</Link>}
          {post.kind !== "post" && <span className="chip accent">{tr(`c.kind.${post.kind}` as MessageKey)}</span>}
          {post.status !== "published" && <span className="chip draft">{tr("c.pending_review")}</span>}
        </div>
        <h1 style={{ fontSize: "clamp(24px, 3.4vw, 32px)" }}>{post.title}</h1>
        <div className="post-meta">
          <AuthorLine locale={locale} author={authors.get(post.authorId)} anonymous={post.anonymous} />
          <span>{fmtDate(locale, post.createdAt, { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</span>
        </div>
        <div className="post-body" style={{ fontSize: 16.5 }}>{post.body}</div>
        {post.tags.length > 0 && <div className="row">{post.tags.map((t) => <Link key={t} className="tag" href={`/community?tag=${encodeURIComponent(t)}`}>#{t}</Link>)}</div>}
        <div className="row" style={{ gap: 12 }}>
          {post.status === "published" && <ThanksButton targetType="post" targetId={post.id} />}
          {post.authorId === viewer.user.id ? (
            <form action={deleteOwn} className="inline-form">
              <input type="hidden" name="targetType" value="post" />
              <input type="hidden" name="targetId" value={post.id} />
              <button className="link-button" type="submit">{tr("c.delete")}</button>
            </form>
          ) : <ReportForm locale={locale} targetType="post" targetId={post.id} back={back} />}
        </div>
        {canDm && (
          <details className="panel">
            <summary style={{ cursor: "pointer", fontWeight: 500, color: "var(--accent-ink)" }}>{tr("c.dm.write", { name: authors.get(post.authorId)?.name ?? "" })}</summary>
            <form action={startConversation} className="stack" style={{ marginTop: 10 }}>
              <input type="hidden" name="to" value={post.authorId} />
              <input type="hidden" name="back" value={back} />
              <p className="small muted">{tr("c.dm.request_note")}</p>
              <textarea name="body" rows={3} maxLength={2000} required />
              <button className="btn small" type="submit">{tr("c.dm.send_request")}</button>
            </form>
          </details>
        )}
      </article>

      {specialistAnswers.length > 0 && (
        <section className="stack">
          <h2 style={{ fontSize: 19 }}>{tr("c.specialist_answers")}</h2>
          {specialistAnswers.map((c) => <Comment key={c.id} c={c} specialist />)}
        </section>
      )}

      <section className="stack" id="reply">
        <h2 style={{ fontSize: 19 }}>{tr("c.replies", { n: others.length })}</h2>
        {others.map((c) => <Comment key={c.id} c={c} />)}
        {post.status === "published" && profile.status === "active" && (
          <form action={createComment} className="stack">
            <input type="hidden" name="postId" value={post.id} />
            <label className="visually-hidden" htmlFor="reply-body">{tr("c.reply")}</label>
            <textarea id="reply-body" name="body" rows={3} maxLength={3000} required placeholder={tr("c.reply_placeholder")} />
            {sp.error === "limit" && <p className="note attention small">{tr("c.limit")}</p>}
            <div className="form-actions"><button className="btn" type="submit">{tr("c.reply")}</button></div>
          </form>
        )}
      </section>
    </div>
  );
}
