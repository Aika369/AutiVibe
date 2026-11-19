export interface CompletionRequest {
  system: string;
  user: string;
  maxTokens?: number;
}

export interface AiProvider {
  /** Identifier written to the audit log. */
  readonly name: string;
  readonly model: string | undefined;
  /** Where inference physically happens. "none" = no model is called. */
  readonly residency: "kz" | "abroad" | "none";
  /** Returns the model's text, or null when no model is configured. */
  complete(req: CompletionRequest): Promise<string | null>;
}
