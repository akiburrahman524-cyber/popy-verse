# Production cutover plan: dev → the live domain

Written 22 December 2026. This is the order the work has to happen in, what has
to be true before each step, and how to undo it. Nothing here has been run
against production. Production is still frozen.

Two facts that shape everything below:

- Production serves from the `main` branch of this repository through Cloudflare
  Pages. `main` is at `3dec451`. The `dev` branch is 110 commits ahead, 122 files
  changed.
- The production database is the D1 database `a1ieltslifeskills`
  (id `72f28c57-be87-48b2-91c3-9346627f2b0d`), bound as `DB`. One migration is
  written and deliberately unapplied: `db/migrations/002_orders.sql`.

## 1. Gates: what only the owner can give

Each gate blocks the step named beside it. None of these is an assumption.

| Gate | Blocks | Why |
| --- | --- | --- |
| Institution name and address for the payment block | Step 5 | `functions/api/_payconfig.js` still has `SET-ME` for `institution_name` and `institution_address`. The page shows "not provided yet" to the student, which is honest but not launchable: a student sending money has to see who they are paying. |
| Go-ahead on the orders migration | Step 4 | `002_orders.sql` creates the `orders` table. Without it the buy page cannot record an order. |
| Support number | Step 5 | `support` is `SET-ME`. A student whose payment is not confirmed has nowhere to call. |
| Teacher's review of the English | Step 6 | The site says the lessons are draft and unreviewed. Launching with that line is allowed, but the owner should decide knowingly. |
| The 19 video ids | not blocking | The classroom and the lesson video slots fall back to "video coming" and say so. Content, not a blocker. |

## 2. Pre-flight, on the dev preview only

Must all be true before touching production. Every one of these has a script in
the repository root.

1. `node overflow320.mjs https://dev.a1ieltslifeskills.pages.dev bn` — 29 routes,
   no sideways scroll.
2. `node tap44.mjs https://dev.a1ieltslifeskills.pages.dev` — nothing below 44px
   except the keyboard-only skip link and inline text links.
3. `node contrast-audit.mjs https://dev.a1ieltslifeskills.pages.dev light` and
   again with `dark` — no solid-background failures. Text over the hero and the
   offer band still needs an eye, because the checker cannot measure a photo.
4. `node states-sweep.mjs https://dev.a1ieltslifeskills.pages.dev` — with the
   network cut, every page that fetches shows an error state in the reader's
   language, never a stuck spinner.
5. `node engine-quiz.mjs`, `engine-speak.mjs`, `engine-listen.mjs`,
   `engine-mock.mjs` against the preview — the four engines still score only
   what was earned.
6. `node foot-max.mjs https://dev.a1ieltslifeskills.pages.dev` — the last line of
   every page clears the fixed bottom bar.

**Stop here if any of them fails.** Nothing below is reversible-cheap once the
merge lands.

## 3. Before the merge: know what the dev preview is writing to

The preview was meant to get its own D1 database. That was deferred, so the
preview's D1 binding is whatever the Pages project has configured, and I cannot
see that from the repository. **Check it in the Cloudflare dashboard before the
merge.** Two cases:

- Binding points at a separate preview database: good, nothing to clean up.
- Binding points at the production database: every test account, test order and
  test progress row written during QA is in production data. Then, before step 5,
  delete the test rows (users whose login starts `test`, orders with
  `provider_ref = ''` created by those users, progress rows for those user ids)
  and record what was deleted.

Also confirm the production `AUTH_SECRET` is a real secret set in the Pages
project, not the placeholder string in `wrangler.toml`
(`local-dev-secret-please-change-0123456789`). A token minted with the
placeholder must not work on the live site.

## 4. Database

**Must be true:** owner's go-ahead (gate 2), a fresh export taken.

1. Export the production D1 database and keep the file:
   `npx wrangler d1 export a1ieltslifeskills --remote --output backup-YYYY-MM-DD.sql`
2. Record row counts for every table that exists — `users`, `profiles`,
   `progress`, and `orders` / `enrollments` if an earlier attempt created them:
   `npx wrangler d1 execute a1ieltslifeskills --remote --command "select count(*) from users"`,
   and the same for each other table.
3. Apply the migration:
   `npx wrangler d1 execute a1ieltslifeskills --remote --file db/migrations/002_orders.sql`
4. Verify: `select count(*) from orders` and `select count(*) from enrollments`
   both return 0, and `pragma table_info(orders)` lists the columns in the file.
   The migration creates two tables, `orders` and `enrollments`.

**Rollback:** `drop table enrollments; drop table orders;` — both are new and
empty, so nothing else depends on them. If anything else went wrong, restore
from the export in step 1.

## 5. Deploy

**Must be true:** gates 1 and 3 filled in `_payconfig.js`, step 4 done, step 3
answered.

1. Fill `institution_name`, `institution_address`, `support` in
   `functions/api/_payconfig.js` on `dev`, commit, push, and confirm the buy page
   shows them on the preview.
2. Merge `dev` into `main` with one merge commit. Do not rebase: the merge commit
   is the rollback point.
   `git checkout main && git merge --no-ff dev && git push origin main`
3. Cloudflare Pages builds production from `main`. Watch the build to green.
4. Production smoke test, in this order, on the live domain:
   - the home page loads, header, hero, offer band;
   - a lesson opens and its quiz scores;
   - the buy page shows the institution name, address, support number, the bKash
     number, the account name, and the price for the current offer;
   - an order can be created and appears on the admin page for the admin account
     only (a signed-out visitor gets the "admin only" message);
   - My Progress has no paid-course block;
   - saving progress works and says so;
   - the certificate page refuses a student who has not finished;
   - every page still says the site is not affiliated with IELTS, IDP or the
     British Council.

**Rollback, fastest first:**
- Cloudflare Pages → the project → Deployments → the previous production
  deployment → "Rollback to this deployment". This restores the old site in
  seconds and does not touch the database.
- If the build itself is broken: `git revert -m 1 <merge commit> && git push origin main`.
- Database: only if step 4 broke something. The orders table can be dropped; a
  wider problem needs the export restored.

## 6. After the merge

- `dev` stays the working branch. Production is never used for testing.
- The first real payment: watch it end to end — order created, money sent,
  admin marks it paid, the student's course opens. That is the one flow no test
  on the preview can prove, because it involves a real transfer.
- Keep the production D1 export from step 1 until a week of live use has passed.

## What this plan does not cover

- DNS or domain changes: the site already serves on its Pages domain.
- Any change of framework, paid service or gateway. None is planned.
- A2 or B1 content. Neither is presented as complete and neither should be
  until it exists.
