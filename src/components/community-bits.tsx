import Link from "next/link";
import type { Locale } from "@/db/schema";
import { getGroup } from "@/content/community-groups";
import type { AuthorInfo } from "@/lib/community";
import type { PostRow } from "@/lib/community-queries";
import { reportContent } from "@/actions/community";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

export function AuthorLine({ locale, author, anonymous }: { locale: Locale; author: AuthorInfo | undefined; anonymous?: boolean }) {
  const tr = translator(locale);
  if (anonymous) return <span>{tr("c.anonymous")}</span>;
  if (!author) return <span>—</span>;
  return (
    <span className="row" style={{ gap: 6, display: "inline-flex" }}>
      <span style={{ fontWeight: 500, color: "var(--ink-2)" }}>{author.name}</span>
      {author.verifiedSpecialist && (
        <span className="role-badge specialist">{tr("c.verified_specialist")} · {tr(`prof.${author.verifiedSpecialist.profession}` as MessageKey)}</span>
      )}
      {author.mentor && <span className="role-badge mentor">{tr("c.mentor")}</span>}
    </span>
  );
}

export function PostCard({ locale, post, showGroup = true }: { locale: Locale; post: PostRow; showGroup?: boolean }) {
  const tr = translator(locale);
  const group = getGroup(post.groupSlug);
  return (
    <li className="post-card">
      <div className="post-meta">
        {post.kind !== "post" && <span className={`chip ${post.kind === "question" ? "accent" : "plain"}`}>{tr(`c.kind.${post.kind}` as MessageKey)}</span>}
        {post.kind === "question" && post.specialistAnswered && <span className="chip good">{tr("c.answered_by_specialist")}</span>}
        {showGroup && group && <Link href={`/community/g/${group.slug}`}>{group.title[locale]}</Link>}
      </div>
      <Link className="post-title" href={`/community/p/${post.id}`}>{post.title}</Link>
      <p className="small muted" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{post.body}</p>
      <div className="post-meta">
        <AuthorLine locale={locale} author={post.author} anonymous={post.anonymous} />
        <span>{fmtDate(locale, post.createdAt, { day: "numeric", month: "short" })}</span>
        <span>{tr("c.replies", { n: post.comments })}</span>
        {post.thanks > 0 && <span>{tr("c.thanks_count", { n: post.thanks })}</span>}
        {post.tags.map((t) => <Link key={t} className="tag" href={`/community?tag=${encodeURIComponent(t)}`}>#{t}</Link>)}
      </div>
    </li>
  );
}

export function ReportForm({ locale, targetType, targetId, back, warning }: { locale: Locale; targetType: "post" | "comment" | "conversation" | "user"; targetId: string; back: string; warning?: string }) {
  const tr = translator(locale);
  return (
    <details>
      <summary className="link-button" style={{ listStyle: "none" }}>{tr("c.report")}</summary>
      <form action={reportContent} className="stack" style={{ marginTop: 8, gap: 8 }}>
        <input type="hidden" name="targetType" value={targetType} />
        <input type="hidden" name="targetId" value={targetId} />
        <input type="hidden" name="back" value={back} />
        {warning && <p className="small note draft">{warning}</p>}
        <select name="reason" defaultValue="unsafe_advice" aria-label={tr("c.report")}>
          {(["unsafe_advice", "harassment", "spam", "selling", "privacy", "other"] as const).map((r) => <option key={r} value={r}>{tr(`c.reason.${r}` as MessageKey)}</option>)}
        </select>
        <textarea name="details" rows={2} maxLength={600} placeholder={tr("c.report.details")} />
        <button className="btn danger small" type="submit">{tr("c.report.send")}</button>
      </form>
    </details>
  );
}

export function CommunityNav({ locale, current, requests }: { locale: Locale; current: "feed" | "messages" | "profile" | "rules"; requests?: number }) {
  const tr = translator(locale);
  const tabs = [
    { id: "feed", href: "/community", label: tr("c.nav.feed") },
    { id: "messages", href: "/community/messages", label: requests ? `${tr("c.nav.messages")} (${requests})` : tr("c.nav.messages") },
    { id: "profile", href: "/community/profile", label: tr("c.nav.profile") },
    { id: "rules", href: "/community/rules", label: tr("c.nav.rules") },
  ];
  return (
    <nav className="tabs" aria-label={tr("c.title")}>
      {tabs.map((t) => <Link key={t.id} href={t.href} aria-current={current === t.id ? "page" : undefined}>{t.label}</Link>)}
    </nav>
  );
}

export function HeldNotice({ locale, reason }: { locale: Locale; reason: string }) {
  const tr = translator(locale);
  const key = (["unproven_treatment", "cure_claim", "dose", "story_review", "risk_of_harm"].includes(reason) ? `c.held.${reason}` : "c.held.unproven_treatment") as MessageKey;
  return <p className="note draft" role="status">{tr(key)}</p>;
}
