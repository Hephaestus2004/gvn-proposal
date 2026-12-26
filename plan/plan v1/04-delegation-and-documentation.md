# GVN SafeStart — Parallel Delegation and Documentation Protocol v1

## 1. Purpose

This document defines how the orchestrator may divide future GVN work among parallel subagents without losing scope control, evidence quality, or decision history. It is a coordination plan, not authorization to begin implementation.

## 2. Orchestrator mandate

The orchestrator owns the integrated plan, scope, decision log, risk register, acceptance criteria, and final change review. The orchestrator must:

1. Read the current plan set and board updates before assigning dependent work.
2. State the objective, allowed files, prohibited changes, evidence standard, and deliverable for every subagent.
3. Keep one source of truth for decisions; subagents may recommend but may not redefine scope.
4. Reject undocumented assumptions, direct production changes, secrets, and unrelated refactors.
5. Integrate work only after checking conflicts, privacy boundaries, interfaces, and tests.
6. Update the decision log, change log, risk register, and scope ledger for every accepted change.
7. Keep documentation working throughout implementation: no code change is complete until its rationale, affected behavior, validation, and rollback/operational notes are recorded.

## 3. Global bounds for every subagent

### Allowed

- Work only within the assigned area and explicitly listed files.
- Read all relevant source documentation and cite paths/sections.
- Add or update tests and implementation artifacts required by the assigned scope.
- Record assumptions as `TBC` when evidence is missing.
- Propose decisions with alternatives and consequences.

### Prohibited

- Do not change payment processing, PayMongo behavior, instructor pay, payroll, licensing claims, or unrelated website behavior unless separately assigned and approved.
- Do not expose or commit credentials, payment proofs, personal data, or production exports.
- Do not publish unverified client facts, competitor claims, public student records, or LTO-like language.
- Do not introduce a new dependency or external integration without documenting why, account ownership, data flow, failure mode, and exit path.
- Do not merge, commit, deploy, or alter another subagent’s scope without orchestrator authorization.
- Do not silently resolve contradictory evidence; surface it as a decision or blocker.

## 4. Recommended parallel workstreams

| Workstream | Scope | Deliverable | Dependencies |
|---|---|---|---|
| A. Discovery/data contract | Canonical intake provider, fields, webhook sample, identity/dedupe rules, migration boundary | Signed data contract and open-question list | Client answers required |
| B. Scheduling domain | Areas, municipalities, packages, durations, rates, capabilities, travel, statuses, reschedule rules | Domain model, rule table, test cases | Discovery decisions |
| C. Core operations | Intake ingestion, request queue, student/booking/session records, payment status, audit events | Phase 1 backend/API workflow | A + B |
| D. Admin schedule | Request triage, assignment suggestions, calendar UI, reschedule flow | Admin workflow and acceptance tests | B + C interfaces |
| E. Integration adapters | Calendar mirror, Sheets mirror, notifications, retries/idempotency | Adapter contracts and integration tests | A + C |
| F. Security/privacy | Roles, authentication, data minimization, retention, consent, public/private boundary | Threat model, permission matrix, privacy controls | A + C schema |
| G. Field operations | Instructor PWA, QR/NFC validation, offline queue, attendance evidence | Phase 2 workflow and abuse tests | C + F |
| H. UX/content/trust | Customer states, request-versus-confirmed copy, policies, evidence-backed public content | Approved copy and UX acceptance criteria | Client confirmation |
| I. Quality/release | Cross-workstream tests, migration rehearsal, backup restore, observability, runbook | Release checklist and pilot report | All selected workstreams |

Workstreams A, B, F, and H can begin in parallel during discovery. C, D, and E may proceed in parallel only after their contracts are fixed. G must not begin implementation against an unstable session/authentication model. I integrates after each dependency reports completion.

## 5. Standard subagent assignment template

Every assignment must include:

```text
Objective:
Scope:
Allowed files/surfaces:
Out of scope:
Evidence to read:
Inputs/contracts:
Expected deliverable:
Acceptance criteria:
Tests/verification:
Documentation required:
Stop conditions:
```

### Required stop conditions

A subagent stops and reports a blocker when it encounters contradictory source facts, missing client decisions, privacy uncertainty, a scope request outside its bounds, a destructive migration, a secret, or an integration without an owner/fallback.

## 6. Required completion report

Before an orchestrator accepts work, the subagent returns:

- Summary of changes or findings.
- Files changed and files intentionally not changed.
- Evidence and source paths.
- Decisions proposed or made, with alternatives considered.
- Assumptions and unresolved questions.
- Risks added, reduced, or escalated.
- Tests/checks run and results.
- Migration, rollout, rollback, and operational notes.
- Documentation updates made.

Each accepted or blocked assignment must have a durable Markdown report under `plan/plan v1/completion-reports/`. The report path and report status must be recorded in the Phase 0 report register and linked from `05-work-log.md`. Session/board messages may supplement the report but are not the system of record. A blocked report is complete as evidence when its blocker, evidence, unresolved questions, validation, and next action are documented.

## 7. Documentation is always working

Maintain these artifacts as living records under `plan/plan v1/`:

- `01-plan.md`: objectives, scope, phases, decision log, change log.
- `02-architecture.md`: contracts, boundaries, data flows, architecture decisions.
- `03-risk-analysis.md`: risk register, assumptions, phase gates, mitigations.
- `04-delegation-and-documentation.md`: assignments, bounds, reporting, change-control rules.
- `05-work-log.md`: chronological implementation/discovery entries and validation evidence.
- `06-scope-ledger.md`: in-scope, deferred, rejected, and change-request entries.

For every accepted change, append a work-log entry with date, actor/subagent, reason, files, decision/risk references, validation, and next action. For every scope change, update the scope ledger before implementation. For every architecture change, update the architecture document and decision log before dependent work continues.

## 8. Integration protocol

1. Orchestrator reads all relevant subagent reports and current board messages.
2. Orchestrator checks interfaces, naming, permissions, data classification, and scope.
3. Orchestrator runs focused tests, lint/typecheck, migration checks, and documentation consistency checks.
4. Orchestrator records accepted/rejected decisions and resolves conflicts in the plan set.
5. Orchestrator performs a security/privacy review for sensitive changes.
6. Orchestrator updates the work log and scope ledger.
7. Only then may the next dependent wave start.

Parallelism is for independent evidence gathering and bounded implementation; it is not permission to bypass integration review.

## 9. Wave plan

### Wave 0 — Evidence and decisions

A, B, F, H work in parallel. Exit when intake platform, ownership, privacy roles, scheduling rules, public claims, and Phase 1 scope are documented.

### Wave 1 — Core contracts and operations

C and E implement against approved contracts. D designs admin flows against the domain model. I creates fixtures and cross-workstream checks.

### Wave 2 — Pilot hardening

D, E, F, and I validate permissions, reconciliation, notifications, migration, auditability, and rollback in a parallel run.

### Wave 3 — Field operations

G implements attendance and instructor workflows only after session, auth, and privacy gates pass. I validates abuse cases and connectivity behavior.

### Wave 4 — Optional expansion

Analytics, public completion records, graduate NFC, referral tags, and availability-aware intake are separately approved based on measured core value and privacy review.

## 10. Current assignment state

No implementation subagent is authorized by this plan. Phase 0 discovery assignments have been issued as bounded, read-only evidence workstreams:

| Assignment | Objective | Scope / allowed surfaces | Out of scope | Evidence / inputs | Deliverable / acceptance | Tests / documentation / stop conditions |
|---|---|---|---|---|---|---|
| A — Discovery/data contract | Confirm intake provider, fields, webhook/API capability, identity/dedupe rules, and migration boundary | Read-only review of `docs/**` and `plan/plan v1/**` | Implementation, provider selection, schema freeze, production changes, secrets | Legacy intake docs, client-profile audit, plans 01–04 and 06; client payload required | Evidence note, open questions, proposed contract; accepted only with cited evidence and explicit TBCs | Cross-check provider/field/payload/migration terms; update 04/05 and linked risks/scope; stop on provider contradiction, missing payload, or privacy uncertainty |
| B — Scheduling domain | Extract areas, municipalities, packages, durations, rates, capabilities, travel, availability, and status rules | Read-only review of `docs/**` and `plan/plan v1/**` | Hard-coded rules, implementation, policy invention, production changes | Legacy rate matrix, workflow notes, public audit, plans 01–04 and 06; client policy decisions required | Rule table, findings, test cases, TBCs; accepted only when source class and gaps are explicit | Check exceptions and conflicting coverage; update 04/05 and linked risks/scope; stop on contradictory rules or missing client decisions |
| F — Security/privacy | Define roles, authentication, minimization, retention, consent, public/private boundary, and ownership questions | Read-only review of `docs/**` and `plan/plan v1/**` | Legal conclusions, privacy-policy publication, implementation, production data, secrets | Legacy privacy sections, client-profile guardrails, plans 01–04 and 06; client/legal decisions required | Threat/privacy note and permission recommendations; accepted only with unresolved items marked TBC | Review data classes, roles, consent, retention, ownership; update 04/05 and linked risks/scope; stop on privacy uncertainty, secrets, or unverified legal assumptions |
| H — UX/content/trust | Identify safe customer-state copy, policies, evidence-backed claims, and prohibited claims | Read-only review of `docs/**` and `plan/plan v1/**` | Publication, unverified claims, platform-specific copy, implementation | Public audit, legacy disclaimers, competitor analysis, plans 01–04 and 06; client confirmation required | Safe wording, claim register, UX acceptance criteria; accepted only with evidence class and TBCs | Check request/confirmation, licensing, privacy, competitor claims; update 04/05 and linked risks/scope; stop on contradiction or unverified claim |

### Phase 0 report register

| Assignment | Report status | Gate status | Report file | Blocking reason / next action |
|---|---|---|---|---|
| A — Discovery/data contract | Received | Blocked | `completion-reports/phase-0-A-discovery-data-contract.md` | Fillout/Jotform conflict; obtain canonical provider, ownership, full export, and payload |
| B — Scheduling domain | Received | Blocked | `completion-reports/phase-0-B-scheduling-domain.md` | Client decisions required for current rules, policies, and exception states |
| F — Security/privacy | Received | Blocked | `completion-reports/phase-0-F-security-privacy.md` | Privacy, ownership, retention, consent, public fields, and auth decisions unresolved |
| H — UX/content/trust | Received | Blocked | `completion-reports/phase-0-H-ux-content-trust.md` | Public facts, policies, provider, ownership, and claims require confirmation |

Assignments are research-only and may recommend decisions but may not redefine scope, edit production artifacts, or authorize implementation. The durable A, B, F, and H completion reports listed above confirm that Gate 0 remains blocked: legacy documentation identifies Fillout while the public audit identifies a live Jotform form. No canonical provider, intake schema, or adapter contract may be frozen until the client confirms the provider and supplies the complete field export, conditional/hidden fields, and representative webhook/API payload.

The next authorized action is to complete the Phase 0 evidence reports, record their findings and unresolved questions, obtain client decisions, and produce a signed scope baseline before implementation assignments. Session/board messages are supplementary evidence only; the completion-report files are the durable system of record. No implementation artifacts are created.
