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
- Manual route (the one that will be used): `POST /api/checkout/mark-paid`, admin-only and checked on the server, records `marked_by` and `marked_at`, idempotent, and grants access through the same function the provider callback uses. `GET /api/checkout/all-orders` for the admin list. Payment details live in `functions/api/_payconfig.js` or a `PAY_CONFIG` env var, never hard-coded in the page. `#/admin` lists orders with a mark-paid button; `#/course/a1-live` asks the server for entitlements before showing anything.
- Proven locally against a local D1 with the migration applied to that local database only (wrangler pages dev, PAY_PROVIDER=test, PAY_STORE=d1): order created, gateway page served, entitlements empty before payment, paid callback grants access, receipt lists the paid order, a second student has no entitlement and cannot read the first student's order (404), failed and canceled callbacks leave the student with nothing, a forged signature is rejected (400), mark-paid is 403 for a student and succeeds for an admin with the actor recorded, and marking twice does not double-enroll.
- Verified on the dev preview: the gated course page shows the locked state to a visitor without a purchase, and the admin page refuses a non-admin. The purchase page renders at 390 with no sideways scroll.
- The migration `db/migrations/002_orders.sql` is still unapplied to the real D1; the preview still needs its binding.

## Phase 2/3 pieces that need no decision (dev)

- Topic bank: search box, category chips derived from the ten topics, an honest empty state when a search finds nothing, and a save button on every question. Saved questions appear on the saved page with their speaker button.
- Listening practice: after submitting, each question now shows the correct option, whether the student got it, and the sentence from the recording that carries the answer, quoted from the script.
- Mock exam: the result panel now says plainly that this is a practice exam and not an official IELTS result, and each finished attempt is added to a device-local history (last ten, with role, speaking and listening marks) shown on the Results page with an empty state when there is none.
- Verified locally at 390: ten topic cards, eleven chips, search narrows to one, chip plus search shows the empty state, saving a question lands on the saved page, three listening explanations render with the quoted sentence. No console errors.

## Video slots (dev, waiting on video ids)

- `videos.js` holds one entry per slot: `lesson-1` to `lesson-10`, `speak-1` to `speak-10`, and `mock-a1`. An entry is `{ id, title, minutes }`; an empty id means the video is still being made.
- Placement: lesson pages get the slot between the lesson header and the four-step nav (first thing under the title, capped at 760px, 16:9). Speaking practice gets one at the top of the exercise, above the examiner's question. The mock landing page gets one above the three role cards.
- Deliberately no slot inside listening practice (it is an audio task and a video would compete with the audio), and none in daily practice or the topic bank (short-burst practice). No site tour video; the owner asked for lesson and practice videos.
- Behaviour: click to load, so nothing is fetched from YouTube until play; poster is the video's own thumbnail with a duration badge; embed by id only, so a public, unlisted or scheduled video all work once it is playable. Without an id the slot says "ভিডিও তৈরি হচ্ছে" with the lesson title and a line telling the student to carry on with the text and audio.
- Tested at 320, 390, 768 and 1440: aspect ratio 0.56 at every width, zero sideways scroll, the first lesson section always starts below the slot. Click-to-load verified with a temporary id: poster and duration render, play swaps in a youtube-nocookie iframe, lesson text stays. Mock landing slot verified at 320, 390 and 1440 above the three role cards. No console errors.
- Status: lesson 1 (waMYG9S7atk) and lesson 2 (i6yN1DUCx80) are wired, both unlisted. Verified locally at 390: poster loads from the video's own thumbnail, pressing play loads a youtube-nocookie iframe with the right id, the lesson text stays underneath, no sideways scroll. Lesson 2 sits behind the lesson-1 quiz lock by design, so its video appears once that lesson is unlocked.
- Final ids, both unlisted: lesson 1 CQRKfPvmBX0 (2:46), lesson 2 5-P09Fl0qQA (2:43). Earlier ids (waMYG9S7atk, PUihAx4n1aM for lesson 1; i6yN1DUCx80 for lesson 2, which YouTube deleted) are replaced in `videos.js` alone. Posters verified loading for both new ids, duration badges read 2:46 and 2:43, and pressing play loads youtube-nocookie with the matching id.
- Captions: the Bangla SRT sidecars cannot be attached to an embedded YouTube player from the page. They belong on the video in YouTube Studio (Subtitles, then upload the file), after which every viewer and every embed gets them. A page-side overlay would need our own player using the YouTube IFrame API with a timed-text renderer, which is a real piece of work and worse on mobile.
- Video slot supports an optional `length` ("2:46") for the badge, so a runtime that is not whole minutes displays exactly. Lesson 2 stays on i6yN1DUCx80 until its remake.
- Locked lesson pages now name the lesson that unlocks them ("পাঠ ২ (About Me) এর কুইজ ও বলার প্র্যাকটিস শেষ হলে এই পাঠটি নিজে খুলবে") instead of only describing the rule in general terms. The lock itself is unchanged.
- Every other slot (lessons 3 to 10, speaking practice 1 to 10, mock landing) is still waiting for an id and says "ভিডিও তৈরি হচ্ছে".

## Performance and accessibility pass (dev)

- `_headers` added for Cloudflare Pages: fonts, emoji and audio cached for a year as immutable, images for 30 days, CSS and JS for five minutes, API responses never cached, plus `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` and a `Permissions-Policy` that allows camera and microphone only for this site.
- Fonts: the seven TTF faces are converted to WOFF2 and served first, with the TTF kept as a fallback for old browsers. Measured on the dashboard at 390: the six faces that page uses were 2,114KB of TTF. They are now 481KB as full WOFF2, and 201KB after subsetting each face to the ranges the site actually uses (Latin-1 and Extended-A, punctuation and currency for the Latin faces; the Bengali block plus punctuation for the Bengali faces), keeping all OpenType shaping features. Verified visually: the Bengali lesson page and dashboard render exactly as before, no missing glyphs. Verified that Chrome fetches the WOFF2 files, that the Bengali heading and Latin text render in the right faces, and that the page looks unchanged.
- Images: the hero art now serves WebP with the JPEG as fallback via `image-set`, and the header logo uses a 128px copy instead of the 115KB original. Sizes: hero 472KB to 155KB (-67%), phone hero 171KB to 89KB (-48%), logo 115KB to 35KB (-70%). Verified in Chrome that the WebP is the file actually used at both widths and that the hero still renders (screenshot checked).
- Keyboard: tab order is sane and every focused element shows the amber focus ring. One real defect found and fixed: the phone drawer could be opened with the keyboard but not closed with it. Escape now closes it and returns focus to the menu button, the scrim closes it too, and opening it moves focus to the first navigation link.
- Accessibility sweep across thirteen pages at 390: no button without an accessible name, no image without alt text, exactly one h1 per page, the skip link present everywhere. The one real finding was the login form: its labels were not associated with their inputs, so a screen reader read the fields as unnamed. All three labels now point at their fields.

## Saved content and repeatable practice (dev)

- Saved content now covers lessons as well as vocabulary and questions: a save button on the lesson page (with aria-pressed and a "সেভ করা আছে" state), and the Saved page links a saved lesson straight back to it. Verified at 390: save toggles, survives a reload, the Saved page lists it with the lesson number, and clicking it opens the lesson.
- Daily practice can be repeated: seven day chips above the first panel (today back to six days ago). Picking a day re-seeds the sentence, topic and listening set for that date and the heading shows the date. Verified: today's sentence and the one from two days ago differ, the active chip follows the choice, no console errors.
- Both are device-local, like the rest of the saved data, and the Saved page says so.

## Regression sweep on the preview (22 Dec, 08:23)

- 31 routes at 390 and 1440, 62 checks: zero issues. Every route renders exactly one h1 with real content, zero sideways scroll, zero JavaScript errors, zero console errors (other than expected resource 404s on the preview, which has no database).
- Speaking recorder re-checked on the preview after the lesson page changes: mounts, records, pauses ("চালিয়ে যান"), stops, saves one take, and the new save-lesson button is present beside it.

## English coverage (dev, 22 Dec)

The English switch was translating only part of the interface: on the pages built this week, English mode still showed 30 to 57 per cent Bengali. I measured the Bengali character share of the visible text on every page in English mode, then added 175 dictionary entries for the missing interface strings.

Before and after, Bengali share of visible text in English mode:
- dashboard 57% to 0, classroom 40% to 0, results 41% to 0, help 40% to 0, quiz 37% to 0, bookmarks 32% to 0, profile 29% to 0, certificate 15% to 0, listening 25% to 0, buy 44% to 11, home 40% to 4.

What is left is content, not interface, and it is deliberate:
- Lesson pages keep their Bengali explanations (that is the teaching method) and the mock exam keeps its Bengali examiner prompts.
- The purchase page's payment instructions come from `functions/api/_payconfig.js`, which the owner fills in.
- The footer's affiliation disclaimer is written in both languages by design.
Translating those is content work that needs the owner's or a teacher's eye, not string substitution.

The dictionary itself already says its English lines are drafts for teacher review, and these are no different.

## Dashboard layout bug (found while checking English)

The weekly activity note was inside the chart's flex container, so it was laid out as a squeezed column beside the bars: one word per line in English, three cramped lines in Bengali. The chart block now closes before the note. Verified at 1440 in both languages: the note is full width under the chart, and the second row of cards (Today's goal, Speaking, Listening, Next live practice) is fully visible at 1440x900 instead of being pushed below the fold.

## Mock exam verified end to end (22 Dec)

Earlier I reported that I could not drive the mock exam to its result screen. That gap is closed. Driven on the preview at 390: solo role chosen, four phases stepped through (the listening phase needs every answer plus "উত্তর দেখুন" before it will advance, which is why my first attempts stalled), and the result panel rendered. The result panel leads with the practice-not-official line before the score, and the attempt was written to the device history. The Results page then showed that attempt as one row with the date, role, speaking and listening marks and the fail state. Zero console errors.

## Certificate print and ID (22 Dec)

- The certificate carried the old POPY Verse prefix: every id began "PV-A1-". That is a brand leak from the rename, and it is now "A1LS-" plus the student code or a random suffix.
- Printing the certificate also printed the site's header and phone bottom bar, because only the intro heading was marked not-for-print. A print stylesheet now hides the header, sidebar, bottom bar, footer, save line and video slots, and sets A4 with a 12mm margin.
- Verified by rendering the PDF from the print media type: exactly one A4 page, no site chrome, the certificate fills the page, the id reads A1LS-M3HNKX, and the affiliation disclaimer is on the certificate itself.
- Eligibility is still decided in the browser. Moving it to the server is in the audit as a High item and needs the same schema approval as the rest.

## Functional test batch on the preview (22 Dec, 10:56)

- Quiz: five questions answered and submitted on lesson 1; result "3/5 (60%), pass mark 70%", and the lesson entry was written to progress.
- Vocabulary search: typing "water" narrowed the list to one sentence and the counter updated.
- Study planner: the per-day select has three options; choosing 3 saved `goal.perDay = 3`.
- Mock exam examiner role: starts and reaches the phase screen.
- Speaking practice with speech recognition forced off (the browser has none): the page says so plainly, offers "আমি বলেছি, মডেল দেখান", and after pressing it shows the model answer while stating that a self-declared answer is not counted in the score. That is the honest behaviour we want, verified rather than assumed.
- Zero console errors across the batch.


## Weekly chart was broken, now fixed (22 Dec, 11:30)

Found while checking the results page: the dashboard's weekly activity chart was
rendering its seven bars squeezed into 48px and its day labels beside the bars
instead of under them. `.chart` is a flex row, so the bar row and the label row
were laid out as two columns. My earlier note-width fix verified the note, not
the bars, and I reported it as fixed. That was wrong: the bars were broken at
both 390 and 1440.

- One shared `weekChart()` now builds the chart for the dashboard and the results
  page: bars on top, day labels in their own row underneath, dashed stubs for
  zero days, and a total or an honest empty line.
- The chart wrapper is a block, not a flex row, so this cannot come back.
- The dashboard card is only ~230px wide on desktop, so its labels use short
  forms (র সো ম বু বৃ শু শ) with the full day name in the title and the whole
  week spelled out in the bars' aria-label. The results page has room for full
  names.
- The dashboard's week select had one option and did nothing. It now switches
  between this week and last week, and last week says plainly that it has no
  activity rather than showing this week's numbers.
- Results page chart was the old markup: bars with labels inside the column and
  zero days drawn as a 4px teal stub. It uses the shared chart now.
- Study planner at 320: seven day cells were 28 to 38px wide and the Bengali day
  names were clipped. Below 430px it is a four-column grid, two rows, 58px cells,
  nothing clipped.
- Profile shows an "অর্ডার অ্যাডমিন" link for accounts whose role is admin. The
  server still checks the role on every admin request; the link only saves typing
  the URL.

Verified at 390 and 1440 on a local server with a seeded week of activity: bars
24/72/4/48/4/4/96px for 1/3/0/2/0/0/4 activities, no label overflow, no sideways
scroll, zero console errors. Planner checked at 320. Then re-checked on the
preview deployment.

## Result and quiz tables on a phone (22 Dec, 11:39)

The results table showed only its first column at 320. The cause was an older
phone rule that set `display:block` on the table itself so it could scroll: with
the table no longer laid out as a table, every column after the first was pushed
out of view and the numbers were unreachable. The quiz centre table had the same
rule and lost four of its five columns.

- Tables are now wrapped in a scroll container when the page renders, and a
  table that still does not fit scrolls inside its panel instead of the page
  scrolling sideways.
- The phone rule no longer changes the table's display and no longer forces
  every cell onto one line, so text wraps and the results table fits at 320:
  all four columns visible, no sideways scroll. The quiz table is 380px of
  content in 262px, so it scrolls, which is the honest option for five columns.
- Checked at 320, 390 and 1440: no clipped tables on results, no page-level
  sideways scroll anywhere.

## Broken CSS block and tap targets (22 Dec, 12:00)

While measuring tap targets I found that a block of style.css had been mangled,
by my own style-dedupe commit (c7bddae). The brand lockup rules and the whole
640px header media query were cut into fragments: a lost comment opener, a rule
with "land{" where the media query should start, "#menuBght:26px}", and a stray
"ma". Braces still balanced, so nothing complained, but the parser skipped ahead
and swallowed the rules that followed, including the one that gives footer links
a 44px tap height. Restored the block from the last good commit (a3f5b7b).

Measured on a local server at 390 before and after: footer links were 19px tall
and are now 44px. The phone header rules are back too.

Also raised to 44px: the vocabulary listen and save buttons (42), the topic
bank question save button (36), the category chips (40) and the dashboard week
select (35). The "বিস্তারিত" style links were 19px and are now 44.

Left as they are, deliberately: the two external links inside the exam-guide
paragraph and the credits links in the footer's small print are inline links in
running text, which is the one case the 44px rule does not cover.

## English mode: no more half-translated lines (22 Dec, 12:34)

English mode was translating words inside Bengali sentences, which read as bugs:
"দিনে কতটি Lesson বা প্র্যাক্টিস?", "পরের Phase", "Lesson সেভ করুন", "এখনো কোনো
Recording নেই। উপরের বোতাম চেপে শুরু করুন।". The dictionary only knew single
words, so a sentence became a mix of both languages.

- The planner page is now written in the current language instead of being
  translated afterwards: breadcrumb, lead, the per-day select, the goal hint,
  the last-seven-days panel, the streak line and the next-step panel.
- The weekly chart builds its day names, its screen-reader label and its total
  line in the current language too, so English mode no longer says
  "মোট: 10 কার্যক্রম" or lists Bengali weekday names.
- Added full-sentence English for every recorder string: permission denied,
  no microphone, unsupported browser, "Recordings stay on your device", the
  empty history line, saved, recording, paused, and the Record / Pause / Stop
  buttons. Added "পাঠ সেভ করুন" as "Save lesson".
- Switching language now redraws the page you are on, in both directions, for
  static pages. Interactive views (a lesson being played, a quiz, the mock, the
  recorder) are left alone on purpose so work in progress is not thrown away;
  their text still switches in place.
- A page rendered before the language layer was ready used to keep Bengali in
  English mode; the language check now reads the saved choice directly.

Measured on a local server at 390: planner, results, lesson and dashboard in
English now contain zero Bengali characters in the page text, and in Bengali
mode nothing English leaked in. The lesson recorder toggles Bangla to English
and back in place. Zero console errors.

## Honest states when the network fails (22 Dec, 13:02)

Tested every page with the API blocked, as if the connection dropped.

- Classroom, live course page and admin orders already showed a plain error with
  a retry. Good as they were.
- The buy page had two problems. The payment details block swallowed its own
  failure: if the request failed, the block simply stayed empty with no word to
  the student. It now says the details could not be loaded and offers a retry
  that re-runs just that request.
- The test-mode notice on the buy page was borrowing the loading style, which
  read as a spinner. It is now its own amber notice, so nothing looks like it is
  still loading when it is not.
- The retry button in a state block wrapped onto two lines on a phone; it stays
  on one line now.

Verified with every /api/ request aborted at 390: no page is left with a spinner
after 1.6 seconds, each one either works from local data or says what failed.
Also swept all 27 pages in an empty state for "undefined", "NaN" and
"[object Object]" leaking into the text: none found.

## Launch price, manual bKash payment, offer card (22 Dec, 13:25)

Price is now one value in `functions/api/_pricing.js`: 15,000 normal, 5,000 launch
discount, offer ends 31 January 2027 (also settable through PAY_OFFER in the
environment). Every page and every order reads it, so nothing can disagree.

- The purchase page shows ৳ ১৫,০০০ struck through, ৳ ১০,০০০ as what is paid now,
  the offer line and its end date. After the end date the same code shows 15,000
  with no edit: verified by running the same build with the end date set in the
  past, which returned 15,000 and created a 15,000 order.
- The order records what was charged and why: amount (what the student pays),
  base_amount, discount_amount and offer_ends_at. Verified in a local D1: an order
  during the offer stored 10000 / 15000 / 5000 with the end date, and one after it
  stored 15000 / 15000 / 0 with no offer date.
- Payment is a manual route: PAY_PROVIDER=manual creates the order and stops.
  A student sends money from their own bKash app, an admin marks the order paid,
  and the mark records who did it and when. Verified end to end locally: order
  created at 10,000, admin mark-paid returned marked_by and marked_at, enrollment
  granted to the buyer.
- The payment block on the purchase page is built from config: amount, bKash
  number, account name, institution name, institution address, support number,
  order number, five numbered steps and a plain line about what happens after
  paying. Anything not supplied shows "not provided yet", never a blank or a
  placeholder. The whole block is visible on the page, not behind a toggle.
- The block says plainly that this is a personal bKash number, that the money
  goes to a person, that a person confirms it by hand and that there is no
  automatic gateway. No merchant badge, no "secure payment" wording.
- The bKash number is still SET-ME. Until it is set the purchase button is
  disabled and the page warns not to send money. One value flip makes it live.
- The account name is MD AKIBUR RAHMAN, as given.

Offer card: `promo.js` draws its own badge in SVG (navy, teal, amber, the 5,000
figure), no IELTS, IDP or British Council mark anywhere. It appears once per
visit, only on the home and course pages, never on the purchase page, a lesson, a
quiz or the mock test, and it remembers being closed. Verified: shown at 390 and
1440, absent on #/buy and #/lesson/1, gone after closing and absent on reload and
on a later page in the same browser.

## Checkout calls were missing their sign-in token (22 Dec, 13:33)

The purchase page, the order status box and the receipts were calling the API
without the student's token, so every one of them came back 401. The button said
"অর্ডার তৈরি করুন" and nothing happened; the status box said the order could not
be found; the receipts function existed but was never even placed on a page,
while the payment page promised the receipt would appear on the dashboard.

- All three now go through the same authenticated call the rest of the app uses.
- Receipts are on the dashboard for signed-in students, and stay hidden when there
  is nothing to show.
- Receipt and admin rows show the amount charged and, when there was one, the
  discount behind it, so a transfer can be checked against what was due.
- Order statuses read as words, not database values: অপেক্ষায় / পরিশোধিত /
  বাতিল / হয়নি, and Pending / Paid / Canceled / Failed in English.

Verified in a browser on a local server with a real session: the button is
enabled, clicking it creates the order and moves to #/buy?order=ORD-…, and the
dashboard then shows the receipt row "৳ ১০,০০০ / ছাড় ৳ ৫,০০০ / অপেক্ষায়".
Zero console errors.

## Payment details set (22 Dec, 13:41)

- bKash number: +880 1886-101708, the international form, as printed in the video
  end frames and on the Facebook page. The owner confirmed it and confirmed bKash
  is registered on it.
- Account name: Tahmina Hasan Popy, exactly as he gave it. A student sending bKash
  sees the receiver's name in their own app before confirming, so the page has to
  match it; if bKash displays it differently that is bKash's display, not ours.
- Institution name, address and support number stay unset and show as "not
  provided yet".

Proven on a local server with the file config alone (no environment override):
the page shows ৳ ১০,০০০ with ৳ ১৫,০০০ struck, the offer line and end date, the
number, the account name, five steps and an enabled button. Clicking that button
returned 200 from /api/checkout/create and moved to #/buy?order=ORD-… with no
console errors. So the button is not merely enabled, it works.

## Next, in the owner's order

1. Make the preview environment functional. Decision changed on 22 Dec: the preview gets its **own** D1 database and its **own** `AUTH_SECRET`, never the production ones, so a bad test cannot touch live student data and a token from one environment is not valid in the other. Exact steps are in `PREVIEW-SETUP.md`; they need the account owner's login and cost nothing.
2. Phase 1: shared components, dashboard, navigation, lesson page, theme and language persistence, broken-control repair. First item if approved: remove the paid-course block (`prices.js`).
3. Phase 2: A1 engine. Phase 3: practice and exams. Phase 4: analytics, saved content, certificate eligibility. Phase 5: admin panel. Phase 6: QA and approval.

## Open decisions

- Remove the paid-course block on My Progress (recommended).
- Any new D1 tables for saved items, mock history, streak, certificates.
- An email sender for password reset.
- A2/B1 content, teacher review, human listening audio, topic model answers: owner-supplied.

## Rules in force

Never fabricate progress, scores or certificates. No paid service. No framework migration. Do not present A2 or B1 as complete. Keep the IELTS no-affiliation line visible.

## 22 Dec, later: header duplicate and the offer card

The owner's screenshot review found two defects in the offer card.

1. Two hamburger buttons in the header at phone width. `#sideBtn` (opens the
   app drawer) was shown at every width up to 1024px, while `#menuBtn` (the
   nav dropdown) appears up to 860px, so both drew on the home page. `#sideBtn`
   now only shows where the drawer actually exists (`body.app-shell`), which is
   the same set of pages that already hide `#menuBtn`. Measured: exactly one
   hamburger on 10 routes at 390px (menuBtn on home, sideBtn on app pages) and
   none at 1440 where the nav is visible.

2. The floating card covered the level cards' text. It is no longer a floating
   card: it is a strip in the page flow directly under the header, so nothing
   can sit underneath it. It also leaves the page when a route it must not cover
   is opened (lesson, quiz, mock, buy, admin and the rest of the skip list).
   Measured at 390 and 1440: band starts at the header's bottom edge, nothing
   else renders over it, no sideways scroll, CTA 44px, close 30-32px.

## 22 Dec: the badge, and dark mode rebuilt

The offer badge drew its text at a fixed size in a 96-unit square; the Bengali
font pushed the number to the tile edge and dropped the caption below the tile.
Both lines are now pinned inside the tile and the caption is "ছাড়".

Dark mode was not a dark theme: the page, photographs included, went through a
colour-inversion filter, so the hero photo turned into daylight, amber turned
brown, and light surfaces stayed light under pale text. It is now a token
palette with no filter: page #0B1526, cards #0F1B30, borders #243552, text
#D9E4F1, headings #EDF3FA, secondary #A3B4CB, links #5BD9C9.

`contrast-audit.mjs` walks every visible text node on 17 routes at 390 and 1440
and compares it with its real background. Before: the home heading 1.07:1, the
phone-width header brand 1.01:1, card body 2.46:1, lesson list 2.12:1, lesson
explanation 1.23:1, the "not provided yet" placeholder 2.9:1. After: no failure
below 4.5:1 (3:1 large) in dark, and none in light across five routes.

Separately, ordinary links were 3.99:1 on white in the light theme; now 5.81:1.

## 22 Dec: theme control

The theme button read "Dark" in both themes, so in dark mode it named the state
rather than the action and gave no clue what a tap would do. It now follows the
language button's pattern: "Dark" in light mode, "Light" in dark mode, with a
localised aria-label and title that says which way it switches. Checked at 320,
360 and 390 in both themes and both languages: one menu button, no sideways
scroll, label correct after a reload and after a language switch.

## 22 Dec: the lesson page, first pass

The recorder prints its own line under the buttons ("রেকর্ডিং শুধু আপনার
ডিভাইসে থাকে, কোথাও আপলোড হয় না।"), and the lesson page printed a second,
differently worded line right under it, so a student read the same reassurance
twice in a row. The lesson page's copy is gone; the recorder keeps its own, so
every page that mounts a recorder now shows one line. Commit `ff9f5db`.

Measured on the live preview at 390 and 1440, light and dark: the lesson page
has no sideways scroll, no text below 4.5:1 (3:1 large), and every button is at
least 44px tall. The only controls under 44px are inline text links in the
breadcrumb and the photo credit, which are exempt.

## 22 Dec: the quiz and results tables on a phone

At 390px the quiz centre squeezed five columns into 342px: lesson names broke
over three and four lines, the "শুরু" button split into two, and the score
columns showed a dash in a sliver. Under 560px both tables now stack: each row
is a card, the lesson name has the full width, and every other cell keeps its
column name on the left with its value on the right. The button spans the card.
At 1440 the tables are unchanged. No sideways scroll at 390 or 1440, and the
stacked rows measure no contrast failures in either theme. Commit `75d7a5c`.

## 22 Dec: the menu button's tap target

The header is a flex row and the menu button was being squeezed: 42px wide on
the pages that use the drawer and 35px on the speaking page, both against the
44px the rest of the site holds to. It now keeps 44x44. Measured on the live
preview at 320, 360 and 390 on four routes: one menu button per page, 44x44,
no sideways scroll. Commit `05e791c`.

## 22 Dec: the dashboard

The weekly activity chart reserved a 96px plot even when the week had no
activity, so a new student saw a blank band with seven dashed baselines above
the "nothing yet" line. An empty week now draws no plot: the heading, the seven
day labels and the message, in one compact card. A week with activity draws the
bars as before (checked with seeded activity at 390 and 1440).

The fix first used a class called `empty`, which collided with the existing
`.empty` state box and gave the chart 34px of padding; it is `noact` now.

Otherwise the dashboard holds up: at 390 and 1440 in both themes there is no
sideways scroll, no text under 4.5:1 (3:1 large), and every control is at least
44px tall. All figures come from the student's own stored progress; a fresh
visitor sees zeros and the "start here" panels, not sample scores.

## 22 Dec: what a student sees with the network cut

Every route below was loaded at 390 with all calls to `/api/`, `/rest/` and
`/auth/` aborted, so each page had to render its own failure.

Already right: the video classroom, the admin order list and the payment
details each show a named error in the site's own state box with a working
"try again", not a blank panel. The login form and the signed-out dashboard and
progress pages need no network at all and render normally.

One defect, fixed. On the buy page the price only comes from the payment call.
When that call failed the page fell back to the list price and offered an
enabled "create order · ৳১৫,০০০" button while the rest of the site was
advertising the ৳১০,০০০ launch offer, so a student with a bad connection could
read the offer as finished. The price line now says the price could not be
loaded, the order button is disabled without an amount, and pressing "try
again" restores the struck ৳১৫,০০০ and the ৳১০,০০০ offer and re-enables the
button. Checked on the live preview by failing the call, then allowing it.
Commit `3d707b1`.

Still open, not fixed: a signed-in student whose progress load fails sees the
copy already on the device with no notice that it may be stale; the save chip
only reports failed saves, not failed loads. That needs a decision about how
loud the notice should be, so it is written down rather than guessed at.

## 22 Dec: when the progress load fails

A signed-in student whose progress call failed saw the copy already on the
device with no hint that it might be out of date. There is now one quiet line
with an amber dot, in the same style as the save chip, at the top of the
progress panel on "আমার অগ্রগতি": "অগ্রগতি এখন আনা গেল না, তাই যা দেখছেন তা
পুরোনো হতে পারে।" It does not block the page, the lesson rows and the 0/10
figure stay exactly where they were, and a successful load removes it. It
follows the student to the results page and back while the failure stands.

Measured at 390: the line is 40px tall, 5.64:1 in light and 8.16:1 in dark,
Bengali and English. Verified by failing the progress call, then allowing it
and reloading: the line appears, then disappears. Commit `7558150`.

Separately, on the same panel the save chip and the sentence after it ran
together in English ("Not saved, check your internetYour progress is saved…")
because the translation pass rewrites that text node. The chip now has its own
line. Commit `f034078`.

## 22 Dec: one save chip, not three

The save state was being said in up to three places at once: the header chip
(desktop only), a page-level line at the top of the page, and a copy inside the
student card on "আমার অগ্রগতি". On a phone that read as the same sentence
twice on one screen. The page-level line is now the only owner: the card keeps
its sentence about the account and drops the chip, and the header chip is gone.
Verified with the save failing at 390 and 1440 in both themes and languages:
one line, no repeats. Commit `9538a0a`.

## 22 Dec: vocabulary search with no match

Typing a word that matches nothing left a blank page under the search box with
"0 বাক্য" in Bengali even for an English reader, and the placeholder was
Bengali only. The count and placeholder now follow the language, and a
no-match line says "এই শব্দে কিছু পাওয়া গেল না। অন্য শব্দে খুঁজুন।" / "Nothing
matched that word. Try another." It disappears again as soon as something
matches. Verified at 390 in both languages. Commit `5b51a6a`.

## 22 Dec: error states in English, and the right reason

With the network cut, four pages showed Bengali error text to a reader using
the English site, and the dashboard receipts told them to check whether they
were logged in when the real problem was the connection. The error, empty and
loading states on the video classroom, the admin orders page and the dashboard
receipts now follow the language, the default retry button does too, and the
receipts message says "check your connection" for a network failure and keeps
the login wording only for a 401/403. Verified at 390 in both languages with
`/api` and the database cut. Commit `bc586d2`.

## 22 Dec: tap targets at 44, and a 320 sweep

Every route was checked at 320 for sideways scroll: 29 routes, none overflows.
A tap-target pass at 390 found two real misses: the help FAQ rows were 36px
tall, and the lesson links inside the progress table were 22px tall. The FAQ
rows are now 44px with a teal chevron that turns when the answer opens, and the
lesson links got a 44px tap area without moving the rows. What is left is
inline text links (the back link above a lesson, the two links in the guide)
and the keyboard-only skip link, which are fine to leave. Commit `37a21c0`.

## 22 Dec: Phase 1 contrast sweep

Sixteen routes at 390 and 1440, in both themes: 32 combinations each way. No
text on a solid background falls below 4.5:1 (3:1 for large). Everything the
script flags is text sitting on a photo or a gradient, which it cannot measure:
the offer band, the home hero, the lesson header. Those were checked by eye in
the screenshots from earlier passes. This is the last Phase 1 check that was
still open; what remains in Phase 1 depends on the owner (the paid-course block
and the preview database).

## 22 Dec: the paid block leaves the launch path

Main's decision: the paid-course block on My Progress is test-mode only and does
not go to production. It now renders only when a test harness sets
`window.POPY_TEST` before the page scripts run. No deployed host sets it, so the
block and its "কিনুন" button are not reachable on the live site. Checked both
ways at 390: with the flag off the page ends after the progress card and has no
buy link; with it on the block renders as before. Commit `f66fde4`.

The paid block on the courses page is a separate thing and was not part of this
decision; it is flagged to main.

## 22 Dec: the quiz and speaking engines, checked end to end

Quiz engine, scripted at 390: five correct answers give "পাস! 5/5 (100%)", the
score is stored as pass:true best:100, and it survives a reload. Five wrong
answers give "আরেকবার চেষ্টা করুন। 0/5 (0%)" and store pass:false best:0, so a
fail never overwrites a pass and a pass is never invented. Submitting with an
answer missing is refused with "সবগুলো প্রশ্নের উত্তর দিন।" and stores nothing.
Lesson 2 stays locked behind lesson 1 until the unlock button is pressed, and
then opens with its quiz.

Speaking engine without speech recognition (a desktop Firefox or a browser with
the mic blocked): the page says so, the mic button is hidden, and the
"আমি বলেছি, মডেল দেখান" path shows the model answer while saying in the open
that the answer is not counted. The result is 0/5, the lesson keeps its red
speaking mark and My Progress stays 0/10. No score is invented. Scripts:
`engine-quiz.mjs`, `engine-speak.mjs`.

## 22 Dec: the listening engine and the mock test, checked

Listening: a full correct run gives "ভালো! 3/3 (100%)" and stores best 100; it
does not touch any lesson mark. Each explanation quotes the line from the
recording, and every quote was checked to be a real substring of that
recording's script, so the review cannot invent what the audio says. A partial
submit is refused and stores nothing; a wrong run gives 0/3 and, because the
stored best is a maximum, it cannot overwrite a better earlier score. "আরেকটি
সেট" moves to the next set.

Mock test, solo role, walked end to end: the listening step has to be answered
before the next step unlocks; the four rubric questions score 0-2 each (speaking
out of 8) and listening out of 6; pass needs speaking 5 and listening 4. A run
with 8/8 and 6/6 stores pass true, a run with 0/8 stores pass false, and both
carry the line that this is practice, not the official test, and that the
teacher decides the final result. Each attempt adds one row to the history.
Script: `engine-mock.mjs`.

## 22 Dec: cutover plan, and the certificate gate

`CUTOVER.md` is in the repository: the gates only the owner can clear, the
pre-flight scripts to run on the preview, the database steps with their export
and rollback, the merge, the smoke test list in the order to do it, and the
rollback route at each step. It also names the thing nobody has checked yet:
which D1 database the dev preview is bound to. If it is the production one, the
QA accounts and rows from today are in production data and have to be cleaned
before the merge.

Certificate, checked at 390: an unfinished student gets no certificate and a
sentence saying what is missing (lessons done and mock passed); a finished
student gets the certificate with its ID and the line that it is a completion
certificate from this site and not an official IELTS, UKVI, IDP or British
Council document. Script: `certcheck.mjs`.

## 22 Dec: the buy page refuses to take money into a placeholder

The payment endpoint said `ready: true` whenever a bKash number was set, and the
number was set while the institution name, address and support number were still
`SET-ME`. A student could have created an order and been shown "not provided
yet" where the account they were paying should be named. `ready` now needs all
five details, the order endpoint refuses with `payment_not_open` otherwise, and
the page hides the payment steps and disables the button while anything is
missing. Before: `ready:true` with three `SET-ME` fields on the dev preview.

Verified on the live dev preview: `/api/checkout/instructions` now returns
`ready:false` (before: `ready:true` with three `SET-ME` fields), and the buy
page shows the price and the offer, a disabled button reading "পেমেন্ট এখনো
চালু হয়নি", the reason in the same amber-free style as the rest of the page,
and nothing to pay into: no bKash number, no account name, no steps. Clicking
the disabled button does nothing. Commits `c8fd984`, `c6af0bb`, `794ef3d`,
`ba1b916`.

## 22 Dec, 9pm: the first video is live, and the card had a defect

The channel published its first video at 9pm: "A1 Life Skills পরীক্ষা আসলে কী?
৪ ধাপ, ২০ মিনিট, পাস বা ফেল | UK Spouse Visa", id `fkhMIyKzy8M`. `/api/videos`
returns it on both the live domain and the preview, the classroom grid shows one
card with the right title and the Bengali date, and tapping it opens the in-page
player with the youtube-nocookie embed for that id.

The card itself was broken: `.vthumb img{width:100%;height:100%}` also stretched
the play badge, so the badge covered the whole thumbnail and a student saw a flat
blue tile instead of the video's own picture. Scoped the rule to the thumbnail
image and gave the badge a 56px size. Fixed and verified on the preview at 390
and 1440; production still shows the old card because production is frozen.
Commit `3889852`.
