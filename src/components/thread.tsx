import { asc, eq } from "drizzle-orm";
import type { Db } from "@/db/client";
import { messages, users, type Locale } from "@/db/schema";
import { fmtDate, translator } from "@/lib/i18n";

export async function Thread({ db, childId, viewerId, locale }: { db: Db; childId: string; viewerId: string; locale: Locale }) {
  const tr = translator(locale);
  const rows = await db
    .select({ m: messages, name: users.name })
    .from(messages)
    .innerJoin(users, eq(users.id, messages.authorId))
    .where(eq(messages.childId, childId))
    .orderBy(asc(messages.createdAt));
  if (rows.length === 0) return <p className="muted">{tr("messages.empty")}</p>;
  return (
    <div className="thread" aria-live="polite">
      {rows.map(({ m, name }) => (
        <div key={m.id} className={`msg${m.authorId === viewerId ? " mine" : ""}`}>
          <div className="msg-meta">
            {name} · {fmtDate(locale, m.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
          </div>
          <div className="msg-body">{m.body}</div>
        </div>
      ))}
    </div>
  );
}
