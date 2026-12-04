import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { GROUPS, type GroupKind } from "@/content/community-groups";
import { CommunityNav, PostCard } from "@/components/community-bits";
import { requireViewer } from "@/lib/access";
import { authorInfo } from "@/lib/community";
import { getProfile, listPosts, pendingRequests } from "@/lib/community-queries";
import { translator, type MessageKey } from "@/lib/i18n";

export const metadata: Metadata = { title: "Community" };

export default async function CommunityFeed({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const viewer = await requireViewer();
  const db = await getDb();
  const profile = await getProfile(db, viewer.user.id);
  if (!profile) redirect("/community/join");
  const locale = viewer.user.locale;
  const tr = translator(locale);
  const me = (await authorInfo(db, [viewer.user.id])).get(viewer.user.id);
  const view = sp.view === "questions" ? "questions" : sp.view === "waiting" && me?.verifiedSpecialist ? "waiting" : "latest";
  const posts = await listPosts(db, {
    tag: sp.tag,
    kind: view === "latest" ? undefined : "question",
    unansweredBySpecialist: view === "waiting",
  });
  const requests = await pendingRequests(db, viewer.user.id);
  const kinds: GroupKind[] = ["topic", "age", "city"];

  return (
    <div className="page stack">
      <div className="page-head" style={{ marginBottom: 8 }}>
        <h1>{tr("c.title")}</h1>
        <p className="muted">{tr("c.lede")}</p>
        {profile.status === "suspended" && <p className="note attention">{tr("c.suspended")}</p>}
        {sp.reported && <p className="note good small" role="status">{tr("c.reported")}</p>}
      </div>
      <CommunityNav locale={locale} current="feed" requests={requests} />
      <div className="grid-2">
        <section className="stack">
          <nav className="group-chips" aria-label={tr("c.views")}>
            <Link href="/community" aria-current={view === "latest" && !sp.tag ? "page" : undefined}>{tr("c.view.latest")}</Link>
            <Link href="/community?view=questions" aria-current={view === "questions" ? "page" : undefined}>{tr("c.view.questions")}</Link>
            {me?.verifiedSpecialist && <Link href="/community?view=waiting" aria-current={view === "waiting" ? "page" : undefined}>{tr("c.view.waiting")}</Link>}
            {sp.tag && <Link href={`/community?tag=${encodeURIComponent(sp.tag)}`} aria-current="page">#{sp.tag}</Link>}
          </nav>
          {posts.length === 0 ? <p className="muted">{tr("c.empty")}</p> : (
            <ul className="post-list">{posts.map((p) => <PostCard key={p.id} locale={locale} post={p} />)}</ul>
          )}
        </section>
        <aside className="stack-lg">
          {kinds.map((k) => (
            <section key={k} className="stack" style={{ gap: 8 }}>
              <span className="label">{tr(`c.groups.${k}` as MessageKey)}</span>
              <div className="group-chips">
                {GROUPS.filter((g) => g.kind === k).map((g) => <Link key={g.slug} href={`/community/g/${g.slug}`}>{g.title[locale]}</Link>)}
              </div>
            </section>
          ))}
          <p className="small muted">{tr("c.disclaimer")}</p>
        </aside>
      </div>
    </div>
  );
}
