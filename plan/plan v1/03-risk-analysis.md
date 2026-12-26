# GVN SafeStart — Risk Analysis v1

**Status:** Planning risk register; review at every phase gate.

## Risk scoring

- **Likelihood:** Low / Medium / High
- **Impact:** Low / Medium / High
- **Priority:** derived from likelihood and impact plus reversibility and data exposure.

## Risk register

| ID | Risk | Likelihood | Impact | Mitigation / control | Owner | Gate |
|---|---|---:|---:|---|---|---|
| R-001 | Canonical intake platform is unclear: legacy docs describe Fillout while public audit identifies a live Jotform form | High | High | Confirm provider, account owner, webhook/API capability, field schema, and sample payload before design freeze; implement an adapter boundary | Accountable: Orchestrator; decision owner: client; assignment A | Phase 0 |
| R-002 | Client facts, public claims, rates, areas, or social ownership are stale or unverified | Medium | High | Mark evidence class and effective date; require client sign-off before publication, migration, or hard-coded defaults | Accountable: Orchestrator; proposed decision owner: Product lead/client; assignment H | Phase 0 |
| R-003 | Scope expands from duplication reduction into portals, NFC products, analytics, and marketing | High | High | Maintain signed phase scope and change ledger; defer optional features until core exit criteria are met | Orchestrator | Every gate |
| R-004 | Scheduling rules are incomplete or encoded incorrectly | High | High | Discovery workshop for hours, travel buffers, capabilities, exceptions, reschedules, no-shows, and substitutions; editable rules with tests | Accountable: Orchestrator; proposed decision owner: Product + scheduling lead/client; assignment B | Phase 0/1 |
| R-005 | Calendar and system records diverge during migration | Medium | High | System is source of truth; one-way mirror with session IDs; reconciliation report; parallel run and rollback | Integration lead | Phase 1 |
| R-006 | Duplicate student records are created or merged incorrectly | Medium | High | Separate booker/student; dedupe by multiple fields with review queue; never auto-merge uncertain matches; audit corrections | Data lead | Phase 1 |
| R-007 | Payment status is misunderstood as payment accounting or automation | Medium | High | Store status only; keep human verification; exclude amounts, refunds, payouts, and PayMongo replacement from scope | Product lead | Phase 1 |
| R-008 | QR screenshots or shared NFC tokens allow attendance fraud | High | Medium/High | Opaque revocable tokens, authenticated instructor, session/date validation, server timestamp, optional disclosed GPS, manual override reason, audit flag | Field-ops lead | Phase 2 |
| R-009 | Public page or PDF exposes personal data or weakens authentication | Medium | High | Minimal public fields; OTP/magic link and rate limits; no PIN-only security; separate public and private records; privacy review | Security/privacy lead | Phase 2/3 |
| R-010 | Collection of pickup address, license status, payment proof, GPS, or progress lacks clear purpose/retention | Medium | High | Data inventory, consent text, role minimization, retention/deletion, access review, breach process, controller/processor agreement | Accountable: Orchestrator; decision owner: client; assignment F | Phase 0/2 |
| R-011 | Poor provincial connectivity prevents instructor attendance actions | Medium | Medium/High | Mobile-first PWA, queued actions, explicit sync status, retry/idempotency, manual fallback with reason | Field-ops lead | Phase 2 |
| R-012 | Existing staff reject the new workflow or continue duplicate entry | Medium | High | Involve admins early, preserve familiar mirrors, train by workflow, measure retyping and discrepancy rate, pilot before cutover | Delivery lead | Phase 1 |
| R-013 | Historical migration is too broad or records are poor quality | Medium | Medium/High | Agree date/field boundary; sample import; dry run; quarantine uncertain rows; preserve source references | Accountable: Orchestrator; proposed decision owner: Data lead/client; assignment A | Phase 0/1 |
| R-014 | Notifications are sent to the wrong person or reveal sensitive details | Medium | High | Confirm booker-versus-student recipient rules; templates with minimum data; delivery logs; opt-out/consent where required | Product + security | Phase 1 |
| R-015 | Integration provider limits or API changes block intake/calendar sync | Medium | Medium | Adapter interfaces, raw event retention, retry/dead-letter queue, manual recovery path, documented provider assumptions | Integration lead | Phase 1 |
| R-016 | Public positioning overclaims licensing authority, certificates, reviews, or scale | Medium | High | Evidence register, dated claim approvals, wording guardrail “private driving lessons” and “lesson completion record” | Content/product lead | All |
| R-017 | Audit log is incomplete or editable, weakening dispute resolution | Low/Medium | High | Append-only events for sensitive mutations, actor/reason/references, restricted access, backup and restore tests | Security/data lead | Phase 1 |
| R-018 | Vendor/account ownership is ambiguous at handover | Medium | High | Client must decide client-owned accounts/code versus hosted service; Orchestrator records the decision and custody model. Assignment F documents processor duties, domain/database custody, backups, support, and exit process. | Accountable: Orchestrator; decision owner: client; assignment F | Phase 0 |

## Phase gates

### Gate 0 — Discovery exit

No implementation commitment until R-001, R-002, R-004, R-007, R-010, and R-018 have documented decisions or explicit accepted assumptions, and each relevant Phase 0 assignment has a completion report with evidence paths, assumptions, risks, validation, and documentation updates. Any accepted assumption must identify its decision owner, evidence source, confidence, and review/expiry date. Gate 0 remains open while any durable completion report or client decision is missing. The output is a signed scope, data inventory, workflow map, and open-question list.

### Gate 1 — Core pilot exit

Require successful intake replay, dedupe review, assignment/clash checks, calendar mirror reconciliation, notification verification, permission tests, audit-log inspection, backup restore test, and a measured parallel-run threshold.

### Gate 2 — Field operations exit

Require attendance validation test cases, offline/poor-connection behavior, token revocation, GPS disclosure confirmation, manual fallback auditing, and student/instructor access review.

### Gate 3 — Optional expansion exit

Require reliable core data, privacy approval for public records, evidence-backed content, measurable owner use case for each metric/product, and a rollback path.

## Assumption policy

An assumption may guide exploration but cannot become a production rule without an owner, evidence source, confidence level, and expiry/review date. Unknown values use `TBC`; no subagent may silently fill them from intuition or unrelated competitor evidence.

## Incident and change practice

Every risk event, accepted exception, mitigation change, and scope decision is recorded in `04-delegation-and-documentation.md` and linked to this register. Security/privacy incidents stop expansion work until triaged and documented. New integrations require a failure mode, retry strategy, manual fallback, and owner before approval.
