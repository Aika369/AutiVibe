import { saveSettings } from "@/actions/auth";
import { requireViewer } from "@/lib/access";
import { translator, type MessageKey } from "@/lib/i18n";

export default async function Settings({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const viewer = await requireViewer();
  const tr = translator(viewer.user.locale);
  return (
    <div className="page narrow stack">
      <h1>{tr("settings.title")}</h1>
      {sp.saved && <p className="note good" role="status">{tr("settings.saved")}</p>}
      <form action={saveSettings} className="panel stack">
        <label className="field">
          {tr("settings.language")}
          <select name="locale" defaultValue={viewer.user.locale}>
            {(["kk", "ru", "en"] as const).map((l) => <option key={l} value={l}>{tr(`lang.${l}` as MessageKey)}</option>)}
          </select>
        </label>
        <div className="form-actions"><button className="btn" type="submit">{tr("settings.save")}</button></div>
      </form>
      <p className="small muted">{viewer.user.email ?? viewer.user.phone}</p>
    </div>
  );
}
