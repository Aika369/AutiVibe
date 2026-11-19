/** Normalise what a person types into the sign-in box. */
export type Identifier = { kind: "email"; value: string } | { kind: "phone"; value: string };

export function parseIdentifier(raw: string): Identifier | null {
  const v = raw.trim().toLowerCase();
  if (!v) return null;
  if (v.includes("@")) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? { kind: "email", value: v } : null;
  }
  let digits = v.replace(/[^\d+]/g, "");
  // Kazakhstan numbers are commonly typed as 8 7xx … or 7 7xx …
  if (/^8\d{10}$/.test(digits)) digits = "+7" + digits.slice(1);
  else if (/^7\d{10}$/.test(digits)) digits = "+" + digits;
  return /^\+\d{10,15}$/.test(digits) ? { kind: "phone", value: digits } : null;
}
