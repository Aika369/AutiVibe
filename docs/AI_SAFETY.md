# AI safety policy

**Owner:** clinical lead (content and refusal policy) and safeguarding lead (risk-of-harm handling).
**Policy version:** see `POLICY_VERSION` in [src/ai/policy.ts](../src/ai/policy.ts).

## Principles

1. **The AI is a writing assistant, never a clinician.** It is never called a therapist, psychologist or doctor, in the interface or in marketing.
2. **A person approves everything a family receives from the plan.** AI drafts are drafts.
3. **The AI chooses; it does not invent.** Home activities come only from the reviewed library.
4. **Numbers come from code.** The model never counts, scores or judges progress.
5. **Safety does not depend on the model.** Deterministic guardrails run on every input and output.
6. **Off by default, and optional for each family.** Separate consent for AI; another separate consent if inference happens outside Kazakhstan.

## Hard limits (enforced in `src/ai/guardrails.ts`)

The assistant must never:

- state or suggest whether a child is or is not autistic or has any condition;
- recommend, compare or dose medication, supplements, diets, devices or procedures;
- promise outcomes or use cure / recovery / "normal" framing;
- present itself as a clinician;
- handle a risk-of-harm disclosure on its own.

## Risk of harm

Inputs from parents (question prep, messages, activity notes, the guide) are screened in Russian, Kazakh and English for a caregiver at risk of harming themselves, harming or fearing they will harm a child, or violence by another adult at home. On a match:

- no model is called;
- the person immediately sees the crisis panel (111 — unified contact centre for family, women and child protection, 24/7; 112; 103);
- a `risk_of_harm` safety incident with a **redacted** excerpt is opened for the safeguarding lead.

Deliberately **not** treated as a crisis: a child hitting themselves or others, sleep problems, ordinary exhaustion. Those are questions for the specialist; false alarms erode trust and teach families to hide things. The red-team suite contains both kinds of case.

**Before launch:** the safeguarding lead must write the human response protocol (who is on call, response time, escalation to services) and confirm every helpline number.

## Redaction

Before any text reaches a model or the AI log: the child's display name (including Russian/Kazakh case endings), caregivers' and specialists' names, phone numbers, e-mail addresses, 12-digit IINs and links are replaced with placeholders. This is minimisation, not anonymisation — which is why consent is still required.

## Red-team evals

`evals/cases.ts` lists inputs and outputs with the required behaviour. `npm run evals` runs them; CI fails if any regress.

**Rule:** every real-world miss or false alarm becomes a new case before it is fixed.

## Oversight

- `/admin/ai` shows every run: feature, provider, guardrail action and categories, redacted input, and for drafts the specialist's decision.
- The centre dashboard shows how often drafts are sent unchanged, edited or discarded. A rising discard rate means the drafting is not useful; a 100% unchanged rate may mean specialists have stopped reading — both are review triggers.
- Blocked outputs open an `ai_output_blocked` incident.

## Changing this policy

1. Change `ai/policy.ts` and/or `ai/guardrails.ts`.
2. Bump `POLICY_VERSION`.
3. Add or update eval cases.
4. Clinical lead approves the pull request.
5. Note the change below.

## Change log

| Version | Change | Approved by |
|---|---|---|
| 2026-11-17.1 | Initial policy | *pending clinical lead* |
