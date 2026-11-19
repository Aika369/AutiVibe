import Link from "next/link";
import { getLocale } from "@/lib/session";
import { translator } from "@/lib/i18n";

export default async function NotFound() {
  const tr = translator(await getLocale());
  return (
    <div className="page narrow stack">
      <h1>404</h1>
      <p className="lede">{tr("not_found")}</p>
      <p><Link href="/">AutiVibe →</Link></p>
    </div>
  );
}
