import { config } from "@/lib/config";
import type { AiProvider } from "./types";
import { templateProvider } from "./providers/template";
import { anthropicProvider } from "./providers/anthropic";
import { openAiCompatibleProvider } from "./providers/openai-compatible";

let cached: AiProvider | undefined;

export function getProvider(): AiProvider {
  if (cached) return cached;
  const { provider, model, apiKey, baseUrl, residency } = config.ai;
  if (provider === "anthropic" && apiKey && model) {
    cached = anthropicProvider({ apiKey, model });
  } else if (provider === "openai-compatible" && baseUrl && model) {
    cached = openAiCompatibleProvider({ baseUrl, model, apiKey, residency });
  } else {
    cached = templateProvider;
  }
  return cached;
}

/** Tests swap the provider in and out. */
export function setProviderForTests(p: AiProvider | undefined) {
  cached = p;
}
