# A1 IELTS Life Skills — build progress

## 2026-12-22 (rename to "A1 IELTS Life Skills", new logo, new accounts backend)

Done in this working copy, not yet pushed to GitHub:

- Rename to **A1 IELTS Life Skills** everywhere a visitor sees it: page title, meta/OG/Twitter tags,
  header, footer, About, certificate, manifest, welcome overlay, English translations.
  Single source: `brand.js` (name, nameBn, tagline, siteUrl).
- New logo from the page's own circular mark: `logo.png` (header, certificate, About, share image),
  `favicon.svg` (small badge cut for the tab icon). Old `logo.svg` removed.
- New share image `og-image.png` (1200x630) and a re-rendered `welcome.mp4` (10 slides, 97s,
  new name and logo, same Bangla voice clips; the first clip was trimmed so the old brand name is
  no longer spoken) plus `welcome-poster.jpg`.
- Accounts + progress rebuilt on Cloudflare (the old Supabase project no longer resolves in DNS,
  so sign-up, login and saved progress had stopped working):
  - `functions/auth/v1/[[path]].js` — signup, token (password + refresh), logout
  - `functions/rest/v1/[[path]].js` — profiles, progress (upsert)
  - `functions/_lib.js` — PBKDF2 password hashing, HMAC tokens, schema bootstrap
  - `db/schema.sql` — users, profiles, progress
  - `config.js` — `url:""` (same origin), `on:true`
  - Requires in the Pages project: D1 binding `DB` and secret `AUTH_SECRET`.
- Tested locally (python http.server + headless Chrome): home, A1, lesson, guide, topics, practice,
  mock, me, login, about at 320/390/768/1024/1440/2560, light and dark, Bangla and English.
  No console errors, no horizontal overflow.
- Not tested yet: the new account API (needs the Pages runtime + D1).

## Next

1. Push this working copy to `akiburrahman524-cyber/popy-verse` main.
2. In Cloudflare: create D1 database, bind it as `DB` to the Pages project, add `AUTH_SECRET`,
   rename the project `popyverse` -> `a1ieltslifeskills`.
3. Test live: sign up, log in, save progress, log out, log back in, progress restored.
4. Apply the MASTER UI/UX REDESIGN SPECIFICATION (design tokens: Midnight Navy #101D36,
   Teal #13B8A6, Cloud White #F3F6FA, Warm Amber #F5B84B, text #18243B), page by page.

## Push access (in progress)

GitHub device-code sign-in started 2026-12-22 02:31 (+08), user code 7679-95C8,
device code saved at /workspace/github-device.json. Once the user approves:

  curl -s -X POST https://github.com/login/oauth/access_token \
    -H 'Accept: application/json' \
    -d "client_id=178c6fc778ccc68e1d6a&device_code=$(python3 -c "import json;print(json.load(open('/workspace/github-device.json'))['device_code'])")&grant_type=urn:ietf:params:oauth:grant-type:device_code"

Then push with the returned token:
  cd /workspace/popy-verse && git push https://x-access-token:<token>@github.com/akiburrahman524-cyber/popy-verse.git main
Do not print the token.
