import Link from "next/link";
import { redirect } from "next/navigation";
import { desc, eq, or } from "drizzle-orm";
import { getDb } from "@/db/client";
import { conversations, directMessages } from "@/db/schema";
import { respondConversation } from "@/actions/community";
import { CommunityNav } from "@/components/community-bits";
import { requireViewer } from "@/lib/access";
import { authorInfo } from "@/lib/community";
import { getProfile, pendingRequests } from "@/lib/community-queries";
import { fmtDate, translator } from "@/lib/i18n";

export default async function Messages({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const viewer = await requireViewer();
  const db = await getDb();
  if (!(await getProfile(db, viewer.user.id))) redirect("/community/join");
  const locale = viewer.user.locale;
  const tr = translator(locale);
  const me = viewer.user.id;
  const convs = await db
    .select()
    .from(conversations)
    .where(or(eq(conversations.userA, me), eq(conversations.userB, me)))
    .orderBy(desc(conversations.lastMessageAt));
  const others = convs.map((c) => (c.userA === me ? c.userB : c.userA));
  const people = await authorInfo(db, others);
  const lastMessages = await Promise.all(
    convs.map((c) => db.select().from(directMessages).where(eq(directMessages.conversationId, c.id)).orderBy(desc(directMessages.createdAt)).limit(1)),
  );
  const incoming = convs.filter((c) => c.status === "requested" && c.requestedBy !== me);
  const rest = convs.filter((c) => !(c.status === "requested" && c.requestedBy !== me) && c.status !== "declined");
  const requests = await pendingRequests(db, me);

  const preview = (i: number) => lastMessages[i]?.[0]?.body.slice(0, 120) ?? "";

  return (
    <div className="page medium stack">
      <h1>{tr("c.nav.messages")}</h1>
      <CommunityNav locale={locale} current="messages" requests={requests} />
      <p className="small muted">{tr("c.dm.privacy")}</p>
      {sp.blocked && <p className="note good small" role="status">{tr("c.dm.blocked_done")}</p>}

      {incoming.length > 0 && (
        <section className="stack">
          <h2 style={{ fontSize: 19 }}>{tr("c.dm.requests")}</h2>
          {incoming.map((c) => {
            const i = convs.indexOf(c);
            const other = c.userA === me ? c.userB : c.userA;
            return (
              <article key={c.id} className="panel stack" style={{ gap: 8 }}>
                <strong>{people.get(other)?.name}</strong>
                <p className="small">{preview(i)}</p>
                <form action={respondConversation} className="form-actions">
                  <input type="hidden" name="conversationId" value={c.id} />
                  <button className="btn small" name="decision" value="accept" type="submit">{tr("c.dm.accept")}</button>
                  <button className="btn secondary small" name="decision" value="decline" type="submit">{tr("c.dm.decline")}</button>
                  <button className="btn danger small" name="decision" value="block" type="submit">{tr("c.dm.block")}</button>
                </form>
              </article>
            );
          })}
        </section>
      )}

      <section className="stack">
        {rest.length === 0 && incoming.length === 0 && <p className="muted">{tr("c.dm.none")}</p>}
        <ul className="post-list">
          {rest.map((c) => {
            const i = convs.indexOf(c);
            const other = c.userA === me ? c.userB : c.userA;
            return (
              <li key={c.id} className="post-card">
                <div className="spread">
                  <Link className="post-title" href={`/community/messages/${c.id}`}>{people.get(other)?.name}</Link>
                  <span className="small muted">{fmtDate(locale, c.lastMessageAt, { day: "numeric", month: "short" })}</span>
                </div>
                <p className="small muted">{preview(i)}</p>
                {c.status === "requested" && <span className="chip draft">{tr("c.dm.waiting")}</span>}
                {c.status === "blocked" && <span className="chip attention">{tr("c.dm.blocked")}</span>}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
