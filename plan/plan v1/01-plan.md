# GVN SafeStart Operations System — Plan v1

**Status:** Draft for discovery and client validation  
**Prepared:** 2026-12-26  
**Source set reviewed:** Every file in `docs/`, including all client-profile research and all `docs/claude_handoff/` exports.

## 1. Executive decision

GVN SafeStart does not need a replacement for its landing page, current intake form (provider TBC), or PayMongo. Its primary problem is **duplicate operational data and repeated manual coordination after intake**: one booking is copied between email/messages, Google Sheets, Google Calendar, and instructor communications, and reschedules repeat the same work. The system should therefore be built as a school-owned operational source of truth for students, bookings, sessions, instructors, availability, attendance, and audit history.

QR/NFC, portals, analytics, and public completion records are secondary capabilities. They should be introduced only after the core request-to-confirmation and rescheduling workflow is reliable. The proposed solution must preserve human payment verification and admin scheduling judgment; it must not become a payment ledger, payroll system, or licensing system.

## 2. Client and evidence baseline

- GVN SafeStart is a private driving-lesson provider, established in 2019 according to legacy client material.
- Operating model: one owner, four admins, and multiple instructors by area; students use their own vehicle or a rental/instructor vehicle.
- Coverage and prices vary by area, municipality, vehicle type, transmission, and package. Tarlac and Batangas contain explicit exceptions. Rates must be editable data, not hard-coded rules.
- The public booking flow is operational and captures contact, pickup, license/permit status, vehicle, transmission, area, package, date/time, payment choice, and proof. The form explicitly says a submission is a request and that GVN does not provide licensing certificates or guarantees.
- Public identity, legal entity, social ownership, business address, prices, service areas, and public claims require client confirmation before publication or migration.
- The strongest competitor benchmark is Smart Driving School’s branch, catalog, and checkout model. GVN’s defensible opportunity is transparent regional service, flexible own-car/rental-car lessons, reliable confirmation/rescheduling, and safe trust signals—not unverified scale claims.

## 3. Problem statement

### Core problem

Operational truth is fragmented across tools. Manual re-entry creates delay, inconsistency, and high rescheduling cost. Admins also lack a trustworthy view of instructor arrival and lesson start/end events.

### Consequences

1. Staff spend time copying data instead of resolving exceptions.
2. Calendar, sheet, messages, and source form can disagree.
3. Last-minute changes are difficult to apply everywhere.
4. Instructor assignment and area/transmission/travel constraints are hard to review consistently.
5. Attendance and duration disputes lack a shared evidence trail.
6. Management lacks reliable metrics for demand, utilization, no-shows, and reschedules.

### Non-problems to preserve

The landing page, current intake experience, PayMongo security, and human payment-verification judgment are not targets for replacement in Phase 1.

## 4. Objectives and measurable outcomes

### Phase 0 objectives

- Confirm ownership, privacy, scheduling, payment-status, attendance, and migration decisions.
- Obtain a complete field list from the confirmed intake provider and a representative webhook/API payload.
- Baseline weekly bookings, reschedules, confirmation time, and admin minutes per booking.
- Agree a signed Phase 1 scope and acceptance criteria.

### Phase 1 outcomes

- A submission from the confirmed intake provider creates or matches a student, booking, and draft sessions without retyping.
- Admins can validate payment status, select eligible instructors, resolve clashes, and confirm from one request queue.
- Confirmation or rescheduling updates the core record, Google Calendar mirror, and notifications from one action.
- Sheets remains an automated mirror during adoption; it is not a second source of truth.
- Every material change is attributable in an audit log.

### Phase 2 outcomes

- Instructors have a mobile-first schedule and session workflow.
- QR/NFC check-in and check-out records validated session context, server time, location flag, method, and override reason.
- Student access is authenticated and limited to the student’s own records.

### Phase 3 outcomes

- Owner uses decision-oriented analytics.
- Public completion records, graduate NFC items, referral tags, and availability-aware intake are introduced only if validated and privacy-approved.

## 5. Scope and explicit bounds

### In scope

- Core relational data model and school-owned operational records.
- Intake-provider webhook/API ingestion (provider TBC) with raw payload retention and idempotency.
- Student, booker, booking, session, instructor, area, package, editable pricing, availability, notification, attendance, tag, user/role, and audit entities.
- Admin and super-admin web workflows; instructor mobile PWA in Phase 2; student portal in Phase 2.
- Clash detection, eligibility suggestions, per-session rescheduling, calendar mirroring, Sheets mirroring, notifications, and auditability.
- Privacy-by-design, role-based access, OTP/magic-link authentication, retention/deletion controls, backups, and operational documentation.

### Out of scope unless separately approved

- Payment processing, PayMongo replacement, payment amount accounting, refunds, or instructor pay/payroll.
- Driver licensing training, LTO certificates, license guarantees, or regulatory claims.
- Replacing the landing page or current intake form in Phase 1.
- Automated payment approval; humans remain responsible for verification.
- Public student attendance/progress exposure, full-name public profiles, or a PIN-only security model.
- Two-way Google Calendar editing by default.
- A full native booking marketplace before the core workflow proves value.
- Unbounded historical migration; migration period and fields require a signed decision.

## 6. Delivery sequence

1. **Discovery and decisions:** validate facts, workflows, data ownership, policies, and baselines.
2. **Phase 1 core:** intake adapter, canonical records, request queue, scheduling, assignment, calendar/Sheets mirrors, notifications, roles, audit log.
3. **Parallel run:** operate the new system beside existing tools; reconcile discrepancies and train staff.
4. **Phase 2 field operations:** instructor PWA, attendance validation, checklist, student portal.
5. **Phase 3 optional value:** analytics, public completion records, NFC products, referral/marketing tracking, and availability-aware intake.
6. **Cutover:** retire manual duplicate entry only after agreed discrepancy-free period and rollback readiness.

## 7. Acceptance principles

- The core system is the source of truth; external tools are adapters or mirrors.
- No workflow is considered complete if it requires staff to copy the same booking into multiple systems.
- Every status transition has an owner, timestamp, and permitted next states.
- Sensitive data is visible only to roles that need it.
- Static QR/NFC identifies a token; it does not prove attendance by itself.
- Public records use “lesson completion record,” never an LTO credential or license certificate.
- Unknown client facts remain marked `TBC`; assumptions are never silently converted to requirements.

## 8. Documentation operating rule

Documentation is a deliverable, not a final report. Every change, decision, assumption, open question, risk disposition, and scope exception must be recorded in the plan set before implementation proceeds. Each subagent must return an evidence note, affected files, decisions made, unresolved questions, and verification performed. The orchestrator maintains the decision log, change log, and scope ledger and rejects undocumented changes. Assignment records and completion reports are maintained in `04-delegation-and-documentation.md` and linked from `05-work-log.md`; scope-impacting decisions must also update this plan, `03-risk-analysis.md`, and `06-scope-ledger.md`. No Phase 1 backlog or implementation assignment may begin until Phase 0 evidence is complete and a signed scope baseline exists.

## 9. Immediate next actions

1. Run the Phase 0 discovery workshop using the 26 legacy follow-up questions as the starting checklist.
2. Confirm canonical business identity, legal/privacy roles, account ownership, and hosting model.
3. Capture the confirmed provider's webhook/API sample, Calendar topology, Sheet dependencies, notification channels, and instructor device/connectivity constraints.
4. Approve Phase 1 scope, success metrics, migration boundary, and parallel-run exit criteria.
5. Produce implementation backlog only after those decisions are documented.

### Phase 0 assignment status

| Workstream | Assignment | Status | Expected output | Implementation authorization |
|---|---|---|---|---|
| A — Discovery/data contract | `04-delegation-and-documentation.md` §10; `completion-reports/phase-0-A-discovery-data-contract.md` | Report received; gate blocked | Provider decision, field contract, identity/dedupe rules, migration boundary | None |
| B — Scheduling domain | `04-delegation-and-documentation.md` §10; `completion-reports/phase-0-B-scheduling-domain.md` | Report received; gate blocked | Rule table, domain findings, test cases | None |
| F — Security/privacy | `04-delegation-and-documentation.md` §10; `completion-reports/phase-0-F-security-privacy.md` | Report received; gate blocked | Threat model, permission matrix, privacy controls | None |
| H — UX/content/trust | `04-delegation-and-documentation.md` §10; `completion-reports/phase-0-H-ux-content-trust.md` | Report received; gate blocked | Safe copy, claim register, UX acceptance criteria | None |

These are bounded, research-only Phase 0 assignments. They do not authorize implementation, publication, provider selection, schema freeze, or scope expansion. Gate 0 remains open until required evidence, client decisions, and the signed Phase 1 scope baseline are recorded.

## Decision log

| ID | Decision | Basis | Status |
|---|---|---|---|
| D-001 | Treat duplicate operational data as the primary problem | Client brief, memory notes, review notes, system plan | Accepted for planning |
| D-002 | Keep the current intake provider (TBC pending Phase 0 confirmation), PayMongo, and human payment verification in Phase 1 | Client constraints and current strengths; provider contradiction remains unresolved | Proposed, provider TBC |
| D-003 | Make the custom system the source of truth; use one-way mirrors initially | Legacy system plan and adoption risk | Proposed |
| D-004 | Defer public profiles, graduate NFC, and advanced analytics until core workflow works | Review notes and privacy risk | Proposed |
| D-005 | Require explicit client confirmation for public facts and ownership | Client-profile evidence boundary | Required |

## Change log

| Version | Date | Change |
|---|---|---|
| v1 | 2026-12-26 | Created after reviewing all repository documentation; consolidated client analysis, problem framing, scope, sequencing, and documentation controls. |
