import type { Metadata } from "next";
import Link from "next/link";
import { ACTIVITIES } from "@/content/activities";
import { PYRAMID, PYRAMID_CAVEAT, PYRAMID_REVIEW } from "@/content/pyramid";
import { ReviewChip } from "@/components/bits";
import { PyramidView } from "@/components/pyramid";
import { config } from "@/lib/config";
import { translator } from "@/lib/i18n";
import { getLocale } from "@/lib/session";

export const metadata: Metadata = { title: "Pyramid of Learning" };

export default async function PyramidPage() {
  const locale = await getLocale();
  const tr = translator(locale);
  const library = config.requireReviewedContent ? ACTIVITIES.filter((a) => a.review.status === "reviewed") : ACTIVITIES;
  return (
    <div className="page medium stack-lg">
      <div className="page-head">
        <Link href="/guide" className="small">← {tr("guide.title")}</Link>
        <h1>{tr("pyramid.title")}</h1>
        <p className="lede">{tr("pyramid.lede")}</p>
        <div><ReviewChip locale={locale} review={PYRAMID_REVIEW} /></div>
      </div>
      <p className="note">{PYRAMID_CAVEAT[locale]}</p>
      <PyramidView locale={locale} detailed linkToPage={false} />
      <section className="stack">
        <h2>{tr("pyramid.activities")}</h2>
        {[...PYRAMID].sort((a, b) => b.order - a.order).filter((l) => l.homeActivities).map((level) => {
          const list = library.filter((a) => a.level === level.id);
          if (list.length === 0) return null;
          return (
            <div key={level.id} className="stack" style={{ gap: 6 }}>
              <span className="label">{level.title[locale]}</span>
              <p>{list.map((a) => a.title[locale]).join(" · ")}</p>
            </div>
          );
        })}
        <p className="small muted">{tr("pyramid.activities_note")}</p>
      </section>
      <section className="stack">
        <h3>{tr("guide.sources")}</h3>
        <ul className="sources">
          <li><a href="https://autism-frc.ru/life-in-society/sports/1244" rel="noopener noreferrer" target="_blank">М. В. Соловьёва. Пирамида обучения Williams &amp; Schellenberger версии 2020 года — Федеральный ресурсный центр по РАС</a></li>
          <li><a href="https://autfitness.ru/art1" rel="noopener noreferrer" target="_blank">М. В. Соловьёва. The refreshing of the Pyramid of learning of Williams &amp; Schellenberger — Aut Fitness</a></li>
          <li>Williams M. S., Shellenberger S. “How Does Your Engine Run?” Leader&apos;s Guide to the Alert Program for Self-Regulation. TherapyWorks, 1996.</li>
        </ul>
      </section>
    </div>
  );
}
