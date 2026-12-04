import Link from "next/link";
import { getDb } from "@/db/client";
import { caregiverChild, requireViewer } from "@/lib/access";
import { translator } from "@/lib/i18n";
import { FamilyTabs } from "./tabs";

export default async function FamilyChildLayout({ children, params }: { children: React.ReactNode; params: Promise<{ childId: string }> }) {
  const { childId } = await params;
  const viewer = await requireViewer();
  const db = await getDb();
  const { child } = await caregiverChild(db, viewer, childId);
  const tr = translator(viewer.user.locale);
  const base = `/family/${child.id}`;
  return (
    <div className="page narrow">
      <div className="page-head">
        <div className="spread">
          <h1>{child.displayName}</h1>
          <Link href="/family" className="small muted no-print">{tr("family.choose_child")}</Link>
        </div>
        <FamilyTabs
          tabs={[
            { href: base, label: tr("nav.family") },
            { href: `${base}/messages`, label: tr("family.messages") },
            { href: `${base}/questions`, label: tr("family.questions") },
            { href: `${base}/stickers`, label: tr("st.tab") },
            { href: `${base}/people`, label: tr("family.people") },
            { href: `${base}/consent`, label: tr("consent.title") },
          ]}
        />
      </div>
      {children}
    </div>
  );
}
