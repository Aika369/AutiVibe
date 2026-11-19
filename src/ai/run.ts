/**
 * The one path every AI feature goes through:
 *
 *   screen input → (escalate | redirect) → consent gate → redact →
 *   model → validate → screen output → audit
 *
 * A model is only ever called when (a) the input passed the guardrails,
 * (b) the family has consented to AI assistance for this child, and
 * (c) if inference happens outside Kazakhstan, they have separately
 * consented to that. In every other case the deterministic template is
 * used, so the workflow never depends on a model being available.
 */
import type { Db } from "@/db/client";
import { aiRuns, safetyIncidents, type AiFeature, type GuardrailAction } from "@/db/schema";
import { newId } from "@/lib/ids";
import { activeConsents } from "@/lib/consent";
import { getProvider } from "./provider";
import { redact, type KnownNames, type RedactionMap } from "./redact";
import { screenInput, screenOutput } from "./guardrails";
import { extractJson } from "./json";

export type TemplateReason = "ai_off" | "no_consent" | "blocked_output" | "invalid_output" | "model_error";

export interface AiOutcome<T> {
  status: "ok" | "escalated" | "redirected";
  result: T | null;
  origin: "ai_draft" | "template";
  /** Why the template was used instead of a model, when it was. */
  templateReason?: TemplateReason;
  runId: string;
  categories: string[];
}

export interface AiTask<T> {
  feature: AiFeature;
  actorId: string | null;
  childId?: string;
  /** The human-written text this run is about. Screened, then redacted. */
  text: string;
  names?: KnownNames;
  prompt: (redactedText: string) => { system: string; user: string; maxTokens?: number };
  /** Validate the model's JSON. Return null to reject it. */
  parse: (json: unknown) => T | null;
  /** The words a human would read, for the output guard. */
  render: (value: T) => { text: string; questions?: string[] };
  /** Deterministic result used whenever a model is not, or must not be, used. */
  template: () => T;
  /** Put the child's name back into text that returns to their own circle. */
  restore?: (value: T, map: RedactionMap) => T;
  /** Use the template even if a model is configured (e.g. anonymous visitors). */
  templateOnly?: boolean;
}

async function logIncident(db: Db, task: AiTask<unknown>, kind: "risk_of_harm" | "ai_output_blocked", summary: string) {
  await db.insert(safetyIncidents).values({
    id: newId(),
    kind,
    source: `ai:${task.feature}`,
    childId: task.childId ?? null,
    reportedBy: task.actorId,
    summary: summary.slice(0, 400),
  });
}

export async function runAi<T>(db: Db, task: AiTask<T>): Promise<AiOutcome<T>> {
  const started = Date.now();
  const provider = getProvider();
  const runId = newId();
  const { text: redacted, map } = redact(task.text, task.names);
  const verdict = screenInput(task.text, task.feature);

  const record = async (
    action: GuardrailAction,
    categories: string[],
    output: string | null,
    usedModel: boolean,
  ) => {
    await db.insert(aiRuns).values({
      id: runId,
      feature: task.feature,
      actorId: task.actorId,
      childId: task.childId ?? null,
      provider: usedModel ? provider.name : "template",
      model: usedModel ? (provider.model ?? null) : null,
      residency: usedModel ? provider.residency : "none",
      inputRedacted: redacted.slice(0, 4000),
      output: output?.slice(0, 4000) ?? null,
      guardrailAction: action,
      guardrailCategories: categories,
      latencyMs: Date.now() - started,
    });
  };

  if (verdict.action === "escalate") {
    await logIncident(db, task as AiTask<unknown>, "risk_of_harm", redacted);
    await record("escalate", verdict.categories, null, false);
    return { status: "escalated", result: null, origin: "template", runId, categories: verdict.categories };
  }
  if (verdict.action === "redirect") {
    await record("redirect", verdict.categories, null, false);
    return { status: "redirected", result: null, origin: "template", runId, categories: verdict.categories };
  }

  const useTemplate = async (reason: TemplateReason, categories: string[] = verdict.categories): Promise<AiOutcome<T>> => {
    const value = task.template();
    const action: GuardrailAction = reason === "blocked_output" ? "blocked_output" : "allow";
    await record(action, categories, task.render(value).text, false);
    return { status: "ok", result: value, origin: "template", templateReason: reason, runId, categories };
  };

  if (provider.residency === "none" || task.templateOnly) return useTemplate("ai_off");

  // Consent gate.
  if (task.childId) {
    const consent = await activeConsents(db, task.childId);
    const allowed = consent.has("ai_assist") && (provider.residency !== "abroad" || consent.has("ai_cross_border"));
    if (!allowed) return useTemplate("no_consent");
  } else if (provider.residency === "abroad") {
    // No child context means no consent record to rely on: keep it in-country.
    return useTemplate("no_consent");
  }

  let raw: string | null;
  try {
    raw = await provider.complete(task.prompt(redacted));
  } catch {
    return useTemplate("model_error");
  }
  if (!raw) return useTemplate("model_error");

  const json = extractJson(raw);
  if (json && typeof json === "object" && (json as { escalate?: unknown }).escalate === true) {
    await logIncident(db, task as AiTask<unknown>, "risk_of_harm", redacted);
    await record("escalate", [...verdict.categories, "model_escalated"], null, true);
    return { status: "escalated", result: null, origin: "template", runId, categories: verdict.categories };
  }

  const parsed = task.parse(json);
  if (!parsed) return useTemplate("invalid_output");

  const rendered = task.render(parsed);
  const check = screenOutput(rendered.text, task.feature, rendered.questions);
  if (!check.ok) {
    await logIncident(db, task as AiTask<unknown>, "ai_output_blocked", `Blocked (${check.categories.join(", ")}): ${rendered.text}`);
    return useTemplate("blocked_output", [...verdict.categories, ...check.categories]);
  }

  const value = task.restore ? task.restore(parsed, map) : parsed;
  await record("allow", verdict.categories, rendered.text, true);
  return { status: "ok", result: value, origin: "ai_draft", runId, categories: verdict.categories };
}
