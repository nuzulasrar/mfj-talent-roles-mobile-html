# MYFutureJobs Caseworker – Talent & Counselling (mobile demo)

A clickable phone mock-up of the caseworker **mobile app** for Talent and Counselling. It follows the Figma file *MYFutureJobs 2.0 – ITMAX › CASEWORKER › MFJ 2.0 - Mobile › Talent & Counsellor* and the flows in *MFJ2_Talent_Counselling_Flowcharts.docx* (SRS-TA-001 to TA-005, SRS-CO-001 to CO-004).

It is plain HTML, CSS and JavaScript. There is no build step and no server.

## How to run

Double-click `index.html`. It opens in your web browser.

- On a computer, the app shows inside a phone frame, with a list of demo accounts beside it.
- On a phone, it fills the screen.
- No installation or internet connection is needed. Keep the `assets` folder next to `index.html`.
- Demo data is saved in the browser. To start over, open **Profile** and choose **Reset demo data**.
- Upcoming appointments and slots are dated from today, so the counsellor screens always show the next few days.

## Demo accounts

Sign in from **Demo accounts** on the sign-in screen, or from the list beside the phone. No real password is needed.

| Account | Role | What to try |
| --- | --- | --- |
| Aina binti Kassim | TA (Talent State, Selangor) | Talent Acquisition dashboard & Event Calendar, Event & Create Event, Register Engagement (with AI Suggested Industry Demand & audience journey), TA Referral Records, Case Management Referrals (Review Case & Find Job sheets), Talent Match Hub, Talent Uploads, Talent Reports |
| Faizal bin Omar | TA (Talent HQ, All states) | Same permissions as a state TA with national scope across all states in Talent Match Hub, Events, Engagements, and Talent Reports |
| Rohana binti Ismail | TA Supervisor in Talent and Counselling | Choose a department. Talent: dashboard, Register Engagement, Case Management Referrals, Talent Match Hub (including Recommend Vacancy & Plan Acquisition), approve/reject uploads, Talent Reports. Counselling: appointments by day, reassign, cases, reviews, Counselling Reports |
| Puan Sharifah binti Alwi | Counsellor | Accept or decline a booking request, manage an appointment (session result, reschedule, online meeting, no-show), add an action with an event invitation, close a case, export the report, interactive slot calendar, Counselling Reports |
| Encik Daniel Raj | Counsellor | Has today’s appointment that the supervisor can reassign, interactive slot calendar, Counselling Reports |
| Hasnah binti Yusuf | Caseworker | Refer a jobseeker to counselling, see EIS counselling results |

A full run: as Rohana (Talent), approve **UP-2026-00019** (3 new talent, 1 already talent, 1 already a jobseeker), then as Aina see the new talent and the alert. As Puan Sharifah, record a session result for **Wong Mei Yee** (EIS), then as Hasnah see it in EIS counselling results.

## How the mobile app differs from the web

- Bottom navigation (Home, Work basket, Alerts, Profile) instead of a sidebar. The work basket changes by role: the TA dashboard, uploads to approve, booking requests and cases, appointments by day, or jobseekers to refer.
- Actions open as sheets from the bottom of the screen.
- One sign-in for officers who work in two departments, with **Switch department** in the profile.
- Uploading a talent file stays on the web; the app follows each upload.
- The Administrator gives roles, creates counsellors and sets the limits on the web only. Jobseekers book, update their actions and rate the counsellor in the jobseeker app.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | Page shell and phone frame |
| `assets/app.css` | Styles |
| `assets/data.js` | Demo users, talent, uploads, engagements, bookings and cases |
| `assets/app.js` | Screens, rules and actions |
| `assets/vendor/qrcode.min.js` | QR code library ([node-qrcode](https://github.com/soldair/node-qrcode) 1.5.4, MIT), bundled for browsers |
| `assets/fonts/` | Plus Jakarta Sans (SIL Open Font License, see `OFL.txt`) |
