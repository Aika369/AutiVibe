import { and, eq, gte, inArray } from "drizzle-orm";
import { getDb } from "@/db/client";
import { activityLogs, planItems } from "@/db/schema";
import { Sticker } from "@/components/badge-art";
import { caregiverChild, requireViewer } from "@/lib/access";
import { currentPlanItemIds } from "@/lib/family-data";
import { translator } from "@/lib/i18n";

function weekStart(now = new Date()): Date {
  const local = new Date(now.getTime() + 5 * 3_600_000);
  const day = (local.getUTCDay() + 6) % 7;
  local.setUTCHours(0, 0, 0, 0);
  return new Date(local.getTime() - day * 86_400_000 - 5 * 3_600_000);
}

export default async function Stickers({ params }: { params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  const viewer = await requireViewer();
  const db = await getDb();
  const { child } = await caregiverChild(db, viewer, childId);
  const tr = translator(viewer.user.locale);
  const ids = await currentPlanItemIds(db, childId);
  const target = ids.length ? (await db.select({ t: planItems.timesPerWeek }).from(planItems).where(inArray(planItems.id, ids))).reduce((s, r) => s + r.t, 0) : 7;
  const logs = await db.select({ id: activityLogs.id }).from(activityLogs).where(and(eq(activityLogs.childId, childId), gte(activityLogs.doneAt, weekStart())));
  const slots = Math.max(target, logs.length, 6);
  return (
    <div className="stack">
      <h2>{tr("st.title", { name: child.displayName })}</h2>
      <p className="muted">{tr("st.lede")}</p>
      <div className="sticker-sheet" aria-label={tr("st.count", { n: logs.length })}>
        {Array.from({ length: slots }, (_, i) => (
          <div key={i} className={`sticker-slot${i < logs.length ? " filled" : ""}`}>{i < logs.length ? <Sticker index={i} /> : null}</div>
        ))}
      </div>
      <p className="small muted">{tr("st.count", { n: logs.length })} · {tr("st.note")}</p>
    </div>
  );
}
