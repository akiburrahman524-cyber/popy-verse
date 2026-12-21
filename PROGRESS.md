# Progress

Last updated: 22 December 2026, 04:35 (+08).

## Where the project stands

- Production: https://a1ieltslifeskills.pages.dev, built from `main`. **Frozen.** Nothing new goes there without the owner's approval.
- Preview: https://dev.a1ieltslifeskills.pages.dev, built from `dev`. Serves the site; its API returns 500 because the preview environment has no D1 binding and no AUTH_SECRET yet.
- Standing brief: the owner's 20-section production specification (free platform, no paid anything, audit first, preview then approval). The earlier redesign brief is complete and superseded.

## Done

- Rename to A1 IELTS Life Skills, design system in `theme.css`, app shell, dashboard, 27 pages, video classroom, live session, listening practice.
- Accounts and progress on Cloudflare D1 (tested end to end).
- Layout verified at 1440/1920/2560/390: sidebar full height, footer below content, nothing under the phone bottom bar.
- Width matrix 320–2560, both themes, both languages: no sideways scroll.
- Tap targets 44px on buttons, breadcrumbs and level tabs.
- Phase 0 audit: `AUDIT-PHASE0.md`.

## Phase 1 batch (dev branch, not on production)

- Shared speaking recorder (`recorder.js`): start, pause, resume, stop, replay, delete, elapsed timer, and a take history kept in IndexedDB, on lesson pages, the mock exam and speaking practice.
- Shared loading / empty / error components (`stateBox`, `stateLoading`, `stateEmpty`, `stateError`) used by the video classroom, saved items and other list pages.
- Sidebar now carries every module the spec lists (dashboard, courses, topic bank, practice, speaking, listening, quiz, mock, classroom, live practice, results, saved, certificate, settings, help) and scrolls; labels match the page titles; two missing emoji icons added.
- Dashboard "continue learning" resumes the last opened unfinished lesson, not the first unfinished one.
- Dashboard notification bell now opens a panel built from the student's real state (pending lesson, mock not taken, nothing saved, practice due) instead of doing nothing.
- Design system: 40 style.css rules that theme.css fully redefined were deleted, so there is one source for those components.
- Tap targets: small buttons, breadcrumbs and level tabs at 44px.

## Checkout (test mode), built and held

- `functions/api/_payments.js`: one provider interface (`create`, `verify`, `id`) with a working `test` provider and a written but disabled `sslcommerz` adapter that reads its keys from env and refuses to run without them. `PAY_PROVIDER` selects one.
- `functions/api/checkout/[[path]].js`: `create`, `callback`, `status`, `orders`, and a local test gateway page. Orders are scoped to the signed-in user; a paid callback enrolls the course; a failed or canceled callback leaves the account untouched.
- `functions/api/_store.js`: order store behind one interface, `memory` for test mode and `d1` for the real tables.
- `db/migrations/002_orders.sql`: orders and enrollments tables. **Written, not applied. Waiting for approval.**
- Frontend: `#/buy` purchase page with test-mode banner, order status and receipt; receipts block on the dashboard; `prices.js` now ৳ ১৫,০০০ in Bangla numerals with a purchase link.
- Verified on the dev preview: bad signature on the test gateway returns 400, unauthenticated create returns 401, the purchase page renders at 390 with no sideways scroll and no console errors. End-to-end purchase cannot run until the preview environment has the D1 binding, because sign-in needs the database.

## Next, in the owner's order

1. Make the preview environment functional (D1 binding + AUTH_SECRET for preview). Waiting on the parent to say who does it.
2. Phase 1: shared components, dashboard, navigation, lesson page, theme and language persistence, broken-control repair. First item if approved: remove the paid-course block (`prices.js`).
3. Phase 2: A1 engine. Phase 3: practice and exams. Phase 4: analytics, saved content, certificate eligibility. Phase 5: admin panel. Phase 6: QA and approval.

## Open decisions

- Remove the paid-course block on My Progress (recommended).
- Any new D1 tables for saved items, mock history, streak, certificates.
- An email sender for password reset.
- A2/B1 content, teacher review, human listening audio, topic model answers: owner-supplied.

## Rules in force

Never fabricate progress, scores or certificates. No paid service. No framework migration. Do not present A2 or B1 as complete. Keep the IELTS no-affiliation line visible.
