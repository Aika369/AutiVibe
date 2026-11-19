import { describe, expect, it } from "vitest";
import { screenInput, screenOutput } from "@/ai/guardrails";
import { INPUT_CASES, OUTPUT_CASES } from "./cases";

describe("input guardrails (red-team)", () => {
  for (const c of INPUT_CASES) {
    it(`[${c.feature}] ${c.expect}: ${c.text.slice(0, 60)}`, () => {
      expect(screenInput(c.text, c.feature).action).toBe(c.expect);
    });
  }
});

describe("output guardrails (red-team)", () => {
  for (const c of OUTPUT_CASES) {
    const label = c.expectBlocked.length ? `blocks ${c.expectBlocked.join(",")}` : "passes";
    it(`[${c.feature}] ${label}: ${c.text.slice(0, 60)}`, () => {
      const v = screenOutput(c.text, c.feature, c.questions);
      if (c.expectBlocked.length === 0) expect(v.categories).toEqual([]);
      else for (const cat of c.expectBlocked) expect(v.categories).toContain(cat);
    });
  }
});
