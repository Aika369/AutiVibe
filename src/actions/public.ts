"use server";

import { getDb } from "@/db/client";
import { askNavigator } from "@/ai/features/navigator";
import { getStage } from "@/content/pathway";
import { getLocale, getViewer } from "@/lib/session";
import { redirect } from "next/navigation";
import { safetyIncidents } from "@/db/schema";
import { newId } from "@/lib/ids";

export interface NavigatorState {
  status: "idle" | "ok" | "none" | "redirected" | "escalated";
  answer?: string;
  sources?: { slug: string; title: string }[];
  question?: string;
}

export async function askNavigatorAction(_prev: NavigatorState, formData: FormData): Promise<NavigatorState> {
  const question = String(formData.get("question") ?? "").trim().slice(0, 500);
  if (question.length < 3) return { status: "idle" };
  const [viewer, locale] = await Promise.all([getViewer(), getLocale()]);
  const db = await getDb();
  // Anonymous visitors always get the deterministic, guide-only answer: an
  // open endpoint must not be able to spend model calls.
  const out = await askNavigator(db, { actorId: viewer?.user.id ?? null, locale, question, templateOnly: !viewer });
  if (out.status !== "ok") return { status: out.status, question };
  if (!out.result || !out.result.answer) return { status: "none", question };
  return {
    status: "ok",
    question,
    answer: out.result.answer,
    sources: out.result.stageSlugs.map((slug) => ({ slug, title: getStage(slug)?.title[locale] ?? slug })),
  };
}


export async function reportDirectoryProblem(formData: FormData): Promise<void> {
  const viewer = await getViewer();
  if (!viewer) redirect("/login?next=/directory");
  const orgName = String(formData.get("orgName") ?? "").slice(0, 120);
  const text = String(formData.get("text") ?? "").trim().slice(0, 1000);
  if (text.length < 5) redirect("/directory");
  const db = await getDb();
  await db.insert(safetyIncidents).values({
    id: newId(),
    kind: "credential_complaint",
    source: "directory",
    reportedBy: viewer.user.id,
    summary: `${orgName}: ${text}`,
  });
  redirect("/directory?reported=1");
}
