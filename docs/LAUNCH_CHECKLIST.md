# Launch checklist

Nothing below is optional for real families.

## People
- [ ] Clinical lead appointed (signs content and AI policy)
- [ ] Safeguarding lead appointed; on-call rota for `risk_of_harm` incidents
- [ ] Data protection officer appointed
- [ ] Two autistic adult advisors engaged and paid
- [ ] Community moderators (RU and KK) hired and trained; moderation response target (e.g. held posts within 12 hours)
- [ ] Specialists answering in the community briefed: general information only, no advice about a specific child
- [ ] Mentor selection criteria and a mentor code of conduct

## Legal
- [ ] Written opinion from Kazakh counsel on the 14 questions in COMPLIANCE.md
- [ ] Registration as a personal-data processing entity
- [ ] Processor agreements: hosting, SMS/e-mail, AI provider (if any)
- [ ] Terms of service, privacy notice and consent texts reviewed (KK, RU)
- [ ] Provider contract template with verification and delisting terms
- [ ] Trademark search for "AutiVibe"

## Content
- [ ] Every activity reviewed and signed (`review.status = "reviewed"`)
- [ ] Every guide stage reviewed by a lawyer; sources re-dated
- [ ] Native Kazakh review of all interface and content strings
- [ ] Helpline numbers confirmed by the safeguarding lead
- [ ] Movement activities reviewed by an OT / adapted-PE specialist; pyramid levels checked
- [ ] Community rules and private-message policy reviewed by counsel; daily words reviewed with parents

## Infrastructure
- [ ] Kazakhstan-hosted PostgreSQL with encryption at rest and backups (in Kazakhstan)
- [ ] App hosted in Kazakhstan, TLS, `DATA_RESIDENCY=kz`
- [ ] `REQUIRE_REVIEWED_CONTENT=1`, `DEMO_MODE` unset
- [ ] Sign-in codes via a Kazakh SMS / e-mail provider (replace console delivery in `src/actions/auth.ts`)
- [ ] Rate limiting on sign-in and AI endpoints at the proxy
- [ ] Independent security review and penetration test
- [ ] Breach-response runbook written and rehearsed

## AI (only if enabled)
- [ ] Provider chosen; residency set correctly
- [ ] `npm run evals` passes; extra cases added for the chosen model
- [ ] Clinical lead approves `POLICY_VERSION`
