import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { createPost } from "@/actions/community";
import { getGroup } from "@/content/community-groups";
import { HelpPanel } from "@/components/bits";
import { CommunityNav, HeldNotice, PostCard } from "@/components/community-bits";
import { requireViewer } from "@/lib/access";
import { getProfile, listPosts, pendingRequests } from "@/lib/community-queries";
import { translator } from "@/lib/i18n";

export default async function GroupPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const group = getGroup(slug);
  if (!group) notFound();
  const viewer = await requireViewer();
  const db = await getDb();
  const profile = await getProfile(db, viewer.user.id);
  if (!profile) redirect("/community/join");
  const locale = viewer.user.locale;
  const tr = translator(locale);
  const [posts, requests] = await Promise.all([listPosts(db, { groupSlug: slug }), pendingRequests(db, viewer.user.id)]);
  const defaultKind = slug === "ask-specialist" ? "question" : "post";

  return (
    <div className="page stack">
      <div className="page-head" style={{ marginBottom: 8 }}>
        <Link href="/community" className="small">← {tr("c.title")}</Link>
        <h1>{group.title[locale]}</h1>
        <p className="muted">{group.about[locale]}</p>
      </div>
      <CommunityNav locale={locale} current="feed" requests={requests} />
      {sp.help && <HelpPanel locale={locale} />}
      {sp.held && <HeldNotice locale={locale} reason={sp.held} />}
      <div className="grid-2">
        <section className="stack">
          {posts.length === 0 ? <p className="muted">{tr("c.empty_group")}</p> : (
            <ul className="post-list">{posts.map((p) => <PostCard key={p.id} locale={locale} post={p} showGroup={false} />)}</ul>
          )}
        </section>
        <aside>
          {profile.status === "active" ? (
            <form id="new" action={createPost} className="panel stack">
              <h2 style={{ fontSize: 19 }}>{tr("c.new.title")}</h2>
              <input type="hidden" name="group" value={slug} />
              {sp.error === "short" && <p className="note attention small">{tr("c.new.too_short")}</p>}
              {sp.error === "limit" && <p className="note attention small">{tr("c.limit")}</p>}
              <label className="field">
                {tr("c.new.kind")}
                <select name="kind" defaultValue={defaultKind}>
                  <option value="post">{tr("c.kind.post")}</option>
                  <option value="question">{tr("c.kind.question")}</option>
                  <option value="story">{tr("c.kind.story")}</option>
                </select>
              </label>
              <label className="field">{tr("c.new.subject")}<input type="text" name="title" required minLength={3} maxLength={140} /></label>
              <label className="field">
                {tr("c.new.body")}
                <span className="field-hint">{tr("c.new.body_hint")}</span>
                <textarea name="body" required minLength={5} maxLength={5000} rows={6} />
              </label>
              <label className="row small" style={{ gap: 8 }}><input type="checkbox" name="anonymous" /> {tr("c.new.anonymous")}</label>
              <p className="small muted">{tr("c.new.story_note")}</p>
              <div className="form-actions"><button className="btn" type="submit">{tr("c.new.submit")}</button></div>
            </form>
          ) : <p className="note attention">{tr("c.suspended")}</p>}
        </aside>
      </div>
    </div>
  );
}
