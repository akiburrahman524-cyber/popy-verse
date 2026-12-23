# Production cutover plan: dev → the live domain

Written 22 December 2026. This is the order the work has to happen in, what has
to be true before each step, and how to undo it. Nothing here has been run
against production. Production is still frozen.

Two facts that shape everything below:

- Production serves from the `main` branch of this repository through Cloudflare
  Pages. `main` is at `3dec451`. The `dev` branch is 110 commits ahead, 122 files
  changed.
- The production database is the D1 database `a1ieltslifeskills`
  (id `72f28c57-be87-48b2-91c3-9346627f2b0d`), bound as `DB`. One migration
  exists, `db/migrations/002_orders.sql`, and it was applied on 23 December 2026
  with the owner's go-ahead: `orders` and `enrollments` were created empty and
  no existing row was touched (users 5, profiles 5, progress 9 before and after).
  Every statement in it is `IF NOT EXISTS`, so running it again is harmless.

## 1. Gates: what only the owner can give

Each gate blocks the step named beside it. None of these is an assumption.

| Gate | Blocks | Why |
| --- | --- | --- |
| Institution name and address for the payment block | Step 5 | `functions/api/_payconfig.js` still has `SET-ME` for `institution_name` and `institution_address`. Until they are filled the buy page refuses to create an order at all (see below), so a student cannot pay into a placeholder. |
| Go-ahead on the orders migration | Step 4 | `002_orders.sql` creates the `orders` table. Without it the buy page cannot record an order. |
| Support number | Step 5 | `support` is `SET-ME`, and it counts toward the same refusal: no support number, no orders. |
| Teacher's review of the English | Step 6 | The site says the lessons are draft and unreviewed. Launching with that line is allowed, but the owner should decide knowingly. |
| The 19 video ids | not blocking | The classroom and the lesson video slots fall back to "video coming" and say so. Content, not a blocker. |

## 2. Pre-flight, on the dev preview only

Must all be true before touching production. Every one of these has a script in
the repository root.

1. `node overflow320.mjs https://dev.a1ieltslifeskills.pages.dev bn`: 29 routes,
   no sideways scroll.
2. `node tap44.mjs https://dev.a1ieltslifeskills.pages.dev`: nothing below 44px
   except the keyboard-only skip link and inline text links.
3. `node contrast-audit.mjs https://dev.a1ieltslifeskills.pages.dev light` and
   again with `dark`: no solid-background failures. Text over the hero and the
   offer band still needs an eye, because the checker cannot measure a photo.
4. `node states-sweep.mjs https://dev.a1ieltslifeskills.pages.dev`: with the
   network cut, every page that fetches shows an error state in the reader's
   language, never a stuck spinner.
5. `node engine-quiz.mjs`, `engine-speak.mjs`, `engine-listen.mjs`,
   `engine-mock.mjs` against the preview: the four engines still score only
   what was earned.
6. `node foot-max.mjs https://dev.a1ieltslifeskills.pages.dev`: the last line of
   every page clears the fixed bottom bar.

**Stop here if any of them fails.** Nothing below is reversible-cheap once the
merge lands.

## 3. Clean the test data out of the database the live site uses, unconditionally

Do this before the merge, whatever the preview's binding turns out to be. If the
preview is bound to a separate database, this step costs nothing and the counts
prove it. If it is bound to the production database, then every QA account, test
progress row and test order from today is in production data and this step is
what removes it. Do not skip it and do not wait to check the binding first.

1. Export first, before anything is deleted:
   `npx wrangler d1 export a1ieltslifeskills --remote --output backup-YYYY-MM-DD.sql`
   Keep that file; it is the only way back.
2. Count what is there, in the database the deployed site uses:
   `npx wrangler d1 execute a1ieltslifeskills --remote --command "select count(*) from users"`
   and the same for `profiles`, `progress`, `orders` and `enrollments` (the last
   two only if the migration has already run). Record the numbers in the table
   below.
3. List the candidates, and read them before deleting anything:
   `select id, login_name, created_at from users order by created_at desc limit 50;`
   `select user_id, course, item, updated_at from progress order by updated_at desc limit 50;`
   `select id, user_id, amount, status, created_at from orders order by created_at desc limit 50;`
4. Delete only what is a test artefact: accounts created by the QA runs (login
   `teststudent` and anything else that is clearly not a student), their
   `profiles` and `progress` rows, and any order created by those accounts.
   Delete by the ids read in step 3, never by a pattern you have not looked at.
   A real student's row is never deleted to tidy up.
5. Count again with the same queries and record the after numbers.

| Table | Before | After | Deleted |
| --- | --- | --- | --- |
| users | | | |
| profiles | | | |
| progress | | | |
| orders | | | |
| enrollments | | | |

**Rollback:** the export from step 1 of this section restores everything.

## 4. Database

**Must be true:** the owner's go-ahead (gate 2), and the export from section 3 taken.

1. The export taken in section 3 is the backup; do not take a second one after
   the cleanup, or the only copy of the deleted rows is gone.
2. Record row counts for every table that exists: `users`, `profiles`,
   `progress`, and `orders` / `enrollments` if an earlier attempt created them:
   `npx wrangler d1 execute a1ieltslifeskills --remote --command "select count(*) from users"`,
   and the same for each other table.
3. The migration is already applied (23 December 2026, from the dashboard
   console, not wrangler). Re-running it is harmless:
   `npx wrangler d1 execute a1ieltslifeskills --remote --file db/migrations/002_orders.sql`
4. Verify: `select count(*) from orders` and `select count(*) from enrollments`
   both return 0, and `pragma table_info(orders)` lists the columns in the file.
   The migration creates two tables, `orders` and `enrollments`.

**Rollback:** `drop table enrollments; drop table orders;`. Both are new and
empty, so nothing else depends on them. If anything else went wrong, restore
from the export in step 1.

## 5. Deploy

**Must be true:** gates 1 and 3 filled in `_payconfig.js`, step 4 done, step 3
answered.

1. Fill `institution_name`, `institution_address`, `support` in
   `functions/api/_payconfig.js` on `dev`, commit, push, and confirm on the
   preview that `/api/checkout/instructions` returns `ready: true` and that the
   buy page shows the details with an enabled order button. While any of the five
   details is `SET-ME` the endpoint returns `ready: false`, the page hides the
   payment steps and disables the button, and the order endpoint refuses with
   `payment_not_open`. This is deliberate: a student must never be shown a
   payment instruction with a placeholder where the account name should be.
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
- The first real payment: watch it end to end, order created, money sent,
  admin marks it paid, the student's course opens. That is the one flow no test
  on the preview can prove, because it involves a real transfer.
- Keep the production D1 export from step 1 until a week of live use has passed.

## What this plan does not cover

- DNS or domain changes: the site already serves on its Pages domain.
- Any change of framework, paid service or gateway. None is planned.
- A2 or B1 content. Neither is presented as complete and neither should be
  until it exists.
