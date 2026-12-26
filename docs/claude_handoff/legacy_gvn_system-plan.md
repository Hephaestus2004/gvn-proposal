<!-- LEGACY EXPORT | GVN SafeStart | source: the doc "GVN SafeStart Operations System Plan" (https://claude.ai/artifact/5yYRJs2NF3LDh4XqtYRJXL), exported as originally created; edits made in the doc afterward are not reflected | exported: 2026-12-26 -->

# GVN SafeStart Driving School: Operations System Plan

*Discovery draft v1 · November 8, 2026 · Built from the client notes. Items marked (confirm) are assumptions to validate with the client.*

## 1. Summary

The booking process at GVN SafeStart already works. The landing page, the Fillout intake form and PayMongo payments are good, and a capable admin team runs everything. The real problem is **data redundancy across multiple tools and platforms**: the same student and schedule data is copied by hand into Google Sheets, Google Calendar and messages, and again every time a booking changes. Google Calendar is the heaviest burden. On top of that, there is no way to see whether an instructor arrived or when a lesson started and ended.

**Recommended direction:** one system the school owns, holding students, bookings, sessions, instructors and the schedule calendar in a single source of truth. It is fed by the existing Fillout form, and portals for admins, instructors and students branch off it. Fillout, PayMongo and human payment verification stay as they are. QR and NFC tags handle attendance and identity. Roll it out in phases, keeping Google Calendar as a one-way mirror during the transition.

## 2. Client snapshot

| Item | Detail |
|---|---|
| Business | Private driving lessons to build confidence and skills. Not licensing training; no certificates for license applications |
| Established | 2019 |
| Team | 1 owner, 4 admins, multiple instructors per area |
| Training types | Own car (student’s car) and car rental (instructor’s car) |
| Areas | Metro Manila, Rizal (Group 1 and Group 2), Cavite, Laguna, Batangas, Bulacan, Pampanga, Tarlac (selected municipalities) |
| Packages | Option 1 (1 session, 5 hrs), Option 1+ (2 sessions x 5 hrs, 2 days), Option 2 (3 sessions, 15 hrs), Option 3 (1 session, 12 hrs) |
| Exceptions | Tarlac uses 8-hour sessions for Option 1 and 1+ and has no Option 2; Tarlac rental is Option 3 only; Batangas rental has no Option 2 |
| Pricing | Rate matrix by training type, area and option; farther areas cost more |

The rate matrix has enough exceptions that it should live in the system as editable data, not as fixed code.

## 3. Current process

| # | Step | Who | Tool | Manual? |
|---|---|---|---|---|
| 1 | Student finds the school and opens the booking form | Student | Website or social page, then Fillout | No |
| 2 | Student fills the form (fields below); some fields stay hidden unless triggered | Student | Fillout | No |
| 3 | Student pays the reservation fee or full payment | Student | PayMongo QR or card link (+3.5% for card) | No |
| 4 | Student submits the payment screenshot | Student | Fillout (second form) | No |
| 5 | The submission arrives as an email-style application to the owner | Owner | Email | Partly |
| 6 | Owner sends the student details to an admin for validation | Owner | Message or email | Yes |
| 7 | Admin verifies payment and checks the requested schedule against instructor availability; may ask the student to adjust | Admin | Messages, calendar | Yes |
| 8 | Admin enrolls the student: copies details into Google Sheets and Google Calendar and assigns an instructor | Admin | Google Sheets, Google Calendar | Yes (copy-paste) |
| 9 | Instructor goes to the pickup address; remaining balance is settled before the lesson, depending on the package (confirm how repayment works) | Instructor or admin | In person | Yes |
| 10 | Lesson runs; arrival and time in/out are reported to the admin | Instructor | Message | Yes |
| 11 | Remaining sessions of the package repeat steps 9 and 10 | Instructor | In person | Yes |
| 12 | Any reschedule is handled by chat, then the calendar, sheet and messages are edited again | Admin | Chat, Sheets, Calendar | Yes |

**Intake fields as known (confirm the full list, including hidden fields):** Facebook profile name, page source, student full name, mobile, email, complete pickup address, license held (Driver’s License, Student Permit, None Yet), car ownership, transmission, area, session package, preferred date, reservation fee choice (₱1,000, full payment, or card variants with +3.5%), paid yet (Yes or Not yet), terms agreement.

## 4. What works and should stay

- The website landing page
- The Fillout intake form and its conditional logic
- PayMongo payments (secure)
- Human payment verification (the system records status only)
- The admin team’s judgment on scheduling

## 5. Pain points

### 5.1 The core problem

One booking’s data is entered in several places, and every change repeats the work. Where the same data is re-entered (the first items come from the client’s notes; the rest are to confirm):

1. Fillout submission, email to the owner, then forwarded to an admin
2. Admin into Google Sheets (records)
3. Admin into Google Calendar (student, address, instructor, time)
4. Admin to instructor (details by message)
5. Instructor to admin (arrival and time in/out report)
6. Any reschedule: Calendar, Sheet and messages edited again

The cost is admin time, plus the risk of the Calendar, the Sheet and the messages disagreeing with each other. A reschedule multiplies the copies, so that is where the pain peaks.

### 5.2 Pain point register

| # | Pain point | Source |
|---|---|---|
| 1 | The same data is copied across Fillout, email, Sheets, Calendar and messages | Client |
| 2 | Google Calendar is filled by hand (the heaviest burden) | Client |
| 3 | Availability, dates and instructor schedules are checked manually | Client |
| 4 | Last-minute reschedules are hard because everything is stacked together | Client |
| 5 | No view of instructor arrival or student time in/out; it is reported manually | Client |
| 6 | No single custom tool; records are digital but scattered | Client |
| 7 | The student picks a date without seeing availability, so clashes surface after submission | Observed (confirm) |
| 8 | A package is one blob: no per-session date, instructor, status or attendance | Observed (confirm) |
| 9 | No persistent student record: each submission stands alone, names are weak keys, repeat students are not linked | Observed (confirm) |
| 10 | The booker may differ from the student (Facebook account vs student name) | Observed (confirm) |
| 11 | Payment proof sits apart from the booking | Observed (confirm) |
| 12 | No identity check at the door between student and instructor | Observed |
| 13 | No data for decisions: no-shows, demand by area, lead source, utilization | Observed |
| 14 | No evidence trail for disputes about lesson duration | Observed |

**Not pain points (per the client):** the landing page, the payment and client info forms, and PayMongo security.

## 6. Suggested fixes

| Pain points | Fix | Phase |
|---|---|---|
| 1, 2 | One database fed by the Fillout webhook. Confirming a booking automatically creates the Google Calendar events and sends notifications | 1 |
| 3 | Scheduling assistant that lists eligible instructors by area, transmission, availability, overlap and travel buffer. The admin still decides | 1 |
| 4, 8 | Booking → Sessions model. A reschedule is changed once per session and the calendar and notifications update | 1 |
| 9, 10 | Student record with a Student ID, deduped by mobile and email, with separate booker and student fields | 1 |
| 11 | Payment proof stored on the booking; an admin marks Payment verified (human) | 1 |
| 5, 14 | QR/NFC check-in and check-out with timestamps and a GPS stamp | 2 |
| 12 | Instructor NFC/QR identity page and a student QR pass | 2 |
| 13 | Analytics for the super admin | 3 |
| 7 | Optional: availability-aware slot picker in front of Fillout | 3 |
| 6 | The system itself | All |

## 7. System plan

### 7.1 Principles and scope

- One source of truth. Portals are views of it.
- Keep Fillout and PayMongo. The system ingests Fillout submissions through a webhook (confirm the plan supports it).
- Payments are out of scope. Humans verify payments, and the system records status only (for example reservation verified, balance settled). It holds no amounts owed to instructors and no payouts. Instructor pay is out of scope.
- Integrations sit at the edges (Fillout in; Google Calendar, Sheets, email and SMS out) so they can be replaced later.
- Phases deliver value early. Google Calendar stays as a mirror until the team trusts the new schedule.
- The school owns the system. The ownership model is still to be agreed (section 10).

### 7.2 Architecture overview

- **Inputs:** Fillout webhook; QR/NFC tag scans.
- **Core:** intake submissions, students, bookings, sessions, instructors, availability, areas and pricing, users and roles, attendance events, tags, notifications, audit log.
- **Surfaces:** admin and super admin web app; instructor mobile PWA; student portal; public pages.
- **Outputs:** Google Calendar (one-way), Google Sheets mirror, email and optional SMS notifications.

### 7.3 Core data model

| Entity | Purpose | Key fields |
|---|---|---|
| Intake submission | Raw Fillout payload kept for traceability | payload, received at, status |
| Student | Persistent person record | Student ID, full name, mobile, email, address, license held, booker details |
| Booking | One purchased package | student, training type, area, package, transmission, source, status, payment status flags |
| Session | One lesson within a booking | date, start and end, instructor, status, pickup address |
| Instructor | Profile and capability | name, photo, areas served, transmission, vehicle (rental), active |
| Availability | Instructor unavailable dates and hours | instructor, date range, reason |
| Area | Service areas and groups | name, municipalities, group |
| Pricing matrix | Editable rates and exceptions | type, area, option, hours, price, available |
| Attendance event | Check-in and check-out records | session, type, timestamp, GPS stamp, method, flagged |
| Tag | QR or NFC token | opaque token, owner, type, status (active or revoked) |
| Notification | Messages sent | channel, recipient, template, sent at |
| User and role | Login and permissions | role, status |
| Audit log | Every change | who, what, when, before and after, reason |

Session statuses: requested, scheduled, completed, rescheduled, cancelled, no-show.

### 7.4 Roles

| Role | Can do |
|---|---|
| Admin | Manage requests, students, instructors and the schedule; mark payment status; assign instructors; reschedule |
| Super admin | Everything an admin can, plus analytics, logs, editing records (safe fields only, with a reason), roles, pricing and areas |
| Instructor | See own schedule and session details, check in and out, set unavailable dates, fill the skills checklist |
| Student | See own profile, schedule, progress and attendance, show the QR pass, request a reschedule per session |
| Public (no login) | See a verified instructor page and a completion record |

### 7.5 Modules by surface

**Admin web app**

- General dashboard: today’s sessions, pending requests, unconfirmed bookings, flagged attendance.
- Requests: queue of new bookings with details and the payment proof, a Payment verified action, and session creation.
- Students: records, history, booker information, attached proof.
- Instructors: profiles, areas, availability, tags.
- Schedule: calendar by day and week, filtered by instructor and area, with drag-and-drop rescheduling, clash warnings and eligible instructor suggestions.
- Settings: areas, pricing matrix, packages, notification templates.

**Super admin additions**

- Analytics: instructor utilization, demand by area, lead source, no-show and reschedule rates, time from request to confirmation.
- Audit log viewer and record editing (safe fields only).

**Instructor PWA (mobile-first)**

- Schedule and session details (pickup address, student contact).
- Check-in and check-out by QR or NFC scan.
- Mark unavailable dates.
- Short skills checklist after each session.
- Works on poor connections by queuing actions.

**Student portal**

- OTP login (PIN only as a fallback).
- Profile, schedule, progress, attendance history.
- QR pass, and a per-session reschedule request.

**Public pages**

- Verified instructor page.
- Completion record page, worded as a lesson completion record and not an LTO certificate, to match the school’s disclaimer.

### 7.6 Key workflows

1. **Booking to confirmation.** Fillout webhook creates the student, booking and draft sessions. The request appears in the admin queue with the payment proof. An admin verifies payment, then confirms.
2. **Scheduling.** The admin opens a session. The system lists eligible instructors and flags clashes. The admin picks one. The Google Calendar event is created and the instructor and student are notified.
3. **Reschedule.** The student requests a change for one session, or the admin moves it. The change is made once. The calendar event and notifications update.
4. **Attendance.** On arrival the instructor scans the student’s QR or taps the NFC pass. The system validates the session, then stamps server time and a GPS location. Check-out works the same way.
5. **Completion.** After the last session the booking is marked complete. The student receives a completion record and, optionally, an NFC keychain.

### 7.7 QR/NFC plan

| Tag | Holder | What it does | Phase |
|---|---|---|---|
| Student QR pass | Student | Identifies the student for check-in and check-out; opens the portal | 2 |
| Instructor NFC card and QR | Instructor | Opens a public verified instructor page; a logged-in student sees that this instructor is assigned to them today | 1 or 2 |
| Graduate NFC keychain | Student | Opens the public completion record; carries a referral code | 3 |
| Vehicle dashboard sticker | Vehicle | Opens the booking form with the source prefilled | 3 |
| Marketing QR | Prospects | Opens the Fillout form with page source or referral prefilled | 1 |

**Design rules**

- Opaque, revocable tokens, never sequential IDs. Lock NFC tags read-only.
- A static QR identifies, it does not prove presence. Each check-in validates that this instructor has a session with this student today and stamps server time plus a one-time GPS location. GPS is disclosed and reviewed as a flag, not a hard block. Optional dual confirmation: the student taps the instructor’s card.
- Manual fallback requires a reason and is flagged in the audit log.
- NFC tags store URLs, so phones read them natively. In-browser NFC reading is Android-only, so camera QR scanning is the universal fallback.
- Public pages show minimal data.

### 7.8 Integrations

- **Fillout:** webhook into the core (confirm plan support). Hidden fields for page source and referral code, filled by URL parameters.
- **Google Calendar:** one-way sync from the system. One event per session, with the pickup address as location and student, contact, package, transmission and a link back to the dashboard in the description. Two-way only if admins insist on editing in Calendar.
- **Google Sheets:** auto-synced mirror or export so existing reports keep working.
- **Notifications:** email; SMS optional (budget to confirm).
- **PayMongo:** unchanged.

### 7.9 Security and privacy

- Data Privacy Act (RA 10173): collect the minimum, define the school as controller and who hosts and processes, set retention rules, and show a consent notice that includes GPS at check-in.
- Role-based access: instructors see only their own sessions, students only their own data.
- OTP or magic-link login, with rate limiting and lockout. No static PIN alone.
- Public pages show minimal data.
- Audit log from day one, regular backups, encrypted connections.

### 7.10 Suggested technical approach

Stack-neutral at this stage: a web application with a managed relational database (PostgreSQL), role-based authentication, a calendar UI library for the schedule, a PWA for instructors, and background jobs for notifications and calendar sync. Final choices are made after discovery.

## 8. Phased roadmap

| Phase | Scope | Exit criteria |
|---|---|---|
| 0. Discovery | Answer the follow-up questions, obtain a Fillout sample payload, map the Calendar setup, decide the ownership model, define scheduling rules | Signed-off scope and data model |
| 1. Core | Webhook intake, student, booking and session model, admin dashboard (requests, students, instructors, schedule), clash checks, Google Calendar sync, Sheets mirror, notifications, audit log, basic roles; optional quick win: instructor NFC cards with the verified page | Admins confirm a booking in one place and the Calendar fills itself, with no retyping during a parallel run |
| 2. Field operations | Instructor PWA, QR/NFC check-in and check-out with GPS stamp, skills checklist, student portal (OTP, QR pass, schedule, attendance, progress) | Attendance is visible in the dashboard for all sessions |
| 3. Insight and extras | Super admin analytics, public completion record, graduate keychains, referral and tracked marketing tags, optional availability-aware slot picker, retire the Calendar mirror if desired | Owner uses analytics for decisions |

**Rollout and migration:** import existing records (2019 onward; scope to confirm), run in parallel with the Google Calendar mirror, train admins and instructors, and cut over once there are no discrepancies for an agreed period.

## 9. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Adoption: admins and instructors are used to Google tools | One-way Calendar mirror, mobile-first PWA, training, parallel run |
| Calendar sync conflicts | The system is the source of truth; one-way by default; session ID stored on each event |
| Attendance gaming with shared QR screenshots | GPS stamp, session validation, dual confirmation, flagged manual overrides |
| Privacy exposure | Minimal public data, OTP login, role-based access, consent notice |
| Scope creep | Fixed phase scopes and change requests between phases |
| Fillout dependency or plan limits | Intake adapter so the form can be replaced later |
| Poor connectivity in provinces | PWA queues actions offline |
| Data migration quality | Agree the import scope, test with a sample first |

## 10. Open decisions

1. **Ownership model:** client-owned accounts and code handover, or a service hosted for the school. This affects support, liability and data-privacy roles.
2. **Calendar sync direction:** one-way or two-way.
3. **Intake:** keep Fillout, or later replace it with a native booking form showing live availability.
4. **Attendance:** must-have or nice-to-have, and what is captured (arrival, start, end).
5. **Public page contents.**

## 11. Follow-up questions

**A. Current tools and process**

1. Which tools and platforms hold the same student data today (Sheets, Calendar, email, Messenger), in what order does an admin touch them, and how many minutes does one booking take?
2. How many bookings per week, and how often are sessions rescheduled? (This is the baseline for measuring improvement.)
3. How do instructors receive details and report attendance today (Messenger, SMS, Calendar)? Android or iPhone, and how reliable is their data connection?

**B. Fillout and data**

4. Can we get the full field list, including hidden and conditional fields, and a sample submission or webhook payload? Does the plan support webhooks or the API?
5. Is a time captured or only a date? Is area a dropdown or derived from the address? Does the date picker block any dates?
6. When the booker differs from the student, whose email and mobile should receive portal access?
7. Where are the 2019 and later records (Sheets, Drive, chat), and should history be migrated?

**C. Google Calendar**

8. Is there one shared calendar, one per instructor, or one per area? Workspace or personal Gmail? Who views it?
9. What does an event contain today (title format, address, phone)?
10. Do admins drag events to reschedule? (This decides one-way or two-way sync.)
11. What does the Sheet hold, and which reports depend on it? Can it become an auto-synced mirror?

**D. Scheduling rules**

12. What are the working hours, sessions per instructor per day, and travel buffer? Can instructors serve more than one area?
13. For multi-session packages, are all dates set up front, and must they be consecutive?
14. For rental cars, is there one car per instructor? Is transmission tied to the instructor or the car?
15. What are the reschedule, cancellation and no-show rules, and who decides? What happens when an instructor cannot make it?
16. Which payment statuses should the system show (for example reservation verified, balance settled), and who sets them? Status only; no amounts.

**E. Attendance and tags**

17. What must be captured: arrival, start, end? Is it needed as evidence in disputes? What is the fallback if a student has no phone?
18. How many instructors are there, what is the turnover, and who covers lost or replacement cards?
19. Is the graduate keychain free for every graduate or an add-on? Is there interest in referral taps?
20. Does the school use brochures, booths or vehicle branding where tracked tags could go?

**F. Portal and access**

21. What may the public pages show (full name, initials, photo)? Is page 3 public or behind login?
22. Is there a formal curriculum or skills list for progress, and who maintains it?
23. Should credentials and reminders go by email, SMS or Messenger? Is there an SMS budget?
24. Who is the super admin, which fields are safe to edit, and which weekly reports does the owner want?

**G. Ownership and commercial**

25. Will the school own the code and accounts, or use a system hosted for them? Who holds the domain and database after launch?
26. Is ongoing support acceptable, and who carries the data-privacy responsibilities (controller and processor)?
