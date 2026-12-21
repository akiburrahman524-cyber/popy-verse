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
