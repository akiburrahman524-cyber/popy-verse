# Preview environment setup (separate database, separate secret)

The dev preview at https://dev.a1ieltslifeskills.pages.dev serves the site but has no database, so sign-in and progress do not work there yet. These are the steps that fix that without touching production data.

Two rules behind them:
- The preview gets its **own** D1 database. It never writes into the live student table.
- The preview gets its **own** `AUTH_SECRET`. A token signed by one environment must not be valid in the other.

Everything here is inside Cloudflare's free plan. Nothing costs money. All of it needs the account owner's login; nobody else can do it.

## Steps (Cloudflare dashboard)

1. Sign in at dash.cloudflare.com with the account that owns the project.
2. Left sidebar: Storage & Databases, then D1 SQL Database, then Create database. Name it `a1ieltslifeskills-preview`. Free plan, no charge.
3. Left sidebar: Workers & Pages, then the project `a1ieltslifeskills`, then the Settings tab.
4. Bindings section (on some accounts: Settings, then Functions, then "D1 database bindings"). Add, choose D1 database.
   - Variable name: `DB` (exactly, capital letters)
   - Database: `a1ieltslifeskills-preview` (the new one, not the production one)
   - Environment: **Preview**
   - Save.
5. Variables and Secrets section (older accounts: Environment variables). Add, type **Secret**.
   - Name: `AUTH_SECRET`
   - Value: a new random string, at least 40 characters. Do not reuse the production value.
   - Environment: **Preview**
   - Save.
6. Deployments tab, newest deployment whose branch is `dev`, menu, Retry deployment. Bindings only apply to deployments made after they are set.
7. Check: open https://dev.a1ieltslifeskills.pages.dev/rest/v1/progress?select=course
   - `{"message":"No signed-in user"}` means the database is bound.
   - `error code: 1101` means the binding is still missing or on the wrong environment.

## After the binding exists

- The base tables (`users`, `profiles`, `progress`) create themselves on the first sign-up, because the API ensures its schema.
- The orders and enrollments tables do **not**: they come from `db/migrations/002_orders.sql`, which is deliberately unapplied until the owner approves it. Until then the checkout runs only in the local proof and in memory mode.
- Test accounts: create a fresh one on the preview with any email and password of six characters or more. Do not expect the production test accounts to exist there; they are in a different database by design.

## Local proof (already done, needs no dashboard)

The purchase flow was proven end to end against a local D1 with the migration applied to that local copy only: order created, test gateway served, entitlements empty before payment, paid callback grants access, receipt listed, a second student has no entitlement and cannot read the first student's order, failed and canceled callbacks leave the student with nothing, a forged signature is rejected, and admin mark-paid records who did it and when. See PROGRESS.md for the transcript summary.
