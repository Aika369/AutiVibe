import Link from "next/link";
import { getLocale } from "@/lib/session";
import { translator } from "@/lib/i18n";

export default async function Home() {
  const locale = await getLocale();
  const tr = translator(locale);
  return (
    <div className="page stack-lg">
      <section className="hero">
        <p className="label">{tr("brand.tagline")}</p>
        <h1>{tr("home.title")}</h1>
        <p className="lede">{tr("home.lede")}</p>
        <div className="form-actions">
          <Link className="btn" href="/guide">{tr("home.guide_cta")}</Link>
          <Link className="btn secondary" href="/directory">{tr("home.directory_cta")}</Link>
        </div>
      </section>

      <section className="loop" aria-label="How it works">
        <div>
          <span className="label">{tr("home.for_specialists")}</span>
          <p>{tr("home.for_specialists.body")}</p>
        </div>
        <div>
          <span className="label">{tr("home.for_families")}</span>
          <p>{tr("home.for_families.body")}</p>
        </div>
        <div>
          <span className="label">{tr("home.for_centres")}</span>
          <p>{tr("home.for_centres.body")}</p>
        </div>
      </section>

      <section className="note">
        <h3 style={{ marginBottom: 6 }}>{tr("home.limits.title")}</h3>
        <p>{tr("home.limits.body")} <Link href="/data-promise">{tr("nav.data")} →</Link></p>
      </section>
    </div>
  );
}
