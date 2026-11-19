/**
 * "Prepare my questions": turn a parent's worry into a short list of
 * questions to take to their specialist or doctor.
 *
 * This is the only AI feature a family uses directly, and it is built so
 * that it cannot answer: its entire output is questions. A worry about a
 * diagnosis or a medicine becomes a question for a qualified person.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Locale } from "@/db/schema";
import { preamble } from "../policy";
import { restoreNames } from "../redact";
import { runAi, type AiOutcome } from "../run";

export interface QuestionList {
  questions: string[];
}

const schema = z.object({ questions: z.array(z.string().min(5).max(240)).min(3).max(5) });

const TEMPLATE: Record<Locale, (worry: string) => string[]> = {
  en: (w) => [
    `I have noticed this: “${w}”. What could help us understand it better?`,
    "What can we try at home this week, and how often?",
    "How will we know whether it is helping?",
    "Is there anything we should stop doing or do differently?",
    "When should we look at this again together?",
  ],
  ru: (w) => [
    `Я заметила вот что: «${w}». Что поможет нам лучше это понять?`,
    "Что мы можем попробовать дома на этой неделе и как часто?",
    "Как мы поймём, что это помогает?",
    "Есть ли что-то, что нам стоит прекратить или делать иначе?",
    "Когда нам стоит вместе вернуться к этому вопросу?",
  ],
  kk: (w) => [
    `Мен мынаны байқадым: «${w}». Мұны жақсырақ түсінуге не көмектеседі?`,
    "Осы аптада үйде не істеп көре аламыз және қаншалықты жиі?",
    "Оның көмектесіп жатқанын қалай білеміз?",
    "Тоқтатуымыз керек не басқаша істеуіміз керек нәрсе бар ма?",
    "Бұл мәселеге қашан бірге қайта оралғанымыз жөн?",
  ],
};

function shorten(text: string, max = 160): string {
  const t = text.replace(/\s+/g, " ").trim();
  return t.length <= max ? t : t.slice(0, max - 1).trimEnd() + "…";
}

export async function prepareQuestions(
  db: Db,
  input: { actorId: string; childId: string; childName: string; locale: Locale; worry: string },
): Promise<AiOutcome<QuestionList>> {
  return runAi<QuestionList>(db, {
    feature: "question_prep",
    actorId: input.actorId,
    childId: input.childId,
    text: input.worry,
    names: { child: input.childName },

    prompt: (worry) => ({
      system: preamble(input.locale),
      maxTokens: 500,
      user: `A parent has written down something that is on their mind. Help them prepare for their next conversation with their child's specialist or doctor.

<family_text>${worry}</family_text>

Write 3 to 5 questions the parent could ask a qualified professional who knows [CHILD].
- Every item must be a question, ending with a question mark. Do not answer any of them.
- Do not suggest what the cause might be, and do not name any condition, medicine, dose, diet or therapy the parent did not mention themselves.
- If the parent asks about a diagnosis, a medicine or a treatment, turn that into a neutral question for the professional (for example about evidence, risks and alternatives).
- Use the parent's own words where you can. First person ("we", "I").

Schema: {"questions":[string]}`,
    }),

    parse: (json) => {
      const parsed = schema.safeParse(json);
      return parsed.success ? { questions: parsed.data.questions.map((q) => q.trim()) } : null;
    },
    render: (v) => ({ text: v.questions.join("\n"), questions: v.questions }),
    template: () => ({ questions: TEMPLATE[input.locale](shorten(input.worry)) }),
    restore: (v, map) => ({ questions: v.questions.map((q) => restoreNames(q, map)) }),
  });
}
