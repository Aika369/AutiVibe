import { addChild } from "@/actions/workspace";
import { requireSpecialist } from "@/lib/access";
import { translator, type MessageKey } from "@/lib/i18n";

export default async function NewChild({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const viewer = await requireSpecialist();
  const tr = translator(viewer.user.locale);
  const year = new Date().getFullYear();
  return (
    <div className="page narrow stack">
      <h1>{tr("new.title")}</h1>
      <p className="muted">{tr("new.lede")}</p>
      {sp.error && <p className="note attention" role="alert">{tr("new.error")}</p>}
      <form action={addChild} className="panel stack">
        <label className="field">
          {tr("new.name")}
          <input type="text" name="displayName" required minLength={2} maxLength={40} autoComplete="off" />
        </label>
        <div className="grid-3" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <label className="field">
            {tr("new.year")}
            <select name="birthYear" defaultValue={year - 4}>
              {Array.from({ length: 18 }, (_, i) => year - i).map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </label>
          <label className="field">
            {tr("new.language")}
            <select name="homeLanguage" defaultValue={viewer.user.locale}>
              {(["kk", "ru", "en"] as const).map((l) => <option key={l} value={l}>{tr(`lang.${l}` as MessageKey)}</option>)}
            </select>
          </label>
        </div>
        <label className="field">
          {tr("new.strengths")}
          <textarea name="strengths" maxLength={1000} />
        </label>
        <div className="form-actions"><button className="btn" type="submit">{tr("new.submit")}</button></div>
      </form>
    </div>
  );
}
