# Handover

This branch is not merged. Do not merge it. Do not deploy it. The Chairman reviews the Hebrew and the licences first.

Branch: `cursor/public-search-pages-6e27`

Code commit: `1bc5ff4` (`1bc5ff4de017e81f1d4a89c2927cddaa1d5720c4`).

No secrets are in this note.

## What this branch does

A visitor who is not signed in gets a public home, two free challenges, 25 word pages, and 5 verse pages. Signed-in students still get the two study doors.

Search files depend on the host. `hebrewmentor.haday.app` gets the real `robots.txt`, `sitemap.xml`, and schema.org markup. Every other host, including a local test, sends `X-Robots-Tag: noindex`, a `robots.txt` that disallows everything, an empty sitemap, and no schema script.

Lesson pages (`/bbh`, `/iibs`, `/study`, and the other class routes) redirect to `/login` when accounts are on and the request has no session cookie or bearer token. Public word, verse, and challenge responses come only from the fixed catalog.

Email sign-up is rate limited. Cloudflare Turnstile runs only when `TURNSTILE_SECRET_KEY` and `VITE_TURNSTILE_SITE_KEY` are both set. Neither key is in git. The content security policy stays report-only. The Turnstile host was added to that report-only policy and was not switched on as an enforcing policy.

## Decisions

- The public Hebrew is 25 occurrences from Genesis 1 in `data/wlc`, not a generator that can add more pages. Each page uses the WLC `surface` and `trailer`, so vowels, dagesh, shin and sin dots, cantillation, and meteg stay.
- The lexicon line is the Strong's `d` field already in `public/lexicon`, copied as stored. The Chairman's note is an empty placeholder.
- English scripture is an empty slot labeled NRSV. The NRSV is not in this repo and is not public domain, so none of its text was copied. The World English Bible is not used as a stand-in.
- There is no free hosted preview that can be opened without the owner's sign-in. Azure staging slots are paid, and this app is a Linux container, which the free App Service tier does not run. The GitHub workflow deploys only `main` to the production slot. Vercel is the old signpost and does not build the app. The test is local, with empty data and mail switched off.

## Licences used on the new pages

- Westminster Leningrad Codex: public domain, J. Alan Groves Center for Advanced Biblical Research. Read through the Open Scriptures Hebrew Bible.
- Open Scriptures Hebrew Bible morphology: CC BY 4.0. https://creativecommons.org/licenses/by/4.0/
- Strong's lexicon line: Open Scriptures marks the dictionary files CC BY-SA 4.0. Strong's own 1890 text is in the public domain.
- NRSV: not used. The slot is empty until the owner adds a licensed quotation.

The credit line is on each word page, verse page, and the word-of-the-week page, and the Credits page names the same texts.

## Blockers

- No free preview URL. Local steps are below. A hosted test needs the owner to create a separate free Node host and to keep production settings off it.
- Turnstile stays off until the owner adds both keys. The site key is a Docker build arg (`VITE_TURNSTILE_SITE_KEY`). The secret is a runtime setting (`TURNSTILE_SECRET_KEY`). If the secret is set and the site key was not in the image build, email sign-up asks for a check the page cannot show.
- Lesson HTML is refused without a session. The signed-in study still ships its lesson text inside the client bundle, as it did before. Files under `public/tanakh` are still static and were not newly exposed.

## Tests actually run

On 2 Dec 2026, after the build:

- `npx tsc --noEmit` — exit 0
- `npx eslint` on the files named in `.github/workflows/checks.yml` for this change, with `--max-warnings 0` — exit 0
- `node --test scripts/*.test.mjs` — 791 tests, 786 pass, 0 fail, 5 skipped
- `node scripts/with-app-env.mjs vite build` — exit 0
- The built server on `127.0.0.1:8090` with `HADAY_MAIL_DISABLED=1`, `VITE_AUTH_ENABLED=true`, and no `DATABASE_URL`:
  - `Host: localhost` home has the new headline, `X-Robots-Tag: noindex`, a noindex meta tag, and no schema.org script
  - `Host: localhost` `/robots.txt` is `Disallow: /`
  - `Host: localhost` `/sitemap.xml` has no `<loc>`
  - `Host: hebrewmentor.haday.app` `/robots.txt` allows `/` and names the sitemap
  - `Host: hebrewmentor.haday.app` `/sitemap.xml` has 41 URLs, including `/words/gen-1-1-1`, and no `/bbh`
  - `Host: hebrewmentor.haday.app` home includes schema.org and does not send noindex
  - `/words/gen-1-1-1` includes `בְּרֵאשִׁ֖ית` and the Chairman placeholder
  - `/verses/gen-1-1` includes the full pointed line and the NRSV placeholder
  - `/bbh` with no cookie returns 302 to `/login`
  - The enforcing content security policy is still only `frame-ancestors 'none'`. The full policy, including `challenges.cloudflare.com`, is report-only.

No production host was changed. No mail was sent.

## How to test locally

Do not copy production settings. Do not set `DATABASE_URL`, `RESEND_API_KEY`, `SENDGRID_API_KEY`, `SMTP_USER`, or `SMTP_PASS`.

```bash
git checkout cursor/public-search-pages-6e27
npm ci
export HADAY_MAIL_DISABLED=1
export VITE_AUTH_ENABLED=true
export BETTER_AUTH_URL=http://localhost:8080
export PUBLIC_APP_URL=http://localhost:8080
npm run dev
```

Open http://localhost:8080/

To see the production search files without touching production:

```bash
curl -sD - -o /dev/null -H 'Host: hebrewmentor.haday.app' http://127.0.0.1:8080/robots.txt
curl -sD - -H 'Host: localhost' http://127.0.0.1:8080/robots.txt
```

The first should allow crawling and name the sitemap. The second should disallow everything and send `X-Robots-Tag: noindex`.

## Next step

The Chairman checks the Hebrew list in the pull request, then decides whether to merge. Add the Turnstile keys before relying on the sign-up check. Do not deploy this branch.
