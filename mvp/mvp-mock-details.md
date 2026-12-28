# GVN SafeStart MVP Mock Details

## Purpose

Mock the smallest operational workflow that reduces duplicate booking coordination without replacing the current intake form, PayMongo, Google Calendar, or Sheets.

## MVP boundary

### Included

- Admin request queue
- Student and booker records
- Booking and per-session records
- Manual payment-status recording
- Instructor eligibility suggestions
- Clash detection
- Manual assignment and confirmation
- Reschedule workflow
- Audit timeline
- Calendar and Sheets mirror placeholders

### Excluded

- Payment processing or payment accounting
- PayMongo replacement
- Payroll or instructor pay
- Public student profiles
- Student portal
- QR/NFC attendance
- Automated availability promises
- Automatic payment approval
- Production intake integration

## Mock assumptions

- Intake provider: TBC; use a neutral “Booking form” source.
- Payment: status only: `Not verified`, `Reservation verified`, `Full payment verified`, `Balance settled`.
- Booking submission is a request, not a confirmed slot.
- Admin approval is required before confirmation.
- Rates, areas, packages, and policies are editable mock data.
- Calendar and Sheets are represented as outbound mirror status cards.

## Primary workflow

```text
Booking request
  -> Admin reviews details
  -> Payment status recorded
  -> Eligible instructors suggested
  -> Clash warnings checked
  -> Admin assigns instructor and confirms
  -> Calendar/Sheets mirror marked ready
  -> Customer notification marked queued
```

## Mock screens

### 1. Dashboard

- New requests count
- Awaiting payment verification count
- Upcoming sessions
- Reschedule requests
- Sync exceptions
- Recent audit events

### 2. Request queue

Columns:

- Request ID
- Submitted date
- Student
- Booker
- Area
- Package
- Requested schedule
- Payment status
- Request status
- Assigned admin
- Actions

Filters:

- New
- Needs review
- Payment pending
- Scheduling conflict
- Ready to confirm
- Confirmed
- Reschedule requested

### 3. Request detail

Sections:

- Request state banner: `Request received`, `Needs review`, `Ready to confirm`, or `Confirmed`
- Student and booker contact details
- Pickup location
- Vehicle and transmission
- License/permit status
- Package and requested schedule
- Payment status and proof reference placeholder
- Instructor suggestions
- Conflict warnings
- Notification preview
- Audit timeline

Primary actions:

- Mark payment status
- Request clarification
- Assign instructor
- Confirm request
- Reschedule session
- Cancel request

### 4. Schedule board

- Day and week views
- Session cards by instructor
- Area and status filters
- Overlap warning
- Travel-buffer warning
- Session detail drawer
- Reschedule action

### 5. Instructor eligibility panel

Show each candidate with:

- Instructor name
- Matching area
- Transmission match
- Vehicle arrangement match
- Availability result
- Overlap result
- Travel-buffer result
- Eligibility status: `Eligible`, `Review`, or `Unavailable`

The panel recommends; the admin makes the final assignment.

### 6. Student record

- Student identity
- Booker relationship
- Contact details
- Booking history
- Upcoming sessions
- Notes with restricted visibility marker
- Audit history

### 7. Settings mock

- Areas and municipalities
- Packages and durations
- Editable pricing rules
- Instructor capabilities
- Status values
- Notification templates
- Mirror configuration placeholders

## Mock statuses

### Intake

`Received` -> `Needs review` -> `Accepted` or `Rejected`

### Booking

`Requested` -> `Validated` -> `Confirmed` -> `Active` -> `Completed`

Alternative exits: `Cancelled`, `No-show`

### Session

`Draft` -> `Scheduled` -> `In progress` -> `Completed`

Alternative states: `Rescheduled`, `Cancelled`, `No-show`, `Exception`

## Sample mock records

### Request R-1001

- Student: Maria Santos
- Booker: Maria Santos
- Area: Metro Manila
- Package: O1 — 5 hours
- Vehicle: Own car
- Transmission: Automatic
- Requested schedule: 2027-01-08, morning
- Payment status: Reservation verified
- Status: Ready to confirm

### Request R-1002

- Student: Paolo Reyes
- Booker: Ana Reyes
- Area: Rizal
- Package: O1+
- Vehicle: Rental
- Transmission: Manual
- Requested schedule: 2027-01-10, afternoon
- Payment status: Not verified
- Status: Needs review

### Instructor I-001

- Name: Instructor A
- Areas: Metro Manila, Rizal
- Transmission: Automatic, Manual
- Vehicle: Own-car support
- Availability: Mock schedule loaded
- Status: Active

### Instructor I-002

- Name: Instructor B
- Areas: Metro Manila
- Transmission: Automatic
- Vehicle: Rental support
- Availability: Conflict on 2027-01-08 morning
- Status: Active

## Acceptance checks for the mock

- Admin can identify a new request without retyping its details.
- Admin can distinguish booker from student.
- Admin can record payment status without entering payment amounts.
- Admin can see instructor eligibility and conflict warnings.
- Admin cannot confirm a request without an assigned instructor and approved schedule.
- Rescheduling updates the session, mirror status, notification preview, and audit timeline.
- Every status change shows actor, timestamp, previous status, next status, and reason.
- The interface never labels a submitted request as confirmed before admin approval.

## Running the mock

Serve `mvp/` locally with `python -m http.server 4173 --bind 127.0.0.1` from that directory. Open `http://127.0.0.1:4173/`. Use fictional details only. Records and theme persist in this browser; Settings > Reset mock data restores the sample records. This is not authenticated or shared storage.

Try R-1002: record reservation verification, review Instructor C's overlap, choose an eligible instructor for both sessions and approve. Open a session to change its date with a reason, inspect the mock message and audit timeline, simulate sync and complete the lesson. The sample schedule starts in January 2027. All rates, availability and policies remain mock/TBC.

## Client walkthrough: dispatch and changes

Use a fresh browser profile with fictional records. All times are Philippine time.

1. In Requests, find R-1002. Save Reservation verified. Try Instructor C for both sessions to demonstrate the overlap before moving R-1008. Choose Instructor D for both, confirm, then move the first session to January 20 with a reason. Check the notification preview, audit entry and simulated sync.
2. In Schedule, select Instructor C and January 10. R-1008 still occupies its slot despite the change request. Use Reschedule, choose January 22 and record a reason. Close the drawer and jump to January 22 to verify the move. Switch to Week and clear the filters to compare the other instructors.
3. Ask the dispatcher which travel buffers, pickup details, substitution rules and approval steps match actual practice. Record exceptions before treating the demo settings as policy. A zero count means no matching sessions, not guaranteed instructor availability.
