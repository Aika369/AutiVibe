# Content review

Everything a family reads about what to do with their child is **content**, and content is a clinical and legal responsibility.

## What counts as content

- `src/content/activities.ts` — home activities (title, why, steps, materials, "if it's hard"), RU/KK/EN.
- `src/content/pathway.ts` — the family guide stages, with sources.
- The consent texts and data promise (`src/lib/i18n.ts`, `src/app/data-promise/page.tsx`).

## Review record

Each activity and stage has:

```ts
review: {
  status: "draft" | "reviewed",
  reviewer: "Full name",
  credential: "e.g. Speech and language therapist, 12 years",
  reviewedAt: "2026-12-01",
  nextReviewDue: "2027-06-01",
}
```

Families see the reviewer's name. With `REQUIRE_REVIEWED_CONTENT=1` (required in production) drafts are hidden from families and cannot be put in a plan.

## Process

1. Author or edit the entry on a branch.
2. **Clinical review** (activities): a named speech therapist, defectologist or behaviour analyst checks safety, plain language and that nothing promises outcomes.
3. **Legal review** (guide stages): a Kazakh lawyer checks every procedural statement and source date.
4. **Language review**: a native Kazakh speaker reviews Kazakh text; Russian reviewed for plain language.
5. **Autistic reviewers** (paid advisors) check framing and language.
6. Reviewer fills the `review` record in the pull request; merge.

## Re-review

- Guide stages: every 6 months, or at once when a law or order changes.
- Activities: every 12 months.
- `/admin/content` lists status for each entry.

## Writing rules

- Short sentences. One action per step.
- Strengths-based. Describe what the child does and what helps.
- Never: cure, fix, overcome, recovery, normal, "non-verbal", "suffers from".
- No trademarked methods or symbol sets.
- Every activity has an easier version.
