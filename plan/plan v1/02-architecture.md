# GVN SafeStart — Target Architecture v1

**Status:** Planning architecture; stack-neutral until discovery confirms constraints.

## 1. Architecture intent

Build one operational core that owns canonical records and workflows. Existing tools remain at the edges: the confirmed intake provider (currently TBC) sends intake, PayMongo remains the payment surface, Google Calendar and Sheets receive controlled mirrors, and email/SMS/Messenger are notification channels. Portals are role-specific views of the same core, not separate databases.

## 2. Logical architecture

```text
Prospects / Students
        |
Website + social pages -> current intake form (provider TBC) -> Intake adapter/webhook
        |                                  |
Payment via PayMongo ---------------------+-> Raw intake + idempotency
                                           |
                         Operational core / relational database
                         - students and bookers
                         - bookings and per-session records
                         - instructors, areas, capabilities, availability
                         - editable packages and pricing
                         - users, roles, notifications
                         - attendance and opaque tags
                         - audit log and integration state
                           |             |              |
                 Admin web app     Instructor PWA    Student portal
                           |
          Calendar mirror / Sheets mirror / notifications
```

## 3. Core modules

### 3.1 Intake adapter

- Accept webhook/API events from the confirmed intake provider (currently TBC; legacy evidence says Fillout while public audit identifies Jotform).
- Persist the original payload and receipt metadata.
- Verify authenticity where supported, reject malformed events, and make processing idempotent.
- Map conditional fields without losing unknown fields.
- Match or create student and separate booker records.
- Create a booking and draft session records from the selected package and known exceptions.
- Surface mapping failures in an admin queue; never silently discard a submission.

### 3.2 Scheduling and assignment

- Store each lesson as a separate session.
- Represent instructor availability, service areas/municipalities, transmission capability, vehicle arrangement, working hours, and travel buffers.
- Suggest eligible instructors and flag overlaps; retain admin judgment for final assignment.
- Support per-session reschedule, cancellation, no-show, substitution, weather, and vehicle-breakdown states.
- Generate one calendar event per session, linked by an internal session ID.

### 3.3 Admin operations

- Request queue: new intake, payment-proof attachment, validation, exceptions, and confirmation.
- Student record: history, booker relation, bookings, sessions, and safe contact details.
- Schedule: day/week views, filters, clash warnings, assignment, reschedule, and notification preview.
- Instructor management: profile, capabilities, service areas, availability, active tags, and status.
- Settings: area groups, municipalities, packages, editable price matrix, policy text, notification templates.

### 3.4 Instructor PWA

- Show only the logged-in instructor’s schedule and minimum necessary pickup/contact information.
- Check in/out through QR camera flow or NFC URL handoff.
- Validate that instructor, student, session, date/window, and session state are compatible.
- Record server timestamp, method, coarse location/accuracy policy, and any manual override reason.
- Queue actions for poor connectivity with explicit pending/synced/failed state.
- Submit a short per-session skills checklist if the client confirms a maintained curriculum.

### 3.5 Student portal

- Use OTP or magic link as primary authentication; never rely on a static PIN alone.
- Show own profile, upcoming sessions, attendance, progress, and reschedule request status.
- Present an opaque QR pass; revocation and replacement must be supported.
- Keep public completion records separate from authenticated operational data.

### 3.6 Integration services

- **Google Calendar:** one-way outbound mirror by default; store external event ID and sync state. Two-way sync is a later decision.
- **Google Sheets:** generated mirror/export for existing reporting; edits do not write back to core by default.
- **Notifications:** template-driven email first; SMS/Messenger only after budget, consent, and ownership are confirmed.
- **PayMongo:** no payment webhook dependency in Phase 1; staff record verification status only.

## 4. Data model

| Entity | Minimum purpose | Key controls |
|---|---|---|
| IntakeSubmission | Immutable source payload and processing state | Idempotency key, raw payload access restricted |
| Person/Student | Persistent student and booker identity | Deduplication, correction history |
| Booking | Purchased/requested package and source | Status machine, payment status flags only |
| Session | One lesson with assignment and timing | Separate status, reschedule history |
| Instructor | Capability and operational profile | Role access, active/inactive state |
| Availability | Unavailable/working windows | Conflict checks |
| Area/Municipality | Service geography and groups | Effective dates |
| Package/PricingRule | Editable hours, price, availability exceptions | Version/effective date, no hard-coded matrix |
| AttendanceEvent | Check-in/out evidence | Server time, method, location flag, override reason |
| Tag | Opaque QR/NFC token | Revocation, rotation, no sequential IDs |
| Notification | Delivery attempt and status | Template/version, recipient minimization |
| UserRole | Authorization | Least privilege, deactivation |
| AuditEvent | Before/after and actor history | Append-only access pattern |

## 5. State and workflow rules

- Intake: `received -> mapped -> needs_review -> accepted/rejected`.
- Booking: `requested -> validated -> confirmed -> active -> completed`, with `cancelled` and `no_show` exits.
- Session: `draft -> scheduled -> in_progress -> completed`, with `rescheduled`, `cancelled`, `no_show`, and `exception` paths.
- Payment: status-only values such as `not_verified`, `reservation_verified`, `full_payment_verified`, `balance_settled`; no amount or payout ledger in this scope.
- Every transition records actor, timestamp, previous state, next state, and reason when required.

## 6. Security and privacy architecture

- Treat the school as likely personal-information controller and hosting provider as possible processor pending agreement.
- Apply least-privilege role permissions and row-level filtering for instructor/student views.
- Encrypt transport and managed storage; protect secrets outside source control.
- Minimize public fields; never expose pickup addresses, contact details, license status, payment proof, attendance timestamps, or progress by default.
- Require explicit consent and purpose for GPS attendance, testimonials, photographs, public records, and referral tracking.
- Rate-limit authentication and token attempts; support revocation and recovery.
- Keep audit logs, backups, retention/deletion jobs, and incident response procedures from the first production release.

## 7. Deployment and migration shape

- Prefer a managed relational database and a web application with background jobs for integrations/notifications; select vendors after discovery.
- Separate development, test, and production data and credentials.
- Import only an agreed historical range and fields; test a sample before bulk migration.
- Run in parallel with Google Calendar and existing reports. Reconcile discrepancies daily during pilot.
- Define backup restore test, monitoring, support ownership, and rollback before cutover.

## 8. Architecture decisions still requiring client sign-off

1. Client-owned accounts/code handover versus hosted service and processor terms.
2. Calendar topology and whether any two-way editing is truly required.
3. Exact cancellation, no-show, weather, substitution, and balance-status rules.
4. Attendance evidence requirement, fallback when a student has no phone, and location precision.
5. Public completion-record fields and whether graduate NFC is free, paid, or optional.
6. Curriculum/skills checklist and who maintains it.
7. Notification channels, consent, and budget.
8. Migration period, baseline metrics, and parallel-run exit threshold.

## 9. Phase 0 contract status

- Intake provider, account owner, form ID/version, complete field export, conditional logic, and representative webhook/API payload remain TBC pending client confirmation.
- Scheduling roster, working hours, travel buffers, effective pricing dates, exception policies, and substitution rules remain TBC.
- Controller/processor roles, account custody, retention periods, attendance evidence, GPS purpose, notification recipients, and public/private boundaries remain TBC.
- No provider-specific schema, integration endpoint, or implementation contract may be frozen until these decisions are documented in the plan set.

## Architecture verification checklist

- [ ] All flows have one canonical write location.
- [ ] All external writes have retry/idempotency behavior.
- [ ] All sensitive screens have role-specific field minimization.
- [ ] All scheduling changes update dependent sessions, mirrors, and notifications.
- [ ] All attendance events can be explained from audit data.
- [ ] All public claims are client-confirmed and dated.
- [ ] All architecture changes are recorded in the decision and change logs.
