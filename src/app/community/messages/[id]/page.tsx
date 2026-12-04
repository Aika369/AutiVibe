import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { and, asc, eq, isNull, ne, or } from "drizzle-orm";
import { getDb } from "@/db/client";
import { conversations, directMessages } from "@/db/schema";
import { respondConversation, sendDirectMessage, unblockConversation } from "@/actions/community";
import { HelpPanel } from "@/components/bits";
import { ReportForm } from "@/components/community-bits";
import { requireViewer } from "@/lib/access";
import { authorInfo } from "@/lib/community";
import { getProfile } from "@/lib/community-queries";
import { fmtDate, translator } from "@/lib/i18n";

export default async function Conversation({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const viewer = await requireViewer();
  const db = await getDb();
  if (!(await getProfile(db, viewer.user.id))) redirect("/community/join");
  const me = viewer.user.id;
  const [conv] = await db.select().from(conversations).where(and(eq(conversations.id, id), or(eq(conversations.userA, me), eq(conversations.userB, me))));
  if (!conv) notFound();
  const locale = viewer.user.locale;
  const tr = translator(locale);
  const other = conv.userA === me ? conv.userB : conv.userA;
  const people = await authorInfo(db, [me, other]);
  const msgs = await db.select().from(directMessages).where(eq(directMessages.conversationId, id)).orderBy(asc(directMessages.createdAt));
  await db.update(directMessages).set({ readAt: new Date() }).where(and(eq(directMessages.conversationId, id), ne(directMessages.senderId, me), isNull(directMessages.readAt)));
  const back = `/community/messages/${id}`;
  const incomingRequest = conv.status === "requested" && conv.requestedBy !== me;
  const canWrite = conv.status === "accepted" || (conv.status === "requested" && conv.requestedBy === me);

  return (
    <div className="page narrow stack">
      <Link href="/community/messages" className="small">← {tr("c.nav.messages")}</Link>
      <h1 style={{ fontSize: 26 }}>{people.get(other)?.name}</h1>
      {sp.help && <HelpPanel locale={locale} />}
      {sp.reported && <p className="note good small" role="status">{tr("c.reported")}</p>}
      {sp.wait && <p className="note draft small">{tr("c.dm.wait")}</p>}
      {conv.status === "requested" && conv.requestedBy === me && <p className="note draft small">{tr("c.dm.waiting_note")}</p>}
      {conv.status === "blocked" && <p className="note attention small">{tr("c.dm.blocked")}</p>}

      <div className="thread">
        {msgs.map((m) => (
          <div key={m.id} className={`msg${m.senderId === me ? " mine" : ""}`}>
            <div className="msg-meta">{people.get(m.senderId)?.name} · {fmtDate(locale, m.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>
            <div className="msg-body">{m.body}</div>
          </div>
        ))}
      </div>

      {incomingRequest && (
        <form action={respondConversation} className="panel stack">
          <input type="hidden" name="conversationId" value={id} />
          <p>{tr("c.dm.request_from", { name: people.get(other)?.name ?? "" })}</p>
          <div className="form-actions">
            <button className="btn" name="decision" value="accept" type="submit">{tr("c.dm.accept")}</button>
            <button className="btn secondary" name="decision" value="decline" type="submit">{tr("c.dm.decline")}</button>
            <button className="btn danger" name="decision" value="block" type="submit">{tr("c.dm.block")}</button>
          </div>
        </form>
      )}

      {canWrite && (
        <form action={sendDirectMessage} className="stack">
          <input type="hidden" name="conversationId" value={id} />
          <label className="visually-hidden" htmlFor="dm-body">{tr("messages.send")}</label>
          <textarea id="dm-body" name="body" rows={3} maxLength={2000} required />
          <div className="form-actions"><button className="btn" type="submit">{tr("messages.send")}</button></div>
        </form>
      )}

      <div className="row" style={{ gap: 16, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
        {conv.status !== "blocked" ? (
          <form action={respondConversation} className="inline-form">
            <input type="hidden" name="conversationId" value={id} />
            <button className="link-button" name="decision" value="block" type="submit">{tr("c.dm.block")}</button>
          </form>
        ) : conv.blockedBy === me ? (
          <form action={unblockConversation} className="inline-form">
            <input type="hidden" name="conversationId" value={id} />
            <button className="link-button" type="submit">{tr("c.dm.unblock")}</button>
          </form>
        ) : null}
        <ReportForm locale={locale} targetType="conversation" targetId={id} back={back} warning={tr("c.dm.report_warning")} />
      </div>
    </div>
  );
}
