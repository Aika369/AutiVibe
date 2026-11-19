/**
 * Free text a family writes to a specialist (activity notes, messages) is
 * read by a human anyway. We still screen it for a possible risk-of-harm
 * disclosure so that the safeguarding lead sees it too and the family is
 * shown where to get help straight away.
 */
import type { Db } from "@/db/client";
import { safetyIncidents } from "@/db/schema";
import { screenInput } from "@/ai/guardrails";
import { redact } from "@/ai/redact";
import { newId } from "./ids";

export async function flagIfRisk(
  db: Db,
  opts: { text: string; source: string; childId: string; childName: string; userId: string },
): Promise<boolean> {
  // Feature is irrelevant for the risk category; "question_prep" is the family-facing one.
  const verdict = screenInput(opts.text, "question_prep");
  if (!verdict.categories.includes("risk_of_harm")) return false;
  await db.insert(safetyIncidents).values({
    id: newId(),
    kind: "risk_of_harm",
    source: opts.source,
    childId: opts.childId,
    reportedBy: opts.userId,
    summary: redact(opts.text, { child: opts.childName }).text.slice(0, 400),
  });
  return true;
}
