/**
 * Runtime configuration, read once. Production start-up is refused when a
 * setting would put the deployment outside the compliance envelope
 * described in docs/COMPLIANCE.md.
 */
export type AiProviderName = "mock" | "anthropic" | "openai-compatible";

const env = (k: string) => {
  const v = process.env[k];
  return v === undefined || v === "" ? undefined : v;
};

export const config = {
  isProduction: process.env.NODE_ENV === "production",
  /**
   * A public demo deployment (fictional data only). Relaxes the production
   * checks that only matter for real families, and forces DEMO_MODE on so the
   * "all data is fictional" banner is always shown.
   */
  isDemoDeployment: env("AUTIVIBE_DEMO_DEPLOYMENT") === "1",
  databaseUrl: env("DATABASE_URL"),
  // On by default in development so `npm run dev` shows a working demo; set DEMO_MODE=0 to start empty.
  demoMode:
    env("DEMO_MODE") === "1" ||
    env("AUTIVIBE_DEMO_DEPLOYMENT") === "1" ||
    (process.env.NODE_ENV !== "production" && env("DEMO_MODE") !== "0"),
  dataResidency: (env("DATA_RESIDENCY") ?? "kz") as "kz" | "abroad",
  requireReviewedContent: env("REQUIRE_REVIEWED_CONTENT") === "1",
  codeDelivery: (env("CODE_DELIVERY") ?? "console") as "console",
  ai: {
    provider: (env("AI_PROVIDER") ?? "mock") as AiProviderName,
    residency: (env("AI_RESIDENCY") ?? "kz") as "kz" | "abroad",
    model: env("AI_MODEL"),
    apiKey: env("AI_API_KEY"),
    baseUrl: env("AI_BASE_URL"),
  },
  /**
   * Shown when a message suggests someone may be at risk. Verify every
   * number with the safeguarding lead before launch and on a schedule.
   * Source for 111: Kazakhstan's unified contact centre for family, women
   * and child-protection matters (24/7).
   */
  helplines: [
    { number: "111", key: "helpline_111" },
    { number: "112", key: "helpline_112" },
    { number: "103", key: "helpline_103" },
  ] as const,
} as const;

/** Problems that must stop a production deployment from starting. */
export function productionBlockers(c = config): string[] {
  const problems: string[] = [];
  if (!c.isProduction) return problems;
  // `next build` runs with NODE_ENV=production but is not a deployment.
  if (process.env.NEXT_PHASE === "phase-production-build") return problems;
  if (c.isDemoDeployment) {
    if (c.ai.provider === "anthropic" && c.ai.residency !== "abroad") problems.push("AI_RESIDENCY must be 'abroad' for the anthropic provider.");
    return problems;
  }
  if (!c.databaseUrl) problems.push("DATABASE_URL is required in production (embedded database is for development only).");
  if (c.demoMode) problems.push("DEMO_MODE must be off in production.");
  if (c.dataResidency !== "kz") problems.push("DATA_RESIDENCY must be 'kz': personal data must be stored in Kazakhstan (Law 94-V, Art. 12).");
  if (!c.requireReviewedContent) problems.push("REQUIRE_REVIEWED_CONTENT must be 1: unreviewed content may not reach families.");
  if (c.ai.provider !== "mock" && !c.ai.model) problems.push("AI_MODEL is required when an AI provider is configured.");
  if (c.ai.provider === "openai-compatible" && !c.ai.baseUrl) problems.push("AI_BASE_URL is required for the openai-compatible provider.");
  if (c.ai.provider === "anthropic" && c.ai.residency !== "abroad") problems.push("AI_RESIDENCY must be 'abroad' for the anthropic provider: inference does not happen in Kazakhstan.");
  return problems;
}
