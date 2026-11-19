import { getDb } from "@/db/client";
import { sendFamilyMessage } from "@/actions/family";
import { HelpPanel } from "@/components/bits";
import { Thread } from "@/components/thread";
import { caregiverChild, requireViewer } from "@/lib/access";
import { translator } from "@/lib/i18n";

export default async function FamilyMessages({ params, searchParams }: { params: Promise<{ childId: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ childId }, sp] = await Promise.all([params, searchParams]);
  const viewer = await requireViewer();
  const db = await getDb();
  const { child } = await caregiverChild(db, viewer, childId);
  const locale = viewer.user.locale;
  const tr = translator(locale);
  return (
    <div className="stack">
      {sp.help && <HelpPanel locale={locale} />}
      <p className="small muted">{tr("messages.sla")}</p>
      <Thread db={db} childId={child.id} viewerId={viewer.user.id} locale={locale} />
      {child.status === "active" && (
        <form action={sendFamilyMessage} className="stack no-print">
          <input type="hidden" name="childId" value={child.id} />
          <label className="visually-hidden" htmlFor="body">{tr("messages.placeholder")}</label>
          <textarea id="body" name="body" placeholder={tr("messages.placeholder")} maxLength={2000} required />
          <div className="form-actions"><button className="btn" type="submit">{tr("messages.send")}</button></div>
        </form>
      )}
    </div>
  );
}
