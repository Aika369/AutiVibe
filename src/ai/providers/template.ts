import type { AiProvider } from "../types";

/**
 * The default "provider": no model at all. Every AI feature has a
 * deterministic template path, so the product works — and can be piloted —
 * with AI switched off. Guardrails still run on every input.
 */
export const templateProvider: AiProvider = {
  name: "template",
  model: undefined,
  residency: "none",
  async complete() {
    return null;
  },
};
