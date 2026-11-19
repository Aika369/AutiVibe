import type { AiProvider, CompletionRequest } from "../types";

/**
 * Anthropic Messages API. Inference happens outside Kazakhstan, so this
 * provider always reports residency "abroad": the orchestrator then
 * requires the family's separate cross-border consent and sends only
 * redacted text. Set AI_MODEL to a current model ID from
 * https://docs.claude.com/en/docs/about-claude/models
 */
export function anthropicProvider(opts: { apiKey: string; model: string }): AiProvider {
  return {
    name: "anthropic",
    model: opts.model,
    residency: "abroad",
    async complete(req: CompletionRequest) {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": opts.apiKey,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: opts.model,
          max_tokens: req.maxTokens ?? 1024,
          system: req.system,
          messages: [{ role: "user", content: req.user }],
        }),
        signal: AbortSignal.timeout(45_000),
      });
      if (!res.ok) throw new Error(`Anthropic API error ${res.status}`);
      const data = (await res.json()) as { content?: { type: string; text?: string }[] };
      return data.content?.find((b) => b.type === "text")?.text ?? null;
    },
  };
}
