# AutiVibe

**One support plan shared by a rehabilitation centre and the family.**
What starts in the session carries on at home, and what happened at home comes back to the specialist before the next visit.

AutiVibe is a care-continuity platform for Kazakhstan, built around the recommendation of the AutiVibe due-diligence review (Option C: a B2B2C system connecting centres, specialists and families). Centres pay per active child; families use it free.

> **Status: pilot-ready prototype.** All demo people and data are fictional. Activity and guide content is marked *draft* until a named clinician and lawyer sign it off — see [Launch checklist](docs/LAUNCH_CHECKLIST.md).

---

## What it does

| Who | What they get |
|---|---|
| **Specialist** (speech therapist, defectologist, behaviour analyst, psychologist) | Writes a short note after the session → gets a **draft home plan** chosen from a clinically reviewed activity library → edits and approves it. Before the next session, a **summary of home practice** with numbers counted from the family's logs. Messages with the family. |
| **Family** (phone-first, Kazakh / Russian / English) | This week's plan in plain language, each activity with steps and an "if it's hard" option. Logs a try in two taps (*went well / mixed / hard*). Messages the specialist. **"Prepare my questions"** turns a worry into questions for the next appointment. Invites a grandparent or nanny. Controls every consent. |
| **Centre director** | Engagement metrics against pilot targets (activation, weekly engagement, 4- and 12-week retention, response time), seats and invoice estimate, team verification status, how often specialists accept / edit / discard AI drafts. **Never** sees an individual child's record. |
| **Platform team** | Verification queue for organisations and specialists (psychologists are checked against the state register), safety incidents, redacted AI log, content review status. **Never** sees a child's record. |
| **Parents together** | A moderated **community**: groups by topic, child's age and city; questions answered by **verified specialists**; stories from **peer parent mentors**; private messages between parents (request first, block and report). Contacts are masked and posts about unproven treatments, "cures" or doses wait for a moderator. |
| **Family, for themselves** | Gentle, family-only **milestones** ("our steps") and a **sticker chart** for the child — never lost, never compared. A private **wellbeing check-in** and an optional **daily word of support**. |
| **Anyone** | A stage-by-stage guide for families (first questions → PMPK conclusion → school → growing up) with dated sources, a grounded "ask the guide" box, the **Pyramid of learning** (how senses and movement connect to everyday skills; every activity is placed on a level), and a directory of verified organisations that says exactly what was checked. |

## AI-native — inside hard limits

AI is built into the workflow where it saves a person time, and nowhere it could hurt someone:

| Feature | What the model may do | What it can never do |
|---|---|---|
| **Draft home plan** | Choose 3–4 activities **from the reviewed library** and adapt their wording to this child | Invent an activity (rejected in code), send anything to a family (a specialist approves every plan) |
| **Pre-session summary** | Turn facts into readable sentences | Count, judge progress or interpret behaviour (all numbers are computed in code) |
| **Prepare my questions** | Write 3–5 *questions* for a professional | Answer them (output that isn't a question is rejected), diagnose, mention doses |
| **Ask the guide** | Answer only from the guide's text, citing the stage used | Answer about diagnosis or treatment (redirected), answer without a source |

Every call goes through one pipeline — **screen input → escalate or redirect → consent gate → redact names / phones / IIN → model → validate → screen output → audit** ([src/ai/run.ts](src/ai/run.ts)). A risk-of-harm disclosure in any language never reaches a model: it opens a crisis panel with Kazakh helplines and creates a safety incident for a human. The AI is never called a therapist.

With no model configured (the default), every feature runs on deterministic templates, so a pilot can start with AI switched off. Read [docs/AI_SAFETY.md](docs/AI_SAFETY.md).

## Built for Kazakhstan's rules

- **Data localisation** — production refuses to start unless `DATA_RESIDENCY=kz` and a PostgreSQL `DATABASE_URL` is set (Law 94-V, Art. 12).
- **Granular, unbundled consent** by a legal representative, versioned and revocable, with separate consents for AI and for cross-border AI processing (2026 amendments).
- **Law on Psychological Activity** (in force 2 Sep 2026) — a psychologist cannot take on children until their state-register entry is verified.
- **Data minimisation** — a child is a first name, birth year and language. No IIN, no full birth date, no address, no diagnosis.
- **No third-party trackers** — the Content-Security-Policy blocks every outside connection from the browser.
- **No PECS, no "cure" language, no data sales.**

Full mapping and questions for counsel: [docs/COMPLIANCE.md](docs/COMPLIANCE.md).

---

## Quick start

Requires **Node.js 22+**. No database to install — development uses an embedded PostgreSQL (PGlite).

```bash
npm install
npm run dev
```

Open http://localhost:3000, click **Sign in**, and use a **demo persona**:

| Persona | Shows |
|---|---|
| Centre speech therapist (Мадина) | Caseload → open **Арман** → write a session note → draft plan → approve; **answer parents' questions** in the community |
| Arman's mother (Сауле) | Phone view of the week's plan, logging, milestones and stickers, questions, consents, **community and private messages**, wellbeing |
| Arman's father (Бауыржан) | The same, in Kazakh |
| Centre director (Гульнара) | Metrics dashboard |
| Platform team (Дана) | Verification, safety, **community moderation**, AI log, content |
| Psychologist (Жанар) | Blocked until register entry verified |

Real sign-in uses a six-digit code; in development the code is printed in the terminal.

Reset the demo data: `npm run db:reset` and restart.

### Scripts

| Command | |
|---|---|
| `npm run dev` | Development server with demo data |
| `npm test` | Unit tests + AI red-team evals |
| `npm run evals` | Only the guardrail red-team suite |
| `npm run typecheck` | TypeScript |
| `npm run build` | Production build |
| `npm run check` | All of the above — what CI runs |
| `npm run db:generate` | New migration after editing `src/db/schema.ts` |

### Turning on a language model

```bash
# A model hosted in Kazakhstan (keeps data in-country)
AI_PROVIDER=openai-compatible AI_BASE_URL=https://llm.your-kz-host/v1 AI_MODEL=your-model AI_RESIDENCY=kz

# Anthropic (inference abroad → needs each family's cross-border consent)
AI_PROVIDER=anthropic AI_API_KEY=… AI_MODEL=<current model id> AI_RESIDENCY=abroad
```

See [.env.example](.env.example) for every setting.

## Deploying

```bash
docker compose up --build        # app + PostgreSQL, production mode
```

A real deployment must run on infrastructure in Kazakhstan. For a public demo with fictional data, set `AUTIVIBE_DEMO_DEPLOYMENT=1`. Before real families use it, complete [docs/LAUNCH_CHECKLIST.md](docs/LAUNCH_CHECKLIST.md).

## Project structure

```
src/
  app/            Pages (Next.js App Router): public, family/, workspace/, centre/, admin/, community/, wellbeing/
  actions/        Server actions — every one re-checks authorisation
  ai/             Pipeline, guardrails, redaction, providers, features/
  content/        Activity library, pyramid, community groups, daily words, family guide (RU/KK/EN)
  db/             Schema, client (PostgreSQL or embedded), demo seed
  lib/            Access control, consent, sessions, metrics, i18n, config
evals/            Red-team cases for the guardrails
tests/            Unit and integration tests
docs/             Architecture, AI safety, compliance, content review, validation, launch
drizzle/          SQL migrations
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [AI safety policy](docs/AI_SAFETY.md)
- [Community, gamification, wellbeing and the pyramid](docs/COMMUNITY.md)
- [Compliance (Kazakhstan)](docs/COMPLIANCE.md)
- [Content review](docs/CONTENT_REVIEW.md)
- [90-day validation & metrics](docs/VALIDATION.md)
- [Roadmap](docs/ROADMAP.md)
- [Launch checklist](docs/LAUNCH_CHECKLIST.md)
- [Guide for AI coding assistants](CLAUDE.md)

## Language

AutiVibe uses neurodiversity-affirming language. It never describes autism as something to cure, fix or overcome; it says *non-speaking / minimally speaking*, not *non-verbal*; and families are *further along*, never *successful*. Kazakh text was drafted by a non-native author and must be reviewed by a native speaker before launch.

---

© AutiVibe. All rights reserved.
