# Phase 0 audit: A1 IELTS Life Skills

Date: 22 December 2026. Branch: `dev` (production untouched). Every line below comes from reading the source in this repo and from testing the live site, not from assumption.

## 1. What the project actually is

- Static site: `index.html` plus plain JavaScript. No framework, no build step, no bundler.
- Main code: `app.js` (708 lines, ~119 KB, contains every page as a `V.<name>` function and a hash router), `lessons.js` (the ten A1 lessons), `exam.js` (mock exam phases), `audio.js` (pronunciation playback), `i18n.js` (Bengali/English strings), `speak.js`, `welcome.js`, `emojimap.js`, `brand.js`, `prices.js`, `config.js`.
- Styles: `theme.css` (the design system added this week) and a legacy `style.css` still loaded for older components.
- Backend: Cloudflare Pages Functions in `functions/` — `auth/v1` (signup, token, logout), `rest/v1` (profiles, progress), `api/videos.js` (YouTube feed proxy). Database: Cloudflare D1, tables `users`, `profiles`, `progress`.
- Assets: 340 mp3 pronunciation clips in `audio/`, one hero photograph (CC BY-SA, credited), a welcome video, logo, fonts.
- Hosting: Cloudflare Pages, free tier. Production at a1ieltslifeskills.pages.dev, git-connected to `main`.

## 2. Persistence finding (section 15) — read this first

There are two stores, and they do not hold the same things.

| Store | What lives there | Survives logout? | Survives clearing browser data? | Crosses devices? |
|---|---|---|---|---|
| Cloudflare D1 (server) | Account (email, login name, display name, student code), password hash, and the `progress` rows (course, item, done, score, total) | Yes | Yes | Yes, when signed in |
| Browser localStorage key `popy` | `lessons` map, speaking flags `sp`, unlocked `unl`, mock result `mock`, streak `streak`, saved items `bm`, name, certificate id/date, listen index | Yes | No | No |

Consequences, stated plainly:
- Lesson completion and quiz scores sync to the server only for signed-in students, because `pull()`/`push()` copy `progress` rows. Sign out, clear site data, or switch device without signing in, and the local copy is gone.
- Saved items, streak, mock-exam result, certificate id and listening position exist only in localStorage. They do not follow the student to another device and they are lost if browser data is cleared. They are not "saved to the account" today.
- Nothing told the student when a save failed: `save(S)` swallows its exception, and the code that was meant to show a save status had no element to write into. A status chip now sits in the header when signed in and says "সেভ হয়েছে" or "সেভ হয়নি, ইন্টারনেট দেখুন".
- Theme and language do follow a signed-in student: they are stored in the same `progress` table as `pref` rows and restored on sign-in. Verified in two separate browser sessions on 22 December 2026: set dark and English in one, signed in fresh in another, both came back.
- There is no email verification, so an account is only as strong as its password.

This is the honest answer to section 15: accounts and lesson/quiz progress are server-backed; everything else is device-local. Making saved items, streak and mock history server-side is new backend work and needs its own approval before I touch the schema.

## 3. Audit table

Classification: Working / Partial / Not working / Missing / External.

### Section 1 and 2 — architecture, design system

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Static architecture | Working | None. No framework is needed for this size | Keep. Do not migrate to React | — |
| Design system | Partial | `theme.css` covers the new shell; `style.css` still styles older blocks, so spacing and radii drift between pages | Move remaining legacy rules into tokens, delete duplicates | Medium |
| Typography | Working | Noto Sans Bengali and Inter load from local `fonts/` | None | — |
| Light/dark | Partial | Dark is an inverted-colour layer over the light design, not a tuned palette. Photos and logo need exclusion rules | Keep the layer for now (owner has not asked for a conversion); fix any page where the inversion looks wrong | Low |
| Bengali/English switch | Working | None. The choice is stored locally and also pushed to the existing `progress` table as a `pref` row, then restored on sign-in | Nothing to build; verified across a fresh browser session | - |
| Loading / empty / error states | Partial | Most pages have no loading state; several list pages have no empty state; API failures show one generic line | Shared component for all three, applied module by module | High |

### Section 3 — navigation

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Desktop sidebar | Working | None after this week's fix | — | — |
| Phone bottom bar and drawer | Working | None | — | — |
| Route coverage | Working | 24 routes render; every internal link resolves (checked by crawling) | — | — |
| Active-page indicator | Working | — | — | — |
| "Topic Bank" vs "Topics" naming | Partial | Sidebar says টপিক, page title says টপিক ব্যাংক | Unify labels | Low |

### Section 4 — A1 course engine

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Ten A1 lessons present | Working | All ten exist with the titles the spec lists | — | — |
| Bengali explanation per lesson | Working | — | — | — |
| English sentences | Working | — | — | — |
| Pronunciation audio | Working | 340 mp3 clips plus browser speech for full sentences | — | — |
| Listening exercise inside a lesson | Partial | The lesson has recordings and questions, but no per-lesson listening score kept | Record listening attempts in the progress table | Medium |
| Speaking exercise inside a lesson | Partial | Records and replays in memory; nothing is kept after leaving the page | Keep last recording per lesson in localStorage with a delete control | High |
| Interactive quiz | Working | Scores correctly, saves to D1 when signed in | — | — |
| Completion tracking | Partial | "Lesson complete" is derived from quiz passed plus speaking done; the speaking half is local-only, so it can disagree across devices | Server-side completion rule, computed in one place | High |
| Resume unfinished lesson | Partial | Dashboard "continue" picks lesson 1 unfinished, not the last one visited | Store last-opened lesson and resume there | Medium |
| Content management by admin | Missing | No admin panel | Phase 5 work, see section 12 | High |

### Section 5 — A2 and B1

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| A2 section | Partial | A phrase list with audio, not a course. Labelled as practice, which is honest | Keep the label; add lessons later only with real content | Medium |
| B1 section | Missing content | A "coming soon" card only | Keep the honest label | — |
| Availability labels | Working | Available / in development / coming soon exist as tags | Make the labels consistent everywhere | Low |

### Section 6 — speaking practice

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Microphone permission | Working | Denial shows a short line, no recovery path | Explain how to re-enable, with a retry button | Medium |
| Start / stop recording | Working | MediaRecorder, chunks in memory | — | — |
| Pause / resume | Not working | No pause or resume control exists | Add pause/resume to the recorder | High |
| Elapsed timer | Partial | Timer exists on some screens only | One recorder component used everywhere | Medium |
| Replay | Working | In-memory blob plays back | — | — |
| Delete recording | Missing | Nothing to delete because nothing is kept | Store per-exercise recordings locally with delete | High |
| Recording history | Missing | — | Local list with date, exercise, delete | High |
| Speaking progress tracking | Partial | A per-lesson "spoken" flag, local only | Server-side with the completion rule | Medium |
| AI pronunciation feedback | External / deferred | Not built | Optional future service, needs owner approval and a free tier check | Low |

### Section 7 — listening practice

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Audio player | Working | Uses browser speech synthesis, not human recordings | Needs human audio or an honest label (currently labelled) | Medium |
| Play / pause / replay | Working | — | — | — |
| Playback speed | Partial | Slower button only on some screens | Add 0.75/1/1.25 to the shared player | Medium |
| Multiple-choice questions | Working | Three questions per set | Expand the set library | Medium |
| Automatic scoring | Working | — | — | — |
| Answer explanations | Missing | Shows correct answer, no explanation | Add a short explanation per question | High |
| Attempt history | Missing | Only the current index is stored | Store attempts locally, then server-side | Medium |
| Audio failure handling | Partial | No visible message if a clip fails | Shared player error state | Medium |

### Section 8 — mock examination

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Solo practice mode | Working | Full phase sequence with timers | — | — |
| Examiner mode | Partial | Only as "share a Jitsi room with another person"; no examiner-side script or scoring sheet | Add an examiner checklist screen; keep Jitsi for the call | High |
| Candidate mode | Partial | Same room mechanism, no candidate-specific flow | Add candidate flow with consent and recording | High |
| Instructions screen | Working | — | — | — |
| Timers | Working | — | — | — |
| Recording with consent | Missing | No consent step, no recording | Consent screen plus local recording | High |
| Examiner feedback | Missing | — | Structured feedback form, saved with the attempt | High |
| Results and retake | Working | Pass/fail with speaking and listening counts | — | — |
| Examination history | Partial | Only the latest attempt is kept (`S.mock` overwritten) | Keep a list of attempts | High |
| Third-party meeting integration | Working, unverified at scale | Jitsi `meet.jit.si` loads in an iframe; two-person call not tested with a real second person | Test with a real second participant; document limits | Medium |
| "Practice, not official" labelling | Partial | About page says it; the mock result screen does not | Add the line to the result screen | High |

### Section 9 — daily practice

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Daily sentence, topic, questions | Working | Deterministic by date | — | — |
| Listening inside daily practice | Partial | Reuses the listen sets without scoring | Reuse the shared listening component | Medium |
| Recording inside daily practice | Partial | Record and replay, nothing kept | Same recorder component as section 6 | Medium |
| Self-assessment | Partial | A single "done" button | Three quick self-ratings | Low |
| Repeat previous exercises | Missing | Only today's set | Date picker over the last seven days | Medium |
| Streak from real activity | Partial | Streak is stored locally and counts a manual "mark done" | Derive from activity timestamps, server-side when signed in | Medium |

### Section 10 — dashboard

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Welcome, continue, progress | Working | Continue picks the first unfinished lesson, not the last opened | Resume from last opened | Medium |
| Weekly activity chart | Working | Built from local activity only | Server-side when signed in | Medium |
| Recent quiz scores | Working | Reads `progress` rows | — | — |
| Speaking and listening history | Missing | No history exists to show | Depends on sections 6 and 7 | High |
| Saved vocabulary count | Partial | Reads local `bm` only | Depends on section 12 | Medium |
| Upcoming live practice | Missing | No scheduling exists | Show scheduled sessions once they exist; until then, honest empty state | Low |
| No fabricated numbers | Working | Every number comes from stored data; zero states show zero | — | — |

### Section 11 — topic bank

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Topic bank content | Working | Ten topic groups with questions | — | — |
| Bengali meaning | Working | Question Bengali text present | — | — |
| Pronunciation audio | Working | Per-question speaker button | — | — |
| Example answers | Missing | No model answers | Needs owner or teacher to supply, or I write them for review | High |
| Search and category filter | Missing | Flat list | Add search and category chips | Medium |
| Save a question | Partial | Bookmarks exist for vocab only | Extend saved items to questions | Medium |

### Section 12 — saved content

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Save vocabulary | Working | Local only | Move to server when approved | Medium |
| Save lessons | Missing | — | Add save control on lesson and course cards | Medium |
| Save questions | Missing | — | Add on topic and quiz items | Medium |
| Unsave | Working | Vocab only | Extend | Medium |
| Search saved | Missing | — | Add search box | Medium |
| Empty state | Working | Has an empty state | — | — |
| Persistence honesty | Partial | Nothing says saved items are device-only | Say it on the page | High |

### Section 13 — certificate

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Name, course, date on certificate | Working | — | — | — |
| Unique id | Partial | Derived from student code or a random string on the device; not stored server-side | Server-issued id | High |
| Eligibility check | Not working | The certificate page prints for anyone; no completion rule is enforced | Server-side eligibility endpoint | High |
| Verification URL | Missing | The id cannot be looked up | Verification page plus endpoint | High |
| PDF export | Partial | Browser print only | Client-side PDF generation, no new service | Medium |
| Non-official wording | Working | About page and footer disclaim affiliation | Also print it on the certificate itself | Medium |

### Section 11/16 — authentication and security

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Registration and login | Working | PBKDF2-SHA256, 100k iterations, per-user salt, HMAC token, server decides the owner | — | — |
| Logout | Working | Token version bump invalidates old tokens (tested) | — | — |
| Password reset | Missing | No endpoint, no email path | Needs an email sender: free option is Cloudflare Email Workers or Resend free tier; needs owner approval | High |
| Rate limiting | Missing | No limit on signup or login attempts | Free option: Cloudflare WAF rate-limit rules on the free plan, or a D1 counter | High |
| Input validation | Partial | Email format, password length, array caps, room-code regex | Tighten lengths and add per-field messages | Medium |
| Data isolation | Working | Every query is scoped by the token's user id | — | — |
| Admin permissions | Missing | `role` column exists, nothing enforces it | Phase 5 with the admin panel | High |
| Secrets in client | Working | No keys in client code | — | — |
| Recording consent | Missing | No consent step before recording | Consent line plus delete control | High |

### Section 12 — admin panel

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Any admin interface | Missing | Content lives in JS files; editing needs a code change and a deploy | Admin routes under `/admin`, role-gated, writing to D1 tables for courses, lessons, questions, media | High (Phase 5) |

### Section 14 — free platform policy

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| No paid content | **Violated in the UI** | The My Progress page renders a "আসন্ন পেইড কোর্স" (upcoming paid courses) block from `prices.js`, with ৳10,000–11,000 prices. No payment code exists, but it advertises paid courses on a free platform | Remove the block and `prices.js` from the page (ask first, per your rule) | **Critical** |
| No subscription or gateway | Working | None present | — | — |
| No locked lessons | Working | All ten lessons are open | — | — |
| External services | Two | Jitsi `meet.jit.si` (free public, no key), YouTube feed (free) | Documented below | — |

### Section 17, 18, 19, 20 — testing, QA, deployment, delivery

| Feature | Current status | Defect | Proposed fix | Priority |
|---|---|---|---|---|
| Responsive testing | Working | 320–2560, both themes, both languages, no sideways scroll (measured) | Keep re-running after each module | — |
| Automated tests | Partial | Scripted checks exist outside the repo (link crawl, width matrix, layout checks); no test runner in the repo | Commit a `tests/` folder with the scripts | Medium |
| Preview environment | Partial | `dev` branch pushed; Cloudflare built `https://dev.a1ieltslifeskills.pages.dev` and it serves the site. **Its API returns 500 (error 1101): the preview environment has no D1 binding and no `AUTH_SECRET`**, so login and progress do not work there yet | Add a D1 binding and `AUTH_SECRET` to the preview environment in the Cloudflare dashboard (free, same database, no new cost) | **Critical for the workflow** |
| Rollback | Working | Production tracks `main`; `dev` is separate; git history is intact | — | — |

## 4. What only the owner can supply

1. A2 structured lessons and B1 course content. I will not invent them.
2. Teacher review of the English in the ten lessons, the mock exam and the topic answers.
3. Human-recorded listening audio, or approval to keep the browser voice with its label.
4. Model answers for the topic bank, or approval for me to draft them for review.
5. A decision on the paid-course block: remove it (my recommendation, since the platform is free) or keep it as a notice.
6. Approval before any new D1 table (saved items, mock history, certificates, streaks) — schema change is backend work and needs the low-cost proposal you asked for.
7. Approval before adding an email sender for password reset.

## 5. External services and cost

| Service | Why | Free option | Limits | Privacy | Alternative |
|---|---|---|---|---|---|
| Cloudflare Pages + Functions | Hosting and API | Yes, current plan | 100k requests/day, 500 builds/month | Cloudflare processes requests | None as cheap |
| Cloudflare D1 | Accounts and progress | Yes | 5 GB storage, 5M row reads/day | Student email and progress stored | None free that is simpler |
| meet.jit.si | Live two-person practice | Yes, no key | Public server, quality varies with load | Audio and video go through Jitsi | Whereby free room (limits), or in-page WebRTC (no TURN, unreliable) |
| YouTube | Video classroom | Yes | Public channel only | YouTube cookies and analytics on embed | Self-hosted video, costs bandwidth |
| Email sender (if approved) | Password reset | Resend free tier 100/day, or Cloudflare Email Workers | Low daily cap | Sends to student address | Manual reset by an admin, no email |

No paid tier is needed for anything in Phase 1 to 4. Nothing here can generate a recurring charge without a new decision.

## 6. Do-not-build list, honoured

No framework migration, no new paid API, no AI speaking score, no paid video infrastructure, no subscription or gateway, no new database, no presenting A2 or B1 as complete. Nothing has been changed on production; `main` is untouched since the layout fix that was already approved.

## 7. Phase plan, in the owner's order

- Phase 0 (this document): audit, plus making the preview environment functional.
- Phase 1: shared components (buttons, cards, states), dashboard, navigation consistency, lesson page, theme and language persistence, repair of broken controls. Includes removing the paid-course block if approved.
- Phase 2: A1 engine — per-lesson listening and speaking capture, completion rule, resume, topic bank search and filters.
- Phase 3: practice and exams — recorder with pause/resume/delete/history, listening explanations and attempts, mock examiner and candidate modes with consent and feedback, attempt history.
- Phase 4: dashboard analytics, saved content across lessons/vocab/questions, streak from real activity, certificate eligibility and verification.
- Phase 5: admin panel, live practice hardening, optional teacher feedback.
- Phase 6: full QA, browser matrix, security, accessibility, performance, screenshots, final audit, owner approval.
