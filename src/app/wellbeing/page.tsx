import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { wellbeingCheckins } from "@/db/schema";
import { checkIn } from "@/actions/wellbeing";
import { HelpPanel } from "@/components/bits";
import { requireViewer } from "@/lib/access";
import { fmtDate, translator, type MessageKey } from "@/lib/i18n";

export default async function Wellbeing({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const viewer = await requireViewer();
  const db = await getDb();
  const locale = viewer.user.locale;
  const tr = translator(locale);
  const history = await db.select().from(wellbeingCheckins).where(eq(wellbeingCheckins.userId, viewer.user.id)).orderBy(desc(wellbeingCheckins.createdAt)).limit(8);
  const lastWeek = history[0] && Date.now() - history[0].createdAt.getTime() < 6 * 86_400_000;

  return (
    <div className="page narrow stack-lg">
      <div className="page-head" style={{ marginBottom: 0 }}>
        <h1>{tr("wb.title")}</h1>
        <p className="lede">{tr("wb.lede")}</p>
        <p className="note small">{tr("wb.privacy")}</p>
      </div>

      {sp.help && <HelpPanel locale={locale} />}
      {sp.low && (
        <section className="panel stack">
          <h2 style={{ fontSize: 19 }}>{tr("wb.low.title")}</h2>
          <ul className="prose" style={{ margin: 0, paddingLeft: 22 }}>
            <li>{tr("wb.low.rest")}</li>
            <li>{tr("wb.low.talk")}</li>
            <li><Link href="/community/g/parent-wellbeing">{tr("wb.low.community")}</Link></li>
            <li>{tr("wb.low.line")}</li>
          </ul>
        </section>
      )}
      {sp.saved && !sp.low && !sp.help && <p className="note good" role="status">{tr("wb.saved")}</p>}

      {!sp.saved && (
        <form action={checkIn} className="panel stack">
          <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="stack">
            <legend style={{ fontWeight: 600, marginBottom: 8 }}>{lastWeek ? tr("wb.again") : tr("wb.question")}</legend>
            <div className="wellbeing-scale">
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n}>
                  <input type="radio" name="score" value={n} required />
                  {tr(`wb.score.${n}` as MessageKey)}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="field">
            {tr("wb.note")}
            <span className="field-hint">{tr("wb.note_hint")}</span>
            <textarea name="note" rows={3} maxLength={1000} />
          </label>
          <div className="form-actions"><button className="btn" type="submit">{tr("wb.submit")}</button></div>
        </form>
      )}

      {history.length > 1 && (
        <section className="stack">
          <h2 style={{ fontSize: 19 }}>{tr("wb.history")}</h2>
          <div className="trend" role="img" aria-label={tr("wb.history")}>
            {[...history].reverse().map((h) => <span key={h.id} style={{ height: `${h.score * 20}%` }} title={`${fmtDate(locale, h.createdAt)}: ${tr(`wb.score.${h.score}` as MessageKey)}`} />)}
          </div>
          <div className="spread small muted"><span>{fmtDate(locale, history[history.length - 1]!.createdAt, { day: "numeric", month: "short" })}</span><span>{fmtDate(locale, history[0]!.createdAt, { day: "numeric", month: "short" })}</span></div>
        </section>
      )}
    </div>
  );
}
