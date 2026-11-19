import type { Metadata } from "next";
import Link from "next/link";
import { getDb } from "@/db/client";
import { visibleStages } from "@/content/pathway";
import { HelpPanel, ReviewChip } from "@/components/bits";
import { caregiverChildren } from "@/lib/access";
import { config } from "@/lib/config";
import { translator } from "@/lib/i18n";
import { getLocale, getViewer } from "@/lib/session";
import { AskGuide } from "./ask";

export const metadata: Metadata = { title: "Guide" };

export default async function Guide() {
  const [viewer, locale] = await Promise.all([getViewer(), getLocale()]);
  const tr = translator(locale);
  const stages = visibleStages(config.requireReviewedContent);
  let questionsHref = "/login?next=/family";
  if (viewer?.isCaregiver) {
    const links = await caregiverChildren(await getDb(), viewer);
    if (links[0]) questionsHref = `/family/${links[0].child.id}/questions`;
  }
  return (
    <div className="page medium stack-lg">
      <div className="page-head">
        <h1>{tr("guide.title")}</h1>
        <p className="lede">{tr("guide.lede")}</p>
      </div>
      <AskGuide
        help={<HelpPanel locale={locale} />}
        questionsHref={questionsHref}
        labels={{
          title: tr("guide.ask"),
          placeholder: tr("guide.ask.placeholder"),
          submit: tr("guide.ask.submit"),
          note: tr("guide.ask.note"),
          none: tr("guide.answer.none"),
          redirect: tr("guide.answer.redirect"),
          sources: tr("guide.answer.sources"),
          questions: viewer?.isCaregiver ? tr("family.questions") : tr("guide.signin_for_questions"),
        }}
      />
      <ol className="stage-list">
        {stages.map((s) => (
          <li key={s.slug}>
            <span className="stage-num" aria-hidden="true">{s.order}</span>
            <div className="stack" style={{ gap: 6 }}>
              <Link href={`/guide/${s.slug}`}>{s.title[locale]}</Link>
              <p className="muted">{s.summary[locale]}</p>
              <div><ReviewChip locale={locale} review={s.review} /></div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
