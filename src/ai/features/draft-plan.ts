/**
 * After a session, turn the specialist's note into a draft home plan.
 *
 * The model may only CHOOSE from activities retrieved out of the reviewed
 * library and ADAPT their wording. It cannot invent an activity: a slug
 * outside the candidate list fails validation and the template is used.
 * Whatever the origin, the plan stays a draft until the specialist approves it.
 */
import { z } from "zod";
import type { Db } from "@/db/client";
import type { Domain, Locale } from "@/db/schema";
import { config } from "@/lib/config";
import { retrieveActivities } from "@/content/activities";
import { preamble } from "../policy";
import { restoreNames } from "../redact";
import { runAi, type AiOutcome } from "../run";

export interface PlanDraftItem {
  activitySlug: string;
  goalId: string | null;
  adaptation: string | null;
  timesPerWeek: number;
}
export interface PlanDraft {
  items: PlanDraftItem[];
  noteToFamily: string | null;
}

export interface DraftPlanInput {
  actorId: string;
  child: { id: string; displayName: string; birthYear: number; homeLanguage: Locale };
  goals: { id: string; domain: Domain; title: string }[];
  sessionNote: string;
  peopleNames?: string[];
}

const schema = z.object({
  items: z
    .array(
      z.object({
        activitySlug: z.string(),
        goalId: z.string().nullable().optional(),
        adaptation: z.string().max(400).nullable().optional(),
        timesPerWeek: z.number().int().min(1).max(7),
      }),
    )
    .min(2)
    .max(4),
  noteToFamily: z.string().max(400).nullable().optional(),
});

export async function draftHomePlan(db: Db, input: DraftPlanInput): Promise<AiOutcome<PlanDraft>> {
  const locale = input.child.homeLanguage;
  const domains = [...new Set(input.goals.map((g) => g.domain))];
  const candidates = retrieveActivities(
    `${input.sessionNote} ${input.goals.map((g) => g.title).join(" ")}`,
    domains,
    { requireReviewed: config.requireReviewedContent, limit: 8 },
  );
  const candidateSlugs = new Set(candidates.map((c) => c.slug));
  const goalIds = new Set(input.goals.map((g) => g.id));
  const age = Math.max(0, new Date().getFullYear() - input.child.birthYear);

  return runAi<PlanDraft>(db, {
    feature: "draft_plan",
    actorId: input.actorId,
    childId: input.child.id,
    text: input.sessionNote,
    names: { child: input.child.displayName, people: input.peopleNames },

    prompt: (note) => ({
      system: preamble(locale),
      maxTokens: 900,
      user: `A specialist has just finished a session and written a note. Draft a home plan for the family to try this week. The specialist will review and edit your draft before the family sees anything.

<child approximate_age="${age}" />
<goals>${JSON.stringify(input.goals)}</goals>
<candidate_activities>${JSON.stringify(
        candidates.map((c) => ({ slug: c.slug, domain: c.domain, title: c.title[locale], why: c.why[locale], minutes: c.minutes })),
      )}</candidate_activities>
<session_note>${note}</session_note>

Rules:
- Choose 3 activities (4 only if the note clearly calls for it). Use ONLY slugs from candidate_activities.
- Link each activity to the goal it serves by goal id, or null.
- "adaptation": one or two sentences tailoring the activity to what the note says [CHILD] enjoys or finds hard. No new techniques; no clinical terms.
- "timesPerWeek": realistic for a busy family, usually 3.
- "noteToFamily": one or two warm sentences in the specialist's voice about what went well in the session.

Schema: {"items":[{"activitySlug":string,"goalId":string|null,"adaptation":string,"timesPerWeek":number}],"noteToFamily":string}`,
    }),

    parse: (json) => {
      const parsed = schema.safeParse(json);
      if (!parsed.success) return null;
      const slugs = parsed.data.items.map((i) => i.activitySlug);
      if (slugs.some((s) => !candidateSlugs.has(s))) return null; // invented activity
      if (new Set(slugs).size !== slugs.length) return null;
      return {
        items: parsed.data.items.map((i) => ({
          activitySlug: i.activitySlug,
          goalId: i.goalId && goalIds.has(i.goalId) ? i.goalId : null,
          adaptation: i.adaptation?.trim() || null,
          timesPerWeek: i.timesPerWeek,
        })),
        noteToFamily: parsed.data.noteToFamily?.trim() || null,
      };
    },

    render: (draft) => ({
      text: [draft.noteToFamily ?? "", ...draft.items.map((i) => i.adaptation ?? "")].join("\n"),
    }),

    template: () => ({
      items: candidates.slice(0, 3).map((c) => ({
        activitySlug: c.slug,
        goalId: input.goals.find((g) => g.domain === c.domain)?.id ?? null,
        adaptation: null,
        timesPerWeek: 3,
      })),
      noteToFamily: null,
    }),

    restore: (draft, map) => ({
      items: draft.items.map((i) => ({ ...i, adaptation: i.adaptation ? restoreNames(i.adaptation, map) : null })),
      noteToFamily: draft.noteToFamily ? restoreNames(draft.noteToFamily, map) : null,
    }),
  });
}
