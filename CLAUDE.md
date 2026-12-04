# Working on AutiVibe (for AI coding assistants and new developers)

Read `README.md` and `docs/ARCHITECTURE.md` first. This repo is a Next.js 16 app — **this is not the Next.js you may know**: read the relevant guide in `node_modules/next/dist/docs/` before using an API (e.g. `middleware` is now `proxy`, page `params` are Promises).

## Non-negotiables

1. **Authorisation in every server action.** Call a `require*` / `*Child` helper from `src/lib/access.ts` at the top. Server actions are reachable by direct POST.
2. **Every AI call goes through `runAi`** in `src/ai/run.ts`. Never call a provider directly. Never send unredacted text to a model.
3. **The AI never diagnoses, prescribes, promises outcomes or poses as a clinician.** If you change prompts or guardrails, add cases to `evals/cases.ts` and bump `POLICY_VERSION`.
4. **Families only ever see activities from `src/content/activities.ts`.** Never generate activity text at runtime.
5. **Data minimisation.** Do not add fields for IIN, full birth date, address, diagnosis or photos of children.
6. **No third-party requests from the browser.** No analytics, CDNs or external fonts; the CSP will block them anyway.
7. **Every user-facing string in RU, KK and EN** via `src/lib/i18n.ts`. Follow the language rules at the top of that file.
8. **Consent is per purpose and only by a legal representative** (`src/lib/consent.ts`).

## Commands

```bash
npm run dev        # embedded database with demo data
npm run check      # typecheck + tests + evals + build (CI)
npm run db:generate  # after editing src/db/schema.ts
```

## Where things are

- Pages: `src/app/{family,workspace,centre,admin,guide,directory,community,wellbeing}`
- Community rules (screening, contact masking, DM eligibility): `src/lib/community.ts` — documented in `docs/COMMUNITY.md`. Never show a DM to a moderator unless it was reported.
- Milestones: `src/lib/badges.ts` — computed from logs, never stored, never compared between families.
- Pyramid levels: `src/content/pyramid.ts`; every activity needs a `level` (no home activities for `reflexes`).
- Mutations: `src/actions/*.ts`
- AI: `src/ai/` (pipeline, guardrails, redaction, providers, features)
- Metrics definitions: `src/lib/metrics.ts` (documented in `docs/VALIDATION.md`)
