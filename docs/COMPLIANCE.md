# Compliance — Kazakhstan

> This maps legal requirements identified in the AutiVibe due-diligence review (research cut-off 3 Sep 2026) to the code. It is **not legal advice**. Every item must be confirmed by Kazakhstan-qualified counsel before real families use the platform.

## Personal data — Law No. 94-V of 21 May 2013 and 2026 amendments

| Requirement | How the platform meets it | Where |
|---|---|---|
| Databases with personal data of Kazakh citizens must be located in Kazakhstan (Art. 12) | Production refuses to start without `DATABASE_URL` and `DATA_RESIDENCY=kz`. Deploy on Kazakh infrastructure. | `src/lib/config.ts` |
| Cross-border transfer only with adequate protection or explicit consent | Separate `ai_cross_border` consent; a provider abroad is never called without it; anonymous visitors never trigger a foreign call; browser blocked from third parties by CSP | `src/ai/run.ts`, `next.config.ts` |
| Consent specific, informed, freely given; no bundling or pre-ticked boxes | Four independent consents, each granted by a separate action, wording versioned | `src/lib/consent.ts`, consent page |
| Controller tiering; children's data is restricted-access and raises the tier | Assume the higher tier from day one: DPO, breach register, processor agreements | Launch checklist |
| Breach register | `safety_incidents` with kind `data_incident`; formal register procedure to be written | `src/db/schema.ts` |
| Written processor agreements | Required for hosting, SMS/e-mail and any AI provider | Launch checklist |
| Minimisation | Child stored as first name / nickname, birth year, language. No IIN, birth date, address or diagnosis | `src/db/schema.ts` |

## Minors and legal representatives

- Only a caregiver joining with a legal-representative invitation, in the capacity of mother, father or guardian, becomes a legal representative.
- Only legal representatives can grant or withdraw consent or invite other caregivers.
- Legal representatives cannot remove each other in-app (contested custody needs a human).

## Law on Psychological Activity (signed 2 Jul 2026, in force 2 Sep 2026)

| Requirement | Platform behaviour |
|---|---|
| State register; protected title | Psychologists record a register number; status `pending` until the platform team checks it; a pending psychologist cannot add children |
| Written informed consent of a legal representative before work with a minor | `service` consent required before any specialist sees anything |
| Psychologists may not diagnose or prescribe | The platform never diagnoses or prescribes, and its AI is blocked from doing so |
| Mandatory certification from 2028 | Re-verification dates stored; extend checks when certification starts |

## Remote medical services — Orders ҚР ДСМ-12 (1 Feb 2021) and ҚР ДСМ-39 (12 May 2021)

AutiVibe is designed to stay **outside** this perimeter: no diagnosis, no treatment, no video consultations, and the shared record is an educational support record. Counsel must confirm this (question 1–2 below). If video consultations are added (Phase 2), route them through a licensed medical organisation that carries those obligations.

## State educational order — Order No. 532 (29 Dec 2022)

The per-child, three-tier funding of psychological-pedagogical support is the long-term public payer for AutiVibe seats. Nothing in the code depends on it yet.

## IP and content

- **No PECS.** "PECS" and "Picture Exchange Communication System" are registered trademarks of Pyramid Educational Consultants; the platform uses neither the name nor its materials.
- Activities are original text. Visual supports are made by families from their own photos or drawings.
- Guide content links to sources; it does not reproduce them.

## App-store policies (if wrapped as an app later)

No third-party advertising or analytics (Apple Kids Category); Google Play Families Policy; honest privacy labels.

## Community, private messages and wellbeing

- **Public text is screened before it appears**: contacts masked; posts about unproven treatments, "cures", doses or risk of harm are held for a human moderator. Moderation decisions are audited.
- **Private messages** are only between parents, start as a request, and can be declined, blocked or reported. Moderators see a conversation only after a participant reports it. Counsel to confirm notice wording and retention period for messages.
- **Wellbeing check-ins** are visible only to the parent. A risk-of-harm note opens a safety incident with a redacted excerpt — this must be stated in the privacy notice.
- **Specialist answers** in the community are general information, not a consultation; a psychologist answers only after register verification. Counsel to confirm this fits the Law on Psychological Activity.
- No child photos, IIN or diagnoses in community profiles; anonymous posting hides the author from parents but not from moderators.

## Research

No data sales, ever. Research contact is a separate consent; each study needs ethics approval and its own decision to take part.

## Questions for Kazakhstan legal counsel

1. Is the shared goal-and-progress record a medical record, an educational record, or neither — and does it change if the specialist is a psychologist?
2. Where is the boundary of "remote medical services"? Does asynchronous written guidance from a defectologist fall inside it?
3. What obligations attach to a platform that lists or brokers registered psychologists, as distinct from the psychologists?
4. Is the state register of psychologists queryable by a third party, and on what terms?
5. Can a technology company be a listed provider, or subcontractor, under the state educational order?
6. Minimum lawful architecture for localisation: does a foreign backup or read replica comply?
7. Do push notifications through a foreign provider, error reporting and LLM API calls each count as cross-border transfer needing separate consent?
8. Lawful consent where parents are separated or guardianship is contested.
9. At what age is the child's own assent required; position for 16–17-year-olds?
10. Platform liability if a "verified" provider harms a child.
11. Mandatory reporting duties when a parent discloses risk of harm in the product.
12. Trademark availability of "AutiVibe" (Nice classes 9, 42, 44).
13. Best structure for blended grant and equity funding (LLP, public foundation, two entities).
14. Tax/VAT treatment of centre-sponsored seats vs consumer subscriptions.
