import Link from "next/link";
import { notFound } from "next/navigation";
import { getStage, visibleStages } from "@/content/pathway";
import { ReviewChip } from "@/components/bits";
import { config } from "@/lib/config";
import { translator } from "@/lib/i18n";
import { getLocale } from "@/lib/session";

export default async function StagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stage = getStage(slug);
  const stages = visibleStages(config.requireReviewedContent);
  if (!stage || !stages.includes(stage)) notFound();
  const locale = await getLocale();
  const tr = translator(locale);
  const next = stages.find((s) => s.order === stage.order + 1);
  return (
    <div className="page medium stack-lg">
      <div className="page-head">
        <Link href="/guide" className="small">← {tr("guide.title")}</Link>
        <span className="label">{tr("guide.stage", { n: stage.order })}</span>
        <h1>{stage.title[locale]}</h1>
        <p className="lede">{stage.summary[locale]}</p>
        <div><ReviewChip locale={locale} review={stage.review} /></div>
      </div>
      <section className="prose">
        <h2>{tr("guide.steps")}</h2>
        <ol>{stage.steps[locale].map((s, i) => <li key={i}>{s}</li>)}</ol>
      </section>
      <section className="prose">
        <h2>{tr("guide.good_to_know")}</h2>
        <ul>{stage.goodToKnow[locale].map((s, i) => <li key={i}>{s}</li>)}</ul>
      </section>
      <section className="stack">
        <h3>{tr("guide.sources")}</h3>
        <ul className="sources">
          {stage.sources.map((s) => (
            <li key={s.url}><a href={s.url} rel="noopener noreferrer" target="_blank">{s.title}</a> — {s.dated}</li>
          ))}
        </ul>
      </section>
      {next && <p><Link className="btn secondary" href={`/guide/${next.slug}`}>{tr("guide.next")}: {next.title[locale]} →</Link></p>}
    </div>
  );
}
