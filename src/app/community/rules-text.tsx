import type { Locale } from "@/db/schema";
import { translator, type MessageKey } from "@/lib/i18n";

export const RULE_KEYS = ["c.rule.kind", "c.rule.privacy", "c.rule.no_cure", "c.rule.not_medical", "c.rule.no_selling", "c.rule.specialists", "c.rule.messages", "c.rule.moderation"] as const;

export function RulesList({ locale }: { locale: Locale }) {
  const tr = translator(locale);
  return (
    <ol className="prose" style={{ paddingLeft: 22, margin: 0 }}>
      {RULE_KEYS.map((k) => <li key={k}>{tr(k as MessageKey)}</li>)}
    </ol>
  );
}
