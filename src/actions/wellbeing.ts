"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb } from "@/db/client";
import { safetyIncidents, users, wellbeingCheckins } from "@/db/schema";
import { requireViewer } from "@/lib/access";
import { newId } from "@/lib/ids";
import { screenInput } from "@/ai/guardrails";
import { redact } from "@/ai/redact";

/**
 * Weekly "how are you?" for the parent. Private: specialists, the centre and
 * other parents never see it. The one exception is stated on the form: if
 * the note suggests someone may be at risk, the support team sees a short
 * redacted excerpt so a person can reach out.
 */
export async function checkIn(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const score = Number(formData.get("score"));
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000) || null;
  if (!Number.isInteger(score) || score < 1 || score > 5) redirect("/wellbeing?error=1");
  const db = await getDb();
  await db.insert(wellbeingCheckins).values({ id: newId(), userId: viewer.user.id, score, note });
  let help = false;
  if (note && screenInput(note, "question_prep").action === "escalate") {
    help = true;
    await db.insert(safetyIncidents).values({
      id: newId(),
      kind: "risk_of_harm",
      source: "wellbeing_checkin",
      reportedBy: viewer.user.id,
      summary: redact(note, { people: [viewer.user.name] }).text.slice(0, 400),
    });
  }
  // help = crisis panel (an incident was opened); low = gentle support suggestions.
  redirect(`/wellbeing?saved=1${help ? "&help=1" : score <= 2 ? "&low=1" : ""}`);
}

export async function setDailyWord(formData: FormData): Promise<void> {
  const viewer = await requireViewer();
  const db = await getDb();
  await db.update(users).set({ showDailyWord: formData.get("on") === "1" }).where(eq(users.id, viewer.user.id));
  const back = String(formData.get("back") ?? "/settings");
  redirect(back.startsWith("/") && !back.startsWith("//") ? back : "/settings");
}
