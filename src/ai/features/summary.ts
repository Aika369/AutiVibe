/**
 * Pre-session summary of home practice for the specialist.
 *
 * Every number is computed here, in code, from the family's own logs. A
 * model, when one is used, only turns those facts into a few readable
 * sentences — it is never asked to count, judge progress or interpret
 * behaviour.
 */
import { and, desc, eq, gte, inArray } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "@/db/client";
import { activityLogs, messages, planItems, plans, type Locale } from "@/db/schema";
import { getActivity } from "@/content/activities";
import { preamble } from "../policy";
import { restoreNames } from "../redact";
import { runAi, type AiOutcome } from "../run";

export interface PracticeItemFacts {
  activitySlug: string;
  title: string;
  targetPerWeek: number;
  done: number;
  wentWell: number;
  mixed: number;
  hard: number;
}

export interface PracticeFacts {
  periodDays: number;
  totalDone: number;
  daysWithPractice: number;
  lastPracticeDaysAgo: number | null;
  items: PracticeItemFacts[];
  /** The family's own words, newest first. */
  familyNotes: string[];
  familyMessagesInPeriod: number;
}

const DAY = 24 * 60 * 60 * 1000;

export async function computePracticeFacts(db: Db, childId: string, since: Date, locale: Locale, now = new Date()): Promise<PracticeFacts> {
  const [plan] = await db
    .select({ id: plans.id })
    .from(plans)
    .where(and(eq(plans.childId, childId), eq(plans.status, "sent")))
    .orderBy(desc(plans.approvedAt))
    .limit(1);

  const items = plan
    ? await db.select().from(planItems).where(eq(planItems.planId, plan.id)).orderBy(planItems.position)
    : [];

  const logs = await db
    .select()
    .from(activityLogs)
    .where(and(eq(activityLogs.childId, childId), gte(activityLogs.doneAt, since)))
    .orderBy(desc(activityLogs.doneAt));

  // Logs may belong to items of an earlier plan in the same period.
  const loggedItemIds = [...new Set(logs.map((l) => l.planItemId))];
  const loggedItems = loggedItemIds.length
    ? await db.select({ id: planItems.id, slug: planItems.activitySlug }).from(planItems).where(inArray(planItems.id, loggedItemIds))
    : [];
  const slugOfItem = new Map(loggedItems.map((i) => [i.id, i.slug]));

  const bySlug = new Map<string, PracticeItemFacts>();
  for (const item of items) {
    bySlug.set(item.activitySlug, {
      activitySlug: item.activitySlug,
      title: getActivity(item.activitySlug)?.title[locale] ?? item.activitySlug,
      targetPerWeek: item.timesPerWeek,
      done: 0,
      wentWell: 0,
      mixed: 0,
      hard: 0,
    });
  }
  for (const log of logs) {
    const slug = slugOfItem.get(log.planItemId);
    if (!slug) continue;
    const row =
      bySlug.get(slug) ??
      bySlug
        .set(slug, { activitySlug: slug, title: getActivity(slug)?.title[locale] ?? slug, targetPerWeek: 0, done: 0, wentWell: 0, mixed: 0, hard: 0 })
        .get(slug)!;
    row.done += 1;
    if (log.howItWent === "went_well") row.wentWell += 1;
    else if (log.howItWent === "mixed") row.mixed += 1;
    else row.hard += 1;
  }

  const familyMessages = await db
    .select({ id: messages.id })
    .from(messages)
    .where(and(eq(messages.childId, childId), eq(messages.authorSide, "family"), gte(messages.createdAt, since)));

  const days = new Set(logs.map((l) => l.doneAt.toISOString().slice(0, 10)));
  const latest = logs[0]?.doneAt;

  return {
    periodDays: Math.max(1, Math.round((now.getTime() - since.getTime()) / DAY)),
    totalDone: logs.length,
    daysWithPractice: days.size,
    lastPracticeDaysAgo: latest ? Math.floor((now.getTime() - latest.getTime()) / DAY) : null,
    items: [...bySlug.values()],
    familyNotes: logs.map((l) => l.note?.trim()).filter((n): n is string => !!n).slice(0, 6),
    familyMessagesInPeriod: familyMessages.length,
  };
}

/* ───────────────────────────── Template narrative ─────────────────────── */

/** Pick a plural form: ru needs one/few/many, kk and en don't inflect after numbers in the same way. */
function plural(locale: Locale, n: number, forms: { one: string; few?: string; many: string }): string {
  const rule = new Intl.PluralRules(locale === "kk" ? "kk-KZ" : locale === "ru" ? "ru-RU" : "en-GB").select(n);
  if (rule === "one") return forms.one;
  if (rule === "few") return forms.few ?? forms.many;
  return forms.many;
}

const T: Record<Locale, {
  none: (d: number) => string;
  overall: (total: number, days: number, period: number) => string;
  item: (title: string, done: number, target: number) => string;
  hard: (titles: string) => string;
  well: (titles: string) => string;
  notes: (n: number) => string;
}> = {
  en: {
    none: (d) => `No home practice was logged in the last ${d} days. It may be worth asking what got in the way before setting new activities.`,
    overall: (t, days, p) => `In the last ${p} days the family logged ${t} ${plural("en", t, { one: "try", many: "tries" })} on ${days} different ${plural("en", days, { one: "day", many: "days" })}.`,
    item: (title, done, target) => `“${title}”: ${done} logged${target ? `, against ${target} a week planned` : ""}.`,
    hard: (titles) => `Marked as hard more often than not: ${titles}.`,
    well: (titles) => `Mostly went well: ${titles}.`,
    notes: (n) => `The family left ${n} ${plural("en", n, { one: "note", many: "notes" })} in their own words, shown below.`,
  },
  ru: {
    none: (d) => `За последние ${d} ${plural("ru", d, { one: "день", few: "дня", many: "дней" })} домашние занятия не отмечались. Возможно, прежде чем давать новые задания, стоит спросить, что помешало.`,
    overall: (t, days, p) =>
      `За последние ${p} ${plural("ru", p, { one: "день", few: "дня", many: "дней" })} семья отметила ${t} ${plural("ru", t, { one: "занятие", few: "занятия", many: "занятий" })} — в ${days} ${plural("ru", days, { one: "день", few: "разных дня", many: "разных дней" })}.`,
    item: (title, done, target) => `«${title}»: ${done} ${plural("ru", done, { one: "раз", few: "раза", many: "раз" })}${target ? ` (план — ${target} в неделю)` : ""}.`,
    hard: (titles) => `Чаще отмечалось как трудное: ${titles}.`,
    well: (titles) => `В основном шло хорошо: ${titles}.`,
    notes: (n) => `Семья оставила ${n} ${plural("ru", n, { one: "заметку", few: "заметки", many: "заметок" })} своими словами — они ниже.`,
  },
  kk: {
    none: (d) => `Соңғы ${d} күнде үйдегі жаттығулар белгіленбеді. Жаңа тапсырма бермес бұрын не кедергі болғанын сұраған жөн болар.`,
    overall: (t, days, p) => `Соңғы ${p} күнде отбасы ${days} түрлі күні барлығы ${t} жаттығуды белгіледі.`,
    item: (title, done, target) => `«${title}»: ${done} рет${target ? ` (жоспар — аптасына ${target})` : ""}.`,
    hard: (titles) => `Көбіне қиын деп белгіленген: ${titles}.`,
    well: (titles) => `Негізінен жақсы өтті: ${titles}.`,
    notes: (n) => `Отбасы өз сөзімен ${n} жазба қалдырды — олар төменде.`,
  },
};

export function templateNarrative(facts: PracticeFacts, locale: Locale): string {
  const t = T[locale];
  if (facts.totalDone === 0) return t.none(facts.periodDays);
  const lines = [t.overall(facts.totalDone, facts.daysWithPractice, facts.periodDays)];
  for (const i of facts.items) lines.push(t.item(i.title, i.done, i.targetPerWeek));
  const hard = facts.items.filter((i) => i.done > 0 && i.hard > i.wentWell + i.mixed).map((i) => `«${i.title}»`);
  const well = facts.items.filter((i) => i.done > 0 && i.wentWell > i.mixed + i.hard).map((i) => `«${i.title}»`);
  if (well.length) lines.push(t.well(well.join(", ")));
  if (hard.length) lines.push(t.hard(hard.join(", ")));
  if (facts.familyNotes.length) lines.push(t.notes(facts.familyNotes.length));
  return lines.join(" ");
}

/* ───────────────────────────── Feature ────────────────────────────────── */

export interface ProgressSummary {
  narrative: string;
}

const schema = z.object({ narrative: z.string().min(20).max(1200) });

export async function summariseProgress(
  db: Db,
  input: { actorId: string; child: { id: string; displayName: string }; locale: Locale; facts: PracticeFacts; peopleNames?: string[] },
): Promise<AiOutcome<ProgressSummary>> {
  const { facts, locale } = input;
  return runAi<ProgressSummary>(db, {
    feature: "progress_summary",
    actorId: input.actorId,
    childId: input.child.id,
    // The family's own notes are the only free text involved: screen those.
    text: facts.familyNotes.join("\n"),
    names: { child: input.child.displayName, people: input.peopleNames },

    prompt: (notes) => ({
      system: preamble(locale),
      maxTokens: 500,
      user: `Write a short pre-session briefing for a specialist about one family's home practice. The reader is a professional with two minutes before the session.

<facts>${JSON.stringify({ ...facts, familyNotes: undefined })}</facts>
<family_text>${notes}</family_text>

- Four to six sentences. Lead with how much practice happened, then what went well, then what was hard.
- Use only the numbers in <facts>. Do not calculate anything new, and do not judge whether [CHILD] is progressing.
- You may quote the family's own words briefly. Do not interpret them or suggest causes.
- End with one neutral question the specialist might ask the family. Suggest no techniques.

Schema: {"narrative":string}`,
    }),

    parse: (json) => {
      const parsed = schema.safeParse(json);
      return parsed.success ? { narrative: parsed.data.narrative.trim() } : null;
    },
    render: (v) => ({ text: v.narrative }),
    template: () => ({ narrative: templateNarrative(facts, locale) }),
    restore: (v, map) => ({ narrative: restoreNames(v.narrative, map) }),
  });
}
