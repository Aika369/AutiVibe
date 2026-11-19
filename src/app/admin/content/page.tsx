import { ACTIVITIES } from "@/content/activities";
import { STAGES } from "@/content/pathway";
import { ReviewChip } from "@/components/bits";
import { requirePlatformAdmin } from "@/lib/access";
import { config } from "@/lib/config";
import { translator, type MessageKey } from "@/lib/i18n";

export default async function ContentReview() {
  const admin = await requirePlatformAdmin();
  const locale = admin.user.locale;
  const tr = translator(locale);
  return (
    <div className="stack-lg">
      <p className={`note ${config.requireReviewedContent ? "good" : "draft"} small`}>
        REQUIRE_REVIEWED_CONTENT = {String(config.requireReviewedContent)}. Content is edited in <code>src/content/</code>; sign-off is recorded in each entry&apos;s <code>review</code> field and goes through code review (docs/CONTENT_REVIEW.md).
      </p>
      <section className="stack">
        <h2>{tr("guide.title")}</h2>
        <div className="panel-flush table-wrap">
          <table className="data">
            <tbody>
              {STAGES.map((s) => (
                <tr key={s.slug}><td className="mono small">{s.slug}</td><td>{s.title[locale]}</td><td className="small muted">{s.sources.length} src</td><td><ReviewChip locale={locale} review={s.review} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="stack">
        <h2>{tr("child.plan.activity")}</h2>
        <div className="panel-flush table-wrap">
          <table className="data">
            <tbody>
              {ACTIVITIES.map((a) => (
                <tr key={a.slug}><td className="mono small">{a.slug}</td><td>{a.title[locale]}</td><td className="small muted">{tr(`domain.${a.domain}` as MessageKey)}</td><td><ReviewChip locale={locale} review={a.review} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
