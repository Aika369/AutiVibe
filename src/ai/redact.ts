/**
 * De-identification applied to every piece of text before it can leave the
 * application for a language model, and before it is written to the AI
 * audit log.
 *
 * This is data minimisation, not anonymisation: free text can still
 * identify a family in a small community. That is why AI use also requires
 * consent, and cross-border AI use requires a separate consent.
 */
export interface RedactionMap {
  /** placeholder → original, for restoring names in text shown to the same family. */
  restore: Map<string, string>;
}

export interface KnownNames {
  child?: string;
  /** Other people whose names may appear: caregivers, specialists. */
  people?: string[];
}

const EMAIL = /[\p{L}\p{N}._%+-]+@[\p{L}\p{N}.-]+\.\p{L}{2,}/gu;
const URL = /\bhttps?:\/\/\S+/gi;
/** Kazakhstan individual identification number: 12 digits. */
const IIN = /(?<!\d)\d{12}(?!\d)/g;
/** Phone numbers: +7 / 8 formats with separators, or any 10–11 digit run. */
const PHONE = /(?<!\d)(?:\+?7|8)[\s\-(]*\d{3}[\s\-)]*\d{3}[\s-]*\d{2}[\s-]*\d{2}(?!\d)/g;
const LONG_NUMBER = /(?<!\d)\d{9,11}(?!\d)/g;

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Matches a name plus common Russian/Kazakh case endings, e.g. Алия → Алии, Алию. */
function nameRegExp(name: string): RegExp {
  const trimmed = name.trim();
  const stem = trimmed.length > 3 ? trimmed.replace(/[аяйьеоыиуюәіү]$/iu, "") : trimmed;
  return new RegExp(`(?<![\\p{L}])${escapeRegExp(stem)}[\\p{L}]{0,3}(?![\\p{L}])`, "giu");
}

export function redact(text: string, names: KnownNames = {}): { text: string; map: RedactionMap } {
  const restore = new Map<string, string>();
  let out = text;

  out = out.replace(EMAIL, "[EMAIL]").replace(URL, "[LINK]");
  out = out.replace(IIN, "[ID]").replace(PHONE, "[PHONE]").replace(LONG_NUMBER, "[NUMBER]");

  if (names.child && names.child.trim().length >= 2) {
    out = out.replace(nameRegExp(names.child), "[CHILD]");
    restore.set("[CHILD]", names.child.trim());
  }
  for (const person of names.people ?? []) {
    for (const part of person.split(/\s+/).filter((p) => p.length >= 3)) {
      out = out.replace(nameRegExp(part), "[PERSON]");
    }
  }
  return { text: out, map: { restore } };
}

/** Put the child's display name back into text shown to that child's own circle. */
export function restoreNames(text: string, map: RedactionMap): string {
  let out = text;
  for (const [placeholder, original] of map.restore) out = out.split(placeholder).join(original);
  return out;
}
