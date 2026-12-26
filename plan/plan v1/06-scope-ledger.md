# GVN SafeStart — Scope Ledger v1

| ID | Scope item | Status | Phase | Evidence / rationale | Approval / next action |
|---|---|---|---|---|---|
| S-001 | Central operational source of truth for students, bookings, sessions, instructors, availability, and schedule | In scope | 1 | Core problem in client brief, memory notes, review notes, system plan | Confirm in Phase 0 baseline |
| S-002 | Fillout/Jotform intake adapter and raw submission traceability | In scope, platform TBC | 1 | Legacy docs say Fillout; public audit identifies Jotform | Confirm canonical provider and payload |
| S-003 | Human payment verification and status-only recording | In scope | 1 | Client constraint and legacy review correction | Preserve; no payment ledger |
| S-004 | PayMongo replacement or payment processing automation | Explicitly out of scope | All | Existing flow is not a pain point; payment boundary is explicit | Reject unless separate change request |
| S-005 | Editable area, municipality, package, duration, and pricing rules | In scope | 1 | Matrix includes regional and vehicle exceptions | Confirm business-owner approval workflow |
| S-006 | Instructor eligibility suggestions and clash detection | In scope | 1 | Scheduling pain and system plan | Confirm travel/availability rules |
| S-007 | One-way Google Calendar and Sheets mirrors | In scope | 1 | Migration/adoption mitigation | Two-way Calendar deferred |
| S-008 | Instructor mobile schedule and attendance workflow | Deferred | 2 | Valuable but dependent on stable core and privacy controls | Phase 1 exit review |
| S-009 | Student portal with OTP/magic-link access | Deferred | 2 | Retention/visibility feature after core consolidation | Define minimum data after Phase 1 |
| S-010 | Static QR/NFC as sole attendance proof or authentication | Rejected | 2 | Review notes identify spoofing/security weakness | Use validated opaque tokens only |
| S-011 | Public student profile with detailed progress, address, attendance, or license status | Rejected by default | 2/3 | Privacy guardrails and public audit | Require explicit consent design/change request |
| S-012 | Lesson completion record with minimal public fields | Deferred | 3 | Potential trust/marketing value with legal wording constraints | Privacy/content approval required |
| S-013 | Graduate NFC keychain, referral tags, vehicle stickers, marketing QR | Deferred | 3 | Commercial extras, not core pain solution | Measure core value first |
| S-014 | Analytics for utilization, demand, no-shows, and reschedules | Deferred | 3 | Requires reliable core event data | Define owner decisions and metrics |
| S-015 | Historical migration from 2019 onward | TBC | 1 | Mentioned in legacy plan but boundary unanswered | Agree date range, fields, and sample |
| S-016 | Instructor pay, payroll, payouts, and amounts owed | Explicitly out of scope | All | Explicit client constraint | Do not implement |
| S-017 | Licensing training, LTO certificates, or pass guarantees | Explicitly out of scope | All | Public and legacy disclaimer | Avoid claims in UI/content |
| S-018 | Replacement of landing page or current intake UX | Explicitly out of scope for Phase 1 | 1 | Client says landing page/form are good | Revisit only with evidence |
| S-019 | Two-way Calendar editing | Deferred | Later | Open architecture decision and conflict risk | Require separate approval |
| S-020 | Documentation, decision, risk, and change records | In scope continuously | All | User requirement and delivery-control need | Update with every change |

## Change-request rule

A new item or a status change requires an entry here before implementation. The entry must state the requester, rationale, affected risks, dependencies, acceptance criteria, and approval status.
