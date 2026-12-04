import { getDb } from "@/db/client";
import { CommunityNav } from "@/components/community-bits";
import { requireViewer } from "@/lib/access";
import { pendingRequests } from "@/lib/community-queries";
import { translator } from "@/lib/i18n";
import { RulesList } from "../rules-text";

export default async function Rules() {
  const viewer = await requireViewer();
  const tr = translator(viewer.user.locale);
  const requests = await pendingRequests(await getDb(), viewer.user.id);
  return (
    <div className="page medium stack">
      <h1>{tr("c.rules.title")}</h1>
      <CommunityNav locale={viewer.user.locale} current="rules" requests={requests} />
      <RulesList locale={viewer.user.locale} />
    </div>
  );
}
