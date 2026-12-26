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

No implementation subagent is authorized by this plan yet. The next authorized action is Phase 0 discovery assignment using the template above, followed by client decisions and a signed scope baseline.
