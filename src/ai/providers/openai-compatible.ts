import type { AiProvider, CompletionRequest } from "../types";

/**
 * Any endpoint that speaks the OpenAI chat-completions protocol. This is
 * the route to keeping inference inside Kazakhstan: serve an open-weights
 * model on in-country infrastructure (vLLM, Ollama, TGI, …), point
 * AI_BASE_URL at it and set AI_RESIDENCY=kz.
 */
export function openAiCompatibleProvider(opts: {
  baseUrl: string;
  model: string;
  apiKey?: string;
  residency: "kz" | "abroad";
}): AiProvider {
  const url = opts.baseUrl.replace(/\/+$/, "") + "/chat/completions";
  return {
    name: "openai-compatible",
    model: opts.model,
    residency: opts.residency,
    async complete(req: CompletionRequest) {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(opts.apiKey ? { authorization: `Bearer ${opts.apiKey}` } : {}),
        },
        body: JSON.stringify({
          model: opts.model,
          max_tokens: req.maxTokens ?? 1024,
          temperature: 0.2,
          messages: [
            { role: "system", content: req.system },
            { role: "user", content: req.user },
          ],
        }),
        signal: AbortSignal.timeout(45_000),
      });
      if (!res.ok) throw new Error(`AI endpoint error ${res.status}`);
      const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      return data.choices?.[0]?.message?.content ?? null;
    },
  };
}
