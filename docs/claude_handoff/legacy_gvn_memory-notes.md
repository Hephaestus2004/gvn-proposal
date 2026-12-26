<!-- LEGACY EXPORT | GVN SafeStart | source: saved memory file /areas/gvn-safestart-system.md | exported: 2026-12-26 | last updated in memory: 2026-11-08 -->

---
name: gvn-safestart-system
description: GVN SafeStart driving school system project - current booking flow, client pain points, requested student/instructor/admin portals, QR attendance, NFC cards
sources: [chat]
aliases: [gvn safestart, safestart driving school, driving school system, gvn system]
---

- [stated] client is GVN SafeStart driving school, established 2019; staff is 1 owner, 4 admins, multiple instructors per area; related print job: [[pvc-card-printing]]
- [stated] sells private driving lessons (own car or car rental with instructor's car), priced by area (Metro Manila, Rizal groups, Cavite, Laguna, Batangas, Bulacan, Pampanga, Tarlac) and package (Option 1, 1+, 2, 3); Tarlac has different hours and some options N/A
- [stated] current flow: book on website/socmed -> Fillout form -> PayMongo QR reservation fee -> payment screenshot form -> email-type application to owner -> owner sends details to admin -> admin validates schedule -> enroll, add to calendar, assign instructor -> instructor goes to student's location -> balance settled before/after sessions (repayment split per package is unconfirmed with owner)
- [stated] pain points: system not streamlined; availability/date/instructor checked manually; last-minute reschedule is hard because everything is stacked together; admin copy-pastes student info one by one into Google/Calendar; no tool to see instructor arrival or student time in/out (reported manually to admin); no single custom tool; more pain points still to be reported
- [stated] not pain points: website landing page, payment and client info Fillout, PayMongo security
- [stated] client wants: student portal (info, course progress, past progress, attendance) with QR code, profile URL and PIN sent as a PDF; public profile page structure (page 1 public info, page 2 behind PIN with QR/course/instructor/schedule, page 3 other info and past courses); NFC card or keychain for students at course end; instructor NFC business card plus instructor portal (time in/out students, schedule); admin dashboard (general, request, student, instructor, schedule); super admin (analytics, logs, edit records)
- [stated] wants me to be critical, identify the client's real problem, judge whether the requested features are enough, and give recommendations
- [stated] scope: no say over instructor pay and doesn't want to handle payments as their admin; only a Fillout webhook, and humans still verify payments
- [stated] wants NFC/QR integrated into the solution wherever possible, since NFC/QR is their own business and the client would buy those items from them
- [stated] correction: the Fillout form already captures the student's schedule and full name; some fields are hidden unless triggered
- [stated] correction: the client's current system is already systemized and admins handle everything; the real problem is data redundancy across multiple tools/platforms needing copy-paste, especially Google Calendar
- [stated] client also wants a system they own: one streamlined system containing the calendar and everything above, with the portals branching off it
