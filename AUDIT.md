# A1 IELTS Life Skills — build and test record

Live: https://a1ieltslifeskills.pages.dev (old address https://popyverse.pages.dev still serves the same site)
Repo: https://github.com/akiburrahman524-cyber/popy-verse

## What exists

| Page | Route | State |
|---|---|---|
| Home | `#/` | working, old-style landing |
| Dashboard | `#/dashboard` | new, sidebar shell, hero photograph, ring, weekly chart, quiz results, goals, speaking/listening, live card |
| My courses | `#/courses` | new, A1 10 lessons with per-lesson quiz/speaking state, A2 practice-only, B1 marked not written |
| Quiz centre | `#/quiz` | new, per-lesson quiz status and best score |
| Results | `#/results` | new, per-lesson table, averages, weekly chart |
| Study planner | `#/planner` | new, daily goal saved locally, 7-day activity |
| Vocabulary bank | `#/vocab` | new, every lesson phrase, search, listen, bookmark |
| Bookmarks | `#/bookmarks` | new, saved phrases |
| Profile | `#/profile` | new, student code, theme, language, logout |
| Help centre | `#/help` | new, FAQ |
| Video classroom | `#/classroom` | new, reads the YouTube channel feed server-side; player, empty and offline states |
| Live practice | `#/session/:id` | new, own camera, partner tile with Jitsi room, topic card, timer, mic/camera/link/leave |
| Lesson | `#/lesson/:id` | existing, in the shell |
| Exam guide, topics, daily practice, mock test, certificate, A1, A2 | as named | existing, in the shell |
| Login / sign-up | `#/login`, `#/login/new` | working on Cloudflare D1 |

## Accounts and progress

- Cloudflare Pages Functions + D1 (`users`, `profiles`, `progress`), PBKDF2 100k (the Workers ceiling), HMAC session tokens.
- Verified live: sign-up, login, progress save (201), progress restore after logout/login, wrong password rejected, old token rejected after logout.

## Test record

| What | Coverage | Result |
|---|---|---|
| Route integrity | every internal link reachable from home, 18 routes | all render real content, no dead links |
| Width matrix, dashboard/lesson/classroom | 11 widths (320–2560) × portrait and landscape | 0 sideways scroll |
| Dark and English sweep | 6 routes × 4 widths × 2 themes × 2 languages (96 combinations) | 0 sideways scroll |
| Bottom bar trapping | longest pages at 320 and 390, scrolled to bottom | 0 trapped after padding fix |
| Motion | route change to first frame: 36 ms normal, 13–15 ms at 6× CPU throttle | animations capped at 240 ms, reduced-motion honoured |
| Interactions | bookmark save/persist, vocab search, planner goal, FAQ, quiz submit, camera start, mic toggle, Jitsi room load, timer | all pass |
| Video classroom | feed read from the channel, grid, in-page player, empty and offline states | player verified with a stubbed feed; channel has no public video yet |
| Full-height shell | 10 routes x 4 viewports (1440x900, 1920x1080, 2560x1440, 390x844) | sidebar spans the viewport on every route that has one; footer never overlaps content (worst case 0px gap); footer clears the phone bottom bar by 10px |
| Tap targets | 4 routes x 4 widths x light/dark, 32 combinations | buttons and breadcrumbs at least 44px after the fix; only inline text links stay smaller |

## Known gaps (honest)

1. B1 has no course content. It is a "coming soon" card only.
2. A2 is a phrase list, not a course.
3. Listening progress on the dashboard comes only from the mock test; there is no separate listening tracker yet.
4. No password reset. The help page says so.
5. Lesson, quiz, guide and mock content has not been checked by a teacher; the About page says so.
6. Live practice needs a second person to join the room; nothing simulates a partner.
7. The video classroom shows its empty state until the channel publishes.
8. Dark mode is still built on an inverted-colour layer for the older pages rather than a full dark token set.
9. The home page is still the old-style landing; only the app pages have the new shell.
10. Dark mode is an inverted-colour layer, so photographs and the logo invert back to normal only where a rule excludes them. It is readable everywhere but not a hand-tuned dark palette.
11. Listening practice audio is the browser's own speech voice, not human recordings.
12. There is no separate listening progress tracker; the dashboard number still comes from the mock test.

## Image credit

Hero photograph: Diliff (David Iliff), CC BY-SA 2.5, via Wikimedia Commons. See `CREDITS.md`.
