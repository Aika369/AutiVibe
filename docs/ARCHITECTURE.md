# Architecture

## Shape

One Next.js 16 application (App Router, React Server Components, server actions) over PostgreSQL. No separate API service, no client-side data fetching to third parties, no analytics SDKs. Everything a browser receives comes from the same origin.

```
Browser ──► Next.js (Kazakhstan host)
              ├─ Server components: read through lib/access (authorisation per request)
              ├─ Server actions:   re-check authorisation, write, audit
              ├─ AI pipeline:      src/ai/run.ts  ──► model (optional; KZ or abroad)
              └─ PostgreSQL (Kazakhstan)   ← development: embedded PGlite in ./.data
```

## Why these choices

| Choice | Reason |
|---|---|
| Web-first, mobile-first layout | The due-diligence review: test before building native apps. Families open a link from their specialist; no app-store install, no store review cycle. A PWA or native shell can come later. |
| Server-rendered forms | Work on slow connections and old phones; the family logging flow works even before JavaScript loads. |
| PostgreSQL + Drizzle | Standard, hostable in any Kazakh data centre; typed schema; plain SQL migrations in `drizzle/`. |
| Embedded PGlite in development | `npm install && npm run dev` with zero setup. Same SQL dialect and migrations as production. |
| Own session cookies, phone/e-mail codes | No foreign identity provider receiving Kazakh personal data. |
| Deterministic guardrails | Safety must not depend on the model behaving. Regex + structure checks are inspectable, testable and multilingual. |
| AI provider interface | Swap between templates, an in-country open model and a foreign API without touching features. |

## Data model (src/db/schema.ts)

- **users**, **organizations**, **memberships** (director / specialist), **specialist_profiles** (profession, register number, verification).
- **children** — display name, birth year, home language, status (`awaiting_consent → active → paused/closed`).
- **child_specialists**, **child_caregivers** (with `is_legal_representative`), **invitations**.
- **consents** — one row per purpose per grant; revocation closes the row; wording version recorded.
- **goals**, **session_notes**, **plans** (`draft → sent → archived`, with `origin` and `ai_run_id`), **plan_items**, **activity_logs**, **messages**, **summaries**.
- **ai_runs** — redacted input, output, guardrail action and categories, provider, residency, latency, and the specialist's decision on drafts (*accepted / edited / discarded*).
- **safety_incidents**, **audit_log**, **login_codes**, **sessions**.

## Authorisation (src/lib/access.ts)

| Role | Can read |
|---|---|
| Caregiver | Children they are linked to |
| Specialist | Children assigned to them, only once `service` consent exists |
| Director | Aggregate metrics for their centre; team list |
| Platform admin | Verification, incidents, redacted AI log, content status — no child records |

Every page calls a `require*` helper; every server action calls it again, because server actions are reachable by direct POST.

## AI pipeline (src/ai)

```
runAi(task)
  1. screenInput      risk_of_harm → escalate (incident + crisis panel, no model)
                      diagnosis / treatment / injection in navigator → redirect
  2. provider = none  → template
  3. consent gate     ai_assist, and ai_cross_border if residency = abroad
  4. redact           child's name (with RU/KK case endings), people, phones, e-mail, IIN, links
  5. model            system prompt from ai/policy.ts (versioned)
  6. parse            zod schema + feature rules (library-only slugs, cited stages…)
  7. screenOutput     diagnostic claim, medical instruction, cure promise, clinician impersonation, non-question
  8. audit            ai_runs row; blocked output also opens a safety incident
```

## Content (src/content)

Activities and guide stages live in code, in three languages, each with a `review` record. Changes go through pull requests so every edit to what families read is reviewed and versioned. `REQUIRE_REVIEWED_CONTENT=1` (enforced in production) hides anything not signed off.

## Internationalisation

`src/lib/i18n.ts` holds every interface string in Russian, Kazakh and English with type-checked keys. Dates and numbers use `Intl` with the `Asia/Almaty` time zone.

## Security headers

`next.config.ts` sets a Content-Security-Policy with `connect-src 'self'`, `frame-ancestors 'none'`, no-referrer leakage and a restrictive Permissions-Policy. Fonts are self-hosted.

## What is deliberately not here yet

Native apps, video consultations, open community forum, booking and payments, AAC, career guidance. See [ROADMAP.md](ROADMAP.md) for when and why.
