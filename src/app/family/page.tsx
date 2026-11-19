import Link from "next/link";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { caregiverChildren, requireViewer } from "@/lib/access";
import { translator } from "@/lib/i18n";

export default async function FamilyIndex() {
  const viewer = await requireViewer();
  const db = await getDb();
  const links = await caregiverChildren(db, viewer);
  if (links.length === 0) redirect("/join");
  if (links.length === 1) redirect(`/family/${links[0]!.child.id}`);
  const tr = translator(viewer.user.locale);
  return (
    <div className="page narrow stack">
      <h1>{tr("family.choose_child")}</h1>
      {links.map((l) => (
        <Link key={l.child.id} href={`/family/${l.child.id}`} className="panel row-link">{l.child.displayName}</Link>
      ))}
    </div>
  );
}
