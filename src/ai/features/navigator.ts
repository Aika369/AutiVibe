/**
 * Navigator: answers "what do I do next?" strictly from the reviewed guide
 * in src/content/pathway.ts, and always points to the stage it used.
 *
 * It does not answer questions about diagnosis or treatment (the input
 * guard redirects those to "Prepare my questions"), and when the guide has
 * nothing relevant it says so instead of improvising.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Locale } from "@/db/schema";
import { config } from "@/lib/config";
import { visibleStages, type Stage } from "@/content/pathway";
import { preamble } from "../policy";
import { runAi, type AiOutcome } from "../run";

export interface NavigatorAnswer {
  /** Empty when the guide has nothing relevant. */
  answer: string;
  stageSlugs: string[];
}

const schema = z.object({ answer: z.string().max(900), stageSlugs: z.array(z.string()).max(3) });

function stageText(stage: Stage, locale: Locale): string {
  return [stage.title[locale], stage.summary[locale], ...stage.steps[locale], ...stage.goodToKnow[locale]].join(" ");
}

/** Crude stemming that is good enough for RU/KK inflection: compare word starts. */
function tokens(text: string): string[] {
  return (text.toLowerCase().replace(/ё/g, "е").match(/[\p{L}\p{N}]{3,}/gu) ?? []).map((w) => (w.length > 5 ? w.slice(0, 5) : w));
}

const STOP = new Set(["что", "как", "где", "для", "это", "мне", "мой", "моя", "наш", "the", "and", "how", "what", "for", "can", "does", "with", "және", "мен", "үшін", "қалай", "what", "where", "when", "нужн", "можно", "should", "need", "child", "ребен", "бала", "балам"]);

export function retrieveStages(question: string, locale: Locale, requireReviewed: boolean): { stage: Stage; score: number }[] {
  const q = [...new Set(tokens(question))].filter((t) => !STOP.has(t));
  return visibleStages(requireReviewed)
    .map((stage) => {
      const body = new Set(tokens(stageText(stage, locale)));
      const title = new Set(tokens(stage.title[locale]));
      let score = 0;
      for (const t of q) {
        if (title.has(t)) score += 3;
        else if (body.has(t)) score += 1;
      }
      return { stage, score };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.stage.order - b.stage.order)
    .slice(0, 3);
}

export async function askNavigator(
  db: Db,
  input: { actorId: string | null; childId?: string; locale: Locale; question: string; templateOnly?: boolean },
): Promise<AiOutcome<NavigatorAnswer>> {
  const hits = retrieveStages(input.question, input.locale, config.requireReviewedContent);
  const allowed = new Set(hits.map((h) => h.stage.slug));

  return runAi<NavigatorAnswer>(db, {
    feature: "navigator",
    templateOnly: input.templateOnly,
    actorId: input.actorId,
    childId: input.childId,
    text: input.question,

    prompt: (question) => ({
      system: preamble(input.locale),
      maxTokens: 600,
      user: `Answer the family's question using ONLY the guide passages below. If the passages do not answer it, return {"answer":"","stageSlugs":[]}.

<guide>${hits
        .map((h) => `<stage slug="${h.stage.slug}">${stageText(h.stage, input.locale)}</stage>`)
        .join("\n")}</guide>
<family_text>${question}</family_text>

- At most five short sentences. Practical next steps first.
- Do not add facts, organisations, deadlines, amounts or legal claims that are not in the passages.
- "stageSlugs": the slugs of the passages you used.

Schema: {"answer":string,"stageSlugs":[string]}`,
    }),

    parse: (json) => {
      if (hits.length === 0) return null;
      const parsed = schema.safeParse(json);
      if (!parsed.success) return null;
      const slugs = parsed.data.stageSlugs.filter((s) => allowed.has(s));
      if (parsed.data.answer.trim() && slugs.length === 0) return null; // an answer with no source is not allowed
      return { answer: parsed.data.answer.trim(), stageSlugs: slugs };
    },
    render: (v) => ({ text: v.answer }),
    template: () => {
      const top = hits[0];
      if (!top) return { answer: "", stageSlugs: [] };
      return { answer: top.stage.summary[input.locale], stageSlugs: hits.slice(0, 2).map((h) => h.stage.slug) };
    },
  });
}
