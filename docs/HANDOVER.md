# Handover

## Reading Lab: vowels on their letters, and active-word highlight

Branch: `cursor/reading-lab-vowels-highlight-9fd4`

Code commit: `669f3bc` (`669f3bc9a050f14ef1912606fca441881ca413fc`). This note follows that commit. The first Reading Lab commit was `c6cd42b` (`c6cd42bbff32b73486d1c30d59f30153393e3d87`).

Started from `main` at `ef2b1a3` (`ef2b1a3313a20a73e91d655b551ca8421c159695`).

Nothing was merged. Nothing was deployed. The Chairman approved the build on 29 Dec 2026 at 9:26 AM ET, including a lighter Dim unknown ink if needed. Do not merge until the Chairman says yes. The Chairman still checks this on a real iPad in Safari before merge.

### What this branch does

Each Reading Lab word is one text run. Letter spans no longer sit inside the word, so Ezra SIL can place holam and the other marks. The stress line is an overlay under the same letter as before. The word being read gets a background tint instead of a line under the button. Audio alignment is unchanged.

Light spoken tint is `rgba(201,164,92,0.26)`. Revision 2 started at 28%; 28% left dark-lamp unknown lemmas at 4.48:1, so the tint stepped down and stayed above 25%. The design reviewer accepted `0.26`. Dim spoken tint is `rgba(246,241,232,0.10)`. Dim unknown ink is `#b4a792` everywhere on the manuscript. The design reviewer accepted that ink.

### Files

- `src/components/wlc-desk.tsx` — one text node per word face, stress overlay measured with `Range.getClientRects`
- `src/lib/wlc.ts` — `clusterOffsets` UTF-16 ranges; `wlcClusters` stays the stress index map
- `src/styles.css` — spoken tint, picked-and-spoken ring, overlay stress line, Dim unknown ink
- `scripts/wlc-reading-face.test.mjs` — SSR checks for one text node and stress index; bounding-box check when `WLC_E2E_BASE` is set
- `docs/proof/2026-12-29-reading-lab/` — Playwright WebKit screenshots
- `docs/HANDOVER.md` — this section

### Contrast on the built page

Worst Genesis 1:2 word, spoken highlight:

- Light on `#f6edd8`: body 10.92:1, unknown `#705848` 4.74:1, stress 4.65:1
- Light under the dark lamp: body 8.65:1, unknown `#604c3c` 4.52:1, stress 3.68:1
- Dim: body 8.80:1, unknown `#b4a792` 4.55:1, stress 6.66:1

Old Dim unknown ink `#a89880` on the spoken highlight, worst Genesis 1:2 word `מְרַחֶ֖פֶת`:

- At 12% tint: 3.63:1 on background `#4b3f32`
- At 10% tint: 3.82:1 on background `#473c2e`

Both fail 4.5:1, which is why the Dim unknown ink moved to `#b4a792`.

### Proof

Before, Genesis 1:2, Page, Normal:

- [docs/proof/2026-12-29-reading-lab/before-gen1-2-820-page-normal.png](proof/2026-12-29-reading-lab/before-gen1-2-820-page-normal.png)
- [docs/proof/2026-12-29-reading-lab/before-gen1-2-390-page-normal.png](proof/2026-12-29-reading-lab/before-gen1-2-390-page-normal.png)

After, Genesis 1:2, Tight / Small / Page / Large, Normal and Wide:

- [820 Tight Normal](proof/2026-12-29-reading-lab/after-gen1-2-820-tight-normal.png)
- [820 Tight Wide](proof/2026-12-29-reading-lab/after-gen1-2-820-tight-wide.png)
- [820 Small Normal](proof/2026-12-29-reading-lab/after-gen1-2-820-small-normal.png)
- [820 Small Wide](proof/2026-12-29-reading-lab/after-gen1-2-820-small-wide.png)
- [820 Page Normal](proof/2026-12-29-reading-lab/after-gen1-2-820-page-normal.png)
- [820 Page Wide](proof/2026-12-29-reading-lab/after-gen1-2-820-page-wide.png)
- [820 Large Normal](proof/2026-12-29-reading-lab/after-gen1-2-820-large-normal.png)
- [820 Large Wide](proof/2026-12-29-reading-lab/after-gen1-2-820-large-wide.png)
- [390 Tight Normal](proof/2026-12-29-reading-lab/after-gen1-2-390-tight-normal.png)
- [390 Tight Wide](proof/2026-12-29-reading-lab/after-gen1-2-390-tight-wide.png)
- [390 Small Normal](proof/2026-12-29-reading-lab/after-gen1-2-390-small-normal.png)
- [390 Small Wide](proof/2026-12-29-reading-lab/after-gen1-2-390-small-wide.png)
- [390 Page Normal](proof/2026-12-29-reading-lab/after-gen1-2-390-page-normal.png)
- [390 Page Wide](proof/2026-12-29-reading-lab/after-gen1-2-390-page-wide.png)
- [390 Large Normal](proof/2026-12-29-reading-lab/after-gen1-2-390-large-normal.png)
- [390 Large Wide](proof/2026-12-29-reading-lab/after-gen1-2-390-large-wide.png)

Active word, tapped and active, and active word with a stress line:

- [Light active](proof/2026-12-29-reading-lab/highlight-light-active.png)
- [Light tapped and active](proof/2026-12-29-reading-lab/highlight-light-tapped-active.png)
- [Light stress](proof/2026-12-29-reading-lab/highlight-light-stress.png)
- [Dim active](proof/2026-12-29-reading-lab/highlight-dim-active.png)
- [Dim tapped and active](proof/2026-12-29-reading-lab/highlight-dim-tapped-active.png)
- [Dim stress](proof/2026-12-29-reading-lab/highlight-dim-stress.png)
- [Light dark lamp active](proof/2026-12-29-reading-lab/highlight-light-darklamp-active.png)
- [Light dark lamp tapped and active](proof/2026-12-29-reading-lab/highlight-light-darklamp-tapped-active.png)
- [Light dark lamp stress](proof/2026-12-29-reading-lab/highlight-light-darklamp-stress.png)
- [Light dark lamp unknown and active](proof/2026-12-29-reading-lab/highlight-light-darklamp-unknown-active.png)

The dark-lamp unknown-and-active shot has Dim unknowns on. Genesis 1:2 `וְהָאָ֗רֶץ` is an unknown lemma, dimmed in `#604c3c`, and highlighted with the 0.26 Light tint at the same time. The earlier shot was captured during the 120ms background fade, so the gold tint had not painted yet. `.ms-unknown` does not clear the spoken background. The re-shot waits 400ms after the word becomes spoken.

A tapped word that is also being read keeps the spoken fill. The tapped state is only the inset ring. Picked background applies only while the word is not spoken, and the spoken fill uses a stronger selector so hover after a tap cannot replace it. Dim tapped-and-active stays the 10% cream fill with the gold ring.

### Tests actually run

On 29 Dec 2026, in `/agent/repos/haday`:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 882 tests, 875 pass, 0 fail, 7 skipped
- `npx eslint src/components/wlc-desk.tsx src/lib/wlc.ts scripts/wlc-reading-face.test.mjs --max-warnings 0` — exit 0
- `WLC_E2E_BASE=http://127.0.0.1:8095 node --test scripts/wlc-reading-face.test.mjs` — 7 pass, including the bounding-box check and the tapped spoken fill check
- Playwright WebKit 26.5 against a local production build with `VITE_AUTH_ENABLED=false`

### Next step

Do not merge until the Chairman says yes. The pull request goes to Claude Code, and the screenshots go to the Curator, before merge.

## Cloudflare Web Analytics

Branch: `cursor/cloudflare-web-analytics-61bb`

Code commit: `a0a3fdc` (`a0a3fdcbdc7d5d0b3547f2077c295f4a176ce871`). This note follows that commit.

Started from `main` at `0ff4829` (`0ff4829f3e519c1fbca100c7594accecbf53f5a2`).

Nothing was merged. Nothing was deployed. The Chairman approved a preview on 26 Dec 2026 at 9:43 AM ET, with a yes before it goes live. Do not merge until that yes.

### What this branch does

Production HTML now loads the Cloudflare Web Analytics beacon once from the root document:

`<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "5b5c97fa9a4f454a8d0b8ab28e0d4600"}'></script>`

The token is Cloudflare’s public site token. Local `vite` dev does not emit the tag (`import.meta.env.PROD`). The beacon is not repeated per route. Client-side route changes keep a single tag, which is how the beacon counts SPA navigations.

The report-only CSP adds `https://static.cloudflareinsights.com` to `script-src` and `https://cloudflareinsights.com` to `connect-src`. No other CSP source changed.

`src/routes/legal.tsx` adds one sentence: “We use Cloudflare Web Analytics, a privacy-friendly service that counts visits without cookies or tracking you across sites.”

`src/components/visitor-beacon.tsx` is unchanged. It still stores an anonymous `haday-visitor-id` in `localStorage` and calls `pingVisit` with the path, signed-in flag, and device kind so the owner can see first-party visits. That is separate from Cloudflare Web Analytics.

`.gitleaks.toml` allows only that public site token, because the default generic-api-key rule treats the 32-character value as a secret. No workflow file changed. No npm dependency was added. No cookie banner.

### Files

- `src/routes/__root.tsx` — one production-only beacon in the root document
- `server/middleware/00.security-headers.ts` — the two Insights hosts
- `src/routes/legal.tsx` — the one privacy sentence
- `scripts/cloudflare-web-analytics.test.mjs` — source, CSP, privacy, and production HTML checks
- `.gitleaks.toml` — allowlist for the public site token
- `docs/HANDOVER.md` — this section

### Tests actually run

On 26 Dec 2026, in `/agent/repos/haday`:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 875 tests, 870 pass, 0 fail, 5 skipped
- `npm run build` — exit 0. `db:migrate` printed `DATABASE_URL not set — skipping (the PGLite fallback migrates itself).`
- After the build, `node --test scripts/cloudflare-web-analytics.test.mjs` — 5 pass, 0 fail. `/` and `/blogs/emmanuel-god-with-us` each contained one beacon tag with the token. The CSP Report-Only header included both Insights hosts.
- Local `vite` on port 8080 served `/` with no beacon tag.
- A production server on port 8094 kept one beacon tag after client navigation from `/` to `/blogs` to `/blogs/emmanuel-god-with-us`.

The live Cloudflare dashboard is unverified until Derek checks it after a later deploy. This branch does not deploy.

### Next step

Do not merge until the Chairman says yes. Merging to main auto-deploys via `.github/workflows/main_haday.yml`.

## Christmas teaching: Emmanuel, God with us

Branch: `cursor/emmanuel-blog-publish-49a7`

Code commit: `fdd0b0b` (`fdd0b0b2022fd9bcaf2a981a71344714a0595436`). This note follows that commit.

Started from `main` at `4d8b3d4` (`4d8b3d45ba7271b1015c805e514b6ab748401183`).

Nothing was merged. Nothing was deployed. No password, secret, or host setting is in this note. Do not merge until Derek replies with a merge go-ahead.

### What this branch does

The blog renderer now keeps a heading id from `## Heading {#some-id}`, allows in-page `#` links, and wraps one continuous Hebrew phrase in a single right-to-left span with both `he` and `he-inline`, so existing posts keep the old inline Hebrew look. The teaching body limit is 40,000 characters on the server and in the editor counter.

The Chairman-approved Christmas teaching is seeded at `/blogs/emmanuel-god-with-us`. The three pictures are not in the repo. They stay on Cloudflare R2 and are referenced as:

- `https://images.haday.app/emmanuel-god-with-us/emmanuel-god-with-us-hero.webp`
- `https://images.haday.app/emmanuel-god-with-us/emmanuel-god-with-us-manger.webp`
- `https://images.haday.app/emmanuel-god-with-us/emmanuel-god-with-us-og.jpg`

The page hero uses the hero file. `og:image`, `twitter:image`, and the JSON-LD image use the 1200×630 share card for this post only.

### Files

- `src/lib/teaching-text.ts` — heading ids, hash links, whole Hebrew phrases, 40,000-character limit, share-card override
- `src/lib/blog-jsonld.ts` — JSON-LD image uses the same share helper
- `src/styles.css` — `.he` uses Ezra SIL
- `src/routes/admin.blogs.tsx` — body counter out of 40,000
- `migrations/0019_emmanuel_post.sql` — one teachings row, `ON CONFLICT (slug) DO NOTHING`
- `scripts/emmanuel-teaching.test.mjs` and `scripts/fixtures/` — renderer checks and the word-for-word preview comparison
- `scripts/teachings.test.mjs` — Hebrew span assertions follow the new class and attribute order
- `docs/HANDOVER.md` — this section

### Decisions

- `path` is `scripture`. The column is required, and this teaching follows the Scripture story rather than a grammar lesson.
- `published_at` is `2026-12-25T10:04:00.000Z` (5:04 AM ET), the Chairman’s approval time. The public page query requires `published_at <= now()`, so the older noon-UTC stamp would have kept the post hidden until 7:00 AM ET.
- Author JSON-LD was already Adeola Adegbolagun with alternateName “Brother Ade”. No author change.
- The renderer has no button shortcode, so the closing call to action is a normal link to `https://hebrewmentor.haday.app/login`.
- Blog pictures stay on `images.haday.app`. No image files were committed.

### Tests actually run

On 25 Dec 2026, in `/agent/repos/haday`:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 870 tests, 865 pass, 0 fail, 5 skipped
- `npm run build` — exit 0. `db:migrate` printed `DATABASE_URL not set — skipping (the PGLite fallback migrates itself).`

Local PGLite: `/blogs/emmanuel-god-with-us` returned 200. The eight jump links each matched a heading id. `עִמָּנוּ אֵל` rendered in one `lang="he" dir="rtl"` span. The manger figure followed the Fourth Movement heading. The call to action followed Conclusion. `/sitemap.xml` listed `https://hebrewmentor.haday.app/blogs/emmanuel-god-with-us`.

The R2 objects still returned 404 at verification time, because the Chairman is uploading them. Local screenshots filled those three URLs from the source files without adding them to the repo.

### Next step

Do not merge until Derek replies with a merge go-ahead. Merging to main auto-deploys via `.github/workflows/main_haday.yml`. The live pictures appear only after the three R2 objects are uploaded.

## New-user onboarding wizard

Branch: `cursor/onboarding-wizard-5082`

Code commit: `0501f87` (`0501f874b388321a8405387d6dd7d8a423e27612`). This note follows that commit. The first onboarding commit was `7c9a402` (`7c9a4021b0686c724583eb450e39c44db3a8ab67`).

Started from `main` at `75f9080` (`75f9080f8a9802dc2569a9858df00f92cf3ab3ba`).

Nothing was merged. Nothing was deployed. No password, secret, or host setting is in this note.

### What this branch does

Create account asks only for name, email, password, and the age/privacy tick, plus Google and X when those buttons are offered. The old "How did you hear about HaDay?" path questions are gone from Create account and from `/`.

A signed-in account whose `learner_path.path` is empty sees one pop-up on first sign-in. That includes a new email, Google, or X account, and an existing account that still has no path. The owner and a returning student who already has a path do not see it.

The pop-up asks two separate questions:

1. How did you hear about HaDay? College or school, Online Bible school, or Internet or a friend. The answer is required and saved. It does not choose the path.
2. Why are you studying Hebrew? Academic / schoolwork confirms the Grammar Path. Personal study or non-academic Hebrew school shows Grammar Path and Scripture Path side by side, with no default recommendation. The student picks one and confirms.

Confirming saves `path`, `heard_source`, and `study_purpose`, then opens `/bbh` or `/iibs`. A second Confirm at the same moment does not overwrite that row. The losing save returns "This account already has a study path."

### Files

- `src/routes/login.tsx` — Create account no longer asks referral or path questions, and no longer stores `haday-path-intent`
- `src/routes/index.tsx` — signed-in students with no path wait for the pop-up instead of the old chooser
- `src/components/onboarding-wizard-modal.tsx` — the accessible first-sign-in dialog
- `src/components/signed-in-shell.tsx` — shows the pop-up on any signed-in page while the path is empty. This file is outside the original list because the pop-up has to appear even if the student opens Account before finishing
- `src/lib/onboarding.ts` — labels, purpose routing, validation, and the save that refuses a signed-out caller or an already-set path
- `src/lib/path.ts` — heard source no longer maps to a path; the home chooser is for a visitor or the owner
- `src/lib/path-names.ts` — Create account line no longer ties a referral to a path
- `src/lib/learner-path.ts` — runtime columns stay in sync; `choosePath` saves the onboarding answers
- `migrations/0018_onboarding.sql` — nullable `heard_source` and `study_purpose`
- `scripts/onboarding.test.mjs` — happy paths and negative cases
- `scripts/path-ladder.test.mjs`, `scripts/google-sign-in.test.mjs`, `scripts/x-sign-in.test.mjs` — old path-intent assertions updated
- `docs/HANDOVER.md` — this section

### Decisions

- Heard source is stored and never used to decide Grammar Path or Scripture Path.
- Academic study always opens the Grammar Path. Personal study shows both paths with no recommendation.
- `choosePath` now refuses an overwrite instead of returning the path already stored.
- The insert uses `on conflict (user_id) do nothing`. If no row is inserted, the save returns the same friendly already-placed message. Confirm stays locked while a save is in flight.
- The pop-up is mounted in the signed-in shell so it still appears if the student opens a shared page before finishing.
- `docs/ASBUILT.md` still describes the old Create account path questions. It was left unchanged because it was outside the listed scope.

### Tests actually run

On 24 Dec 2026, in `/agent/repos/haday`, after the double-save fix at `0501f87`:

- `npm run typecheck` — exit 0
- `node --test scripts/onboarding.test.mjs` — 15 pass, 0 fail
- `node --test scripts/*.test.mjs` — 863 tests, 858 pass, 0 fail, 5 skipped
- `npx eslint src/lib/onboarding.ts src/components/onboarding-wizard-modal.tsx scripts/onboarding.test.mjs --max-warnings 0` — exit 0
- `npm run build` — exit 0. Vite and Nitro finished. `db:migrate` printed `DATABASE_URL not set — skipping (the PGLite fallback migrates itself).`

The earlier checks on `7c9a402` still stand: `npx eslint` on the onboarding files exited 0, `node scripts/audit-lemmas.mjs` exited 0, and PGLite applied `migrations/0018_onboarding.sql` twice.

The checks reject a signed-out caller, a missing or invalid `heard_source`, a missing or invalid `study_purpose`, academic study saved as Scripture Path, and an overwrite of an already-set path. Two concurrent saves for the same new user leave one stored path and return the friendly already-placed message for the other save.

### What the screens showed

A local production server on port 8093, mail disabled, with a test mailbox. Create account shots also match the shorter form.

- Create account, desktop and 390px: name, email, password, and the age tick. No referral question.
- After first sign-in, the pop-up asked how they heard, with the three clean labels and no path names.
- The second question asked why they are studying Hebrew.
- Academic study showed a Grammar Path confirmation.
- Personal study showed Grammar Path and Scripture Path together, neither preselected.
- After confirming Grammar Path, `/` no longer showed the pop-up.

### Next step

Do not merge until the Chairman says yes. Merging to main auto-deploys via `.github/workflows/main_haday.yml`.

## Semester 2 Quiz myself

Branch: `cursor/semester2-self-quiz-79e0`

Code commit: `9d32f48` (`9d32f48b937fe39b4cc8896a4eb8692a9e1d422f`). This note follows that commit.

Started from `main` at `d1200c9` (`d1200c90b3db931a9a4ad4864c77a382b6530edf`).

Nothing was merged. No account was created. No password, secret, or Azure setting is in this note.

### What this branch does

Semester 2 can open Quiz myself and combine chapters 20–35 into one sitting. Semester 1 still picks weeks and chapters 1–19. The Practice hub in both rooms now has a Quiz myself card right after Quiz. Special sets stay under that new card, so Quiz and Quiz myself sit together.

- `/self-quiz` is on the Semester 2 study list. Hall mode still sends it to `/bbh`. `/cards` stays closed in Semester 2.
- `itemsForTerm2Chapters` reads `VOCAB_S2` only. Chapters 20–35 yield 205 cards: the one repeated lemma `פָּלָא` is kept once, and the ten consonant-sharing pairs stay. An empty chapter list returns no words. Semester 1 `itemsForChapter(20)` is not used.
- Four-choice traps on Semester 2 Quiz myself use the selected mix and `VOCAB_S2` as the fallback pool, so a 1–3 card weak retry does not pull Semester 1 glosses. `/quiz` still uses the default Semester 1 fallback; that change is deferred.
- Switching semesters remounts the page (`key={term}`), so the mix, deck, and weak list reset. A miss stored on `s2-32-3` still leads a 24+32 mix, because both `פָּלָא` ids share one rank.
- Semester 1 Final exam vocab stays on Semester 1. The Semester 2 mix has no `f-*` ids.

### Files

- `src/lib/path.ts` — `/self-quiz` on `TERM2_STUDY`
- `src/lib/vocab-s2.ts` — `itemsForTerm2Chapters` and shared `פָּלָא` rank
- `src/lib/vocab.ts` — `quizChoices` fallback pool
- `src/routes/self-quiz.tsx` — Semester 2 chapter picker, term reset, copy
- `src/components/self-quiz-play.tsx` — choice pool and fallback
- `src/components/path-hub.tsx` — Quiz myself cards
- `scripts/self-quiz.test.mjs` and `scripts/term2-room.test.mjs` — the checks below
- `docs/HANDOVER.md` — this section

### Decisions

- Build the Semester 2 mix from `VOCAB_S2`, not from `itemsForSelection`. Chapter 20 on the Semester 1 list is a different 102-word dump.
- Deduplicate with the same `hebrew` + part of speech key as `itemsForTerm2Week`.
- Keep `/quiz` on the old `quizChoices` fallback. Only Quiz myself needed the Semester 2 pool for this task.
- Rank both `פָּלָא` ids together so a later-chapter miss still leads after the mix keeps the first card.

### Tests actually run

On 22 Dec 2026, in `/agent/repos/haday`:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 847 tests, 842 pass, 0 fail, 5 skipped
- `node --test scripts/self-quiz.test.mjs scripts/term2-room.test.mjs scripts/active-study.test.mjs` — 17 pass, 0 fail

The new checks cover an empty chapter array, a 1–3 card `s2-` four-choice retry, `secondTermBlock("/self-quiz", 2)` open, hall mode back to `/bbh`, no final-exam id in the Semester 2 mix, and `key={term}` in `src/routes/self-quiz.tsx`.

### What the screens showed

Auth was off on a local production preview (`VITE_AUTH_ENABLED=false`) so the Dev User could open the rooms. No new account was created.

- Semester 2 Practice showed Quiz, then Quiz myself (“Combine chapters into one quiz.”), then Special sets. Final exam vocab was not on that list.
- Semester 2 `/self-quiz` hid Weeks, showed chapters 20–35, and with chapters 20 and 24 selected read “30 words across 2 chapters — full deck, no cap.”
- A 4-choice sitting of chapter 20 opened 15 cards. The first card `מַעֲשֶׂה` offered Semester 2 glosses only.
- Semester 1 Practice still showed Final exam vocab and Quiz myself (“Combine weeks and chapters into one quiz.”). Semester 1 Quiz myself still showed Weeks and chapters 1–19.

### Next step

Do not merge until the Chairman says yes. Merging to main auto-deploys via `.github/workflows/main_haday.yml`. `/quiz` four-choice fallback is still the Semester 1 list.

## Final exam vocab stays on Semester 1

Branch: `cursor/semester1-final-exam-vocab-4f1a`

Code commit: `6cd0e7c` (`6cd0e7cff0ee58d7911133a71cbae4d5891d51a6`). This note follows that commit.

Started from `main` at `2d36bf3` (`2d36bf308994ab5e002ab91231b98718e67a68a7`).

Nothing was merged. No account was created. No password, secret, or Azure setting is in this note.

### What this branch does

Semester 2 no longer offers the professor’s eighty-word final exam. Semester 1 is unchanged. Semester 2’s own final exam is not in this branch.

- Practice in Semester 2 no longer has the "Final exam vocab" card. Semester 1 still has it.
- The Drill "Final exam" switch shows only when the open room is Semester 1 and the student is not standing in the semester hall. Semester 2 keeps Study set, Pronouns, Suffixes, and Imperfect, four buttons in a two-by-two grid.
- A direct `/drill?set=final` link while Semester 2 is open returns to `/bbh`. The check sits before the Semester 2 study allow list, because `/drill` is on that list. Semester 1 still opens the exam. The hall still returns to `/bbh`. Pronouns, suffixes, the imperfect, and a passage drill stay open in Semester 2.

### Files

- `src/components/path-hub.tsx` — the card removed from the Semester 2 practice list
- `src/routes/drill.tsx` — the Final exam switch gated on `term === 1 && !hall`
- `src/lib/path.ts` — `secondTermBlock` sends `/drill` with `set=final` to `/bbh` when Semester 2 is open
- `scripts/term2-room.test.mjs` — the checks below
- `docs/HANDOVER.md` — this section

Saved Semester 1 sittings were not edited (`final-vocab.ts`, `final-drill-place.ts`, `etch.ts`).

### Decisions

- Close the door in the room check, not by deleting the exam list. The eighty words stay available to Semester 1.
- The `set=final` check has to run before the `TERM2_STUDY` allow list. A check after that list would never see `/drill`.
- The hall case was already `/bbh` for `/drill`. The new check does not change that.

### Tests actually run

On 18 Dec 2026, in `/agent/repos/haday`, on the tree at `6cd0e7c` (this note does not change that code):

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 839 tests, 834 pass, 0 fail, 5 skipped
- `npx eslint src/components/path-hub.tsx src/routes/drill.tsx src/lib/path.ts scripts/term2-room.test.mjs --max-warnings 0` — exit 0

The new script test is inside that 839. It splits `path-hub.tsx` at `const TERM2`, checks the Drill button source, and checks `secondTermBlock` for `set=final` as an object and as `?set=final`.

### What the screens showed

The check used the existing Dev User (`dev@example.com`), the fallback when auth is off. No new account was created. A local production preview was opened at a 390px-wide viewport.

- Semester 1 `/hub/practice` showed the "Final exam vocab" card, "The professor’s eighty words, every way."
- Semester 1 `/drill?set=final` stayed on that URL and opened the final exam drill, with the Final exam switch highlighted.
- Semester 2 `/hub/practice` had no "Final exam vocab" card. Drill, Quiz, Write, Match, and Weak words were still there.
- Semester 2 `/drill` (no query) showed Study set, Pronouns, Suffixes, and Imperfect. The Final exam switch was not on the page.
- Semester 2 `/drill?set=final` ended on `/bbh`, the Semester 2 home. The exam line was on screen for a fraction of a second, then the room check sent the page to `/bbh`. The shell that runs that check loads after the first paint.

### Next step

Do not merge until the Chairman says yes. Merging to main auto-deploys via `.github/workflows/main_haday.yml`.

## Email sign-up and the Turnstile site key

Branch: `cursor/turnstile-site-key-build-4c9f`

Code commit: `e2754dd` (`e2754dd3a3cd3122ccc1356f3701e058a1905ae1`). This note follows that commit.

Nothing was merged. Nothing was pushed to main. No Azure setting was changed. The Turnstile secret was not read, printed, or changed.

### What was broken

On https://hebrewmentor.haday.app, email sign-up returns 400 from POST /api/auth/sign-up/email with the text "Complete the check, then create the account." That line is `SIGNUP_CHECK_MESSAGE` in `src/lib/auth/signup-guard.ts`. The server runs the Cloudflare Turnstile check whenever `TURNSTILE_SECRET_KEY` is set. A request with no token fails that check.

The browser never sends a token. `TurnstileWidget` renders nothing when `VITE_TURNSTILE_SITE_KEY` is empty, and the built page has an empty key. The Dockerfile already declares `ARG VITE_TURNSTILE_SITE_KEY` and `ENV VITE_TURNSTILE_SITE_KEY`. `.github/workflows/main_haday.yml` was passing only `VITE_TRANSLATION_LAB=true` into `docker/build-push-action` `build-args`, so the image was built with a blank site key. The site key is public. The secret stays a runtime setting on the server and is not a build arg.

### What this branch does

- The image build now also passes `VITE_TURNSTILE_SITE_KEY=${{ vars.VITE_TURNSTILE_SITE_KEY }}`. That is a GitHub Actions repository variable, not a secret.
- Before the Docker build, the workflow stops the job if that variable is empty. The message names the variable and where to add it. A deploy can no longer ship with sign-up silently broken.
- On the sign-up form, when accounts are on, the server says Turnstile is required, and this build has no site key, the form shows "Sign-up is temporarily unavailable. Please try again later." Create account stays disabled. Sign in does not show that line. When the server check is off, an empty site key still leaves sign-up open. That is the local setup in `.env.example`, where both the secret and the site key are unset and the check stays off. The page learns "required" as a boolean from the existing login status call. The secret is not sent to the browser.

### Files

- `.github/workflows/main_haday.yml` — the empty-key guard, and the site key build arg
- `src/lib/turnstile-site.ts` — the message, and when the form must close
- `src/lib/auth/google-status.ts` — `turnstileRequired` is true only when the secret is non-empty
- `src/routes/login.tsx` — the message on Create account
- `scripts/turnstile-build.test.mjs` — the checks below
- `docs/HANDOVER.md` — this section

### Test choice

The repo runs `node --test scripts/*.test.mjs`. It does not render React. The regression test reads `main_haday.yml` and fails if `VITE_TURNSTILE_SITE_KEY=${{ vars.VITE_TURNSTILE_SITE_KEY }}` is missing from the Docker `build-args`. The same script also checks the decision the form uses: auth on, Turnstile required, and a blank site key must close sign-up. A present site key, a check that is off, or auth that is off must leave it open.

### Tests actually run

On 12 Dec 2026, in `/agent/repos/haday`, on the tree at `e2754dd` (this note does not change that code):

- `npm run typecheck` — exit 0
- `node --test scripts/turnstile-build.test.mjs` — 2 pass, 0 fail
- `npx eslint src/lib/turnstile-site.ts src/lib/auth/google-status.ts src/routes/login.tsx scripts/turnstile-build.test.mjs --max-warnings 0` — exit 0
- `node --test scripts/*.test.mjs` — 811 tests, 806 pass, 0 fail, 5 skipped
- `npm run build` — exit 0. Vite and Nitro finished. `db:migrate` printed `DATABASE_URL not set — skipping` and exited 0

A local production build with no site key, served with a non-empty Turnstile secret, showed the unavailable sentence on Create account. The Create account button stayed disabled after a path was chosen and the age box was ticked. Sign in did not show the sentence. The same build with no secret left Create account enabled and did not show the sentence. No account was created. The secret used for that check was a local stand-in, not the live secret, and it is not written here.

### Manual step before merge

Add the repository variable `VITE_TURNSTILE_SITE_KEY` (Settings > Secrets and variables > Actions > Variables) with the public site key that matches the Turnstile secret the server already uses. Do not put that key in a secret, and do not change the server secret. Merging to main runs `.github/workflows/main_haday.yml`. If the variable is still empty, that job fails before the image is built, and the live site stays on the current image.

Do not merge until that variable is set and the owner says yes.

## Demo accounts for a design reviewer

Branch: `cursor/admin-create-demo-account`

Code commit: `925630a` (`925630ab0e587b7d2586e8bf254fbbac881dafc4`). This note follows that commit.

Nothing was merged. Nothing was deployed. No live account was created. No Azure setting, GitHub secret, workflow, environment variable, or database schema was changed.

### What this branch does

The course owner can open /admin and press Create demo account. The server makes one student login the reviewer can use without a confirmation email and without the sign-up check. The email and password are shown once on that page. A Demo badge marks the row. Remove on that row deletes the account, including its path.

### Files

- `src/lib/demo-account.ts` — label, email, and password rules, the hourly limit, and the single-use request id
- `src/lib/admin.ts` — `createDemoAccount`, and `removeUser` also deletes the `learner_path` row
- `src/routes/admin.tsx` — the Demo account panel, the once-only card, and the Demo badge
- `scripts/demo-account.test.mjs` — the checks below
- `docs/HANDOVER.md` — this section

### Decisions

- No migration. Demo rows use the existing user, account, and learner_path tables.
- The email domain is the fake `demo.haday.app`. A real mailbox is not required.
- The account is not created through POST /api/auth/sign-up/email. That path runs the Turnstile check, the mailbox check, and the confirmation mail, and those are the parts that are broken on the live site. The owner action writes the user through Better Auth's own adapter and marks the email already confirmed.
- At most 5 new demo accounts per owner per hour, in memory on that server. At most 10 demo accounts in the database. A repeated request id does not make a second account.
- Grammar Path can be Semester 1 or Semester 2. Scripture Path does not use a semester.

### Tests actually run

On 12 Dec 2026, in `/agent/repos/haday`, after `npm ci`, on the tree at `925630a` (this note does not change that code):

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 809 tests, 804 pass, 0 fail, 5 skipped
- `node scripts/audit-lemmas.mjs` — exit 0 (`lemma audit { a: 4, b: 2762, c: 0, d: 12993, e: 0, f: 760, g: 6572, h: 0 }`)
- `npx eslint` on the file list in `.github/workflows/checks.yml`, with `--max-warnings 0` — exit 0
- `npx eslint src/lib/demo-account.ts src/lib/admin.ts src/routes/admin.tsx scripts/demo-account.test.mjs --max-warnings 0` — exit 0

The new script's 10 tests are inside that 809. They cover the password shape, demo email detection, the hourly limit, the cap of 10, a repeated request id, the owner guard, sign-in on local PGLite, and that the password is not what is stored.

### Leaderboard

/leaderboard lists every account for any signed-in classmate. Names only, no emails. A demo named "Demo · Reviewer" shows as "Demo ·." The Grammar Path page (/bbh) shows the same list's top five as Class board. This pull request does not change that screen. /admin and /admin/use stay owner-only. /admin/use lists a name only after that account has saved study progress.

### Not verified

A browser walk-through on the local preview was not done. Opening /admin and signing in as the reviewer needs a confirmed owner session. Confirming one would need the verification link, and mail to a real inbox was not sent. Sign-in was checked on local PGLite through Better Auth instead.

### Next step

Chairman says merge. Merging to main auto-deploys via `.github/workflows/main_haday.yml`.

The Translation Lab stays live. This branch adds the 39 Tutor-approved Genesis 26–29 items. Do not merge it. Merge waits until Derek (DevOps) replies `merge`.

Branch: `cursor/translation-lab-genesis-26-29-dcde`

Started from `origin/main` at `a4c6187` (`a4c61876e95841e05c53528796a1f3e715e0c05a`), the merge of PR #280 (Genesis 22–25).

Commits on this branch:

- `68e6ec5` (`68e6ec5ead05de375114e9d3757513f8872b5c3b`) adds the 39 items.

This note follows that commit. No secrets are in this note.

## What this branch does

A student can open 194 verses, in Genesis order: the 155 already live from Genesis 1–25, then 39 from Genesis 26–29. The production flag stays `VITE_TRANSLATION_LAB=true`. The Listen card line stays “Translate Genesis 1:3 word by word.” No other screen was redesigned. The grading engine is unchanged.

Chapter counts in the new catalog: Genesis 26 has 10, 27 has 8, 28 has 6, and 29 has 15. Genesis 26:18, 28:6, 29:10, 29:13, and 29:21 are not among them. Genesis 3:10 and Genesis 16:2 are not in this diff.

## Decisions

- The new items are one catalog, `data/translation-lab/gen-26-29.json` (39), the same LabVerse shape as `gen-22-25.json`. `verse.ts` loads it after Genesis 22–25 and still exports `GEN_1_3` as Genesis 1:3. `gen-1-3.json`, `gen-4-6.json`, `gen-7-9.json`, `gen-10-13.json`, `gen-14-17.json`, `gen-18-21.json`, and `gen-22-25.json` are byte-for-byte the files from `a4c6187`. Their sha256 values are still `a976f9e06be9bd9d849f146c8bdae2742be1074b55b4850a846fec04a691f92c`, `219f784f29547fd9d5de3964f8abfcf9e904b0123dcff992a04c43fadb64422f`, `29eaed2fe07abbe9d5831e9f6901fc41e0963553da5569984c2b0cc4f6c9b1b9`, `b82351a127f0dbdb38845c81ebaba20ce5307fbcbfe2df526c39fdf546696f31`, `46f3071c37b932cebbf75f2ff99d04e1c389257660cb9dfde3cfd745e60c4e9f`, `97ae13184470c6820e07296b690504cc7384134e894dbfaa1dd5db0c882e9e90`, and `17fee875c3b99ba6341b3fd8e2ae91988eb0a0787608a753857c9a140ee1476d`.
- The review `draft` block and the top-level review keys were not copied. Hebrew fields were copied by script from the Tutor-approved v0.3 JSON, not retyped. Nothing was NFC-normalized. The stored text matches `data/wlc/Gen/{26,27,28,29}.json.gz` in the stored byte order. The OSHB pin stays `3d15126fb1ef74867fc1434be1942e837932691f` and the dataset stays `1.2.0`.
- The input file checked out before the copy: Genesis 26–29 md5 `5552d8f5bef2532ac2f35575ac234986` (39 items: 10, 8, 6, 15; 382 chunks).
- `sentenceAlsoDivineName` is set on the 7 verses that had it in the input: Genesis 26:2, 26:12, 26:22, 26:25, 28:16, 29:31, and 29:32. On all 7, both sentences say “Adonai” and the smooth sentence does not already say “the LORD”. The other 32 new verses omit the flag.
- The student notes that already fit the schema were kept: `readNotes` on Genesis 26:4 (word 12), 26:22 (word 18), 27:36 (word 6), 28:3 (word 1), 28:22 (word 15), 29:23 (word 10), and 29:25 (word 16). No new verse has `learnerNote`, `displayTogether`, or a qere.
- Wrong tiles were copied as given, including the 11 tiles whose text is “Israel” (Genesis 27:11 c2, 27:22 c2, 27:36 c5, 27:41 c3, 27:41 c14, 28:10 c2, 28:16 c2, 29:1 c2, 29:4 c3, 29:20 c2, and 29:28 c2).
- YLT and WEB on every new item match `data/paradigms/ylt.json` and `public/tanakh/books/Gen.json`. Each `readings.jps` was copied into `data/translation-lab/jps1917/GEN.{chapter}.{verse}.txt`. Those strings name the same BibleNLP/ebible public-domain export already cited in `SOURCES.md` (commit `7c76696`). `SHA256SUMS` pins the new catalog and all 194 pin files. The new catalog sha256 is `5a87a259f48505202d71febc0f712caf87e18336812bd5afa3849af7c8e8742b`.
- The lab test still grades every item. Where a smooth sentence already says “the LORD” and does not say “Adonai”, the “replace Adonai with God” check is skipped, because that replacement would leave the string unchanged. Verses whose model says “Adonai” still reject “God” and still accept “the LORD” when the flag is set. `src/lib/translation-lab/grade.ts` was not edited.
- `docs/ASBUILT.md` does not describe the Translation Lab, so it was not edited. `CHANGELOG.md` was not edited.

## What did not fit the schema

Nothing in the live item bodies was rewritten. These input keys are review-only and are not LabVerse fields, so they are not in the catalog:

- On each item: `draft`.
- Inside `draft.chunks`: `roleLabel` (the Tutor’s chunk labels), `literalSource`, `wrongWhy`, `alsoProposed`, `hebrew`, and `questionForTutor`. The lab has roles, not a separate labels field.
- Also inside `draft`: `number`, `grammarPoint`, `whyThisVerse`, `mainVerbs`, `idioms`, `tutorNotes`, `divineNameNote`, `publishedReadingOverlaps`, `appTestConflicts`, `gradingKey`, `versemap`, `dataOverrides`, `questionsForTutor`, `tutorVerdict`, and `jpsPin`.
- Top-level: `_readme`, `version`, `proposed`, `lastUpdated`, `preparedBy`, `oshbPin`, `oshbDataset`, `hebrewSource`, `labRoles`, `labParticles`, `labParticlesSource`, `selectionRule`, and `openQuestionsForTutor`.

Every content field that is a LabVerse field was kept as given: words, text, chunks (`literal`, `smooth`, `also`, `smoothAlso`, `roles`, `particles`, `wrong`, `wrongSource`), `readNotes`, `readings`, `sentenceLiteral`, `sentenceSmooth`, and `sentenceAlsoDivineName`.

The stored Hebrew is often not NFC (39 verse texts and 246 word surfaces). That matches the WLC files. The screen still shows the existing NFC face (`wordFace` / `verseHebrew`).

## Tests actually run

On 7 Dec 2026, in `/agent/repos/haday`, on the tree at `68e6ec5` (this handover edit does not change lab code):

- `npx tsc --noEmit` — exit 0
- `npx eslint src/lib/translation-lab/verse.ts src/lib/translation-lab/grade.ts src/components/translation-lab-open.tsx scripts/translation-lab.test.mjs --max-warnings 0` — exit 0
- `node scripts/audit-lemmas.mjs` — exit 0
- `node --test scripts/translation-lab.test.mjs` — 13 pass, 0 fail. That run grades all 194 items: chunk roles, Say (literal and `also`), Assemble, Smooth (including every `smoothAlso`), the model sentences, and the “the LORD” form wherever `sentenceAlsoDivineName` is set and the model says “Adonai”. Genesis 1–3 `flowingSentences` lists match the old “Adonai God” → “the LORD God” result. One test checks the Genesis 4–9 Hebrew samples. A second checks 16 Hebrew samples from Genesis 10–17, including Genesis 16:2 word 16 (tsere bytes `D6 B5`, not segol). A third checks 16 Hebrew samples from Genesis 18–21. A fourth checks 16 Hebrew samples from Genesis 22–25. A fifth checks 16 Hebrew samples from Genesis 26–29, 13 of them not NFC, as raw UTF-8 against the new catalog
- `node --test scripts/*.test.mjs` — 799 tests, 794 pass, 0 fail, 5 skipped

Browser, on `http://127.0.0.1:8091/listen/lab`, with `VITE_TRANSLATION_LAB=true` and `VITE_AUTH_ENABLED=false`, after College or school, the Grammar Path, and Semester 1. Port 8080 was already taken by another dev server, so this server used 8091.

- The verse buttons are the 194 refs in the order above. 26:2 follows 25:34. There is no 26:18, 28:6, 29:10, 29:13, or 29:21 button. The last button is 29:32.
- Genesis 26:2, Genesis 29:1, and Genesis 29:32 each show that heading. The Hebrew line on screen equals the NFC form of the stored verse text (104, 64, and 148 code points). The stored bytes stay the WLC order.
- The lab is not closed.
- `/listen` showed the road player and no Translation Lab card. `/hub/listen` showed the card, and its line is still “Translate Genesis 1:3 word by word.”

No production host was changed. No mail was sent.

## How to test locally

Do not copy production settings. Do not set `DATABASE_URL`, `RESEND_API_KEY`, `SENDGRID_API_KEY`, `SMTP_USER`, or `SMTP_PASS`.

```bash
git checkout cursor/translation-lab-genesis-26-29-dcde
npm ci
export HADAY_MAIL_DISABLED=1
export VITE_AUTH_ENABLED=false
export VITE_TRANSLATION_LAB=true
npm run dev
```

Open http://localhost:8080/listen/lab and choose the Grammar path and Semester 1 if the app asks. The lab is closed if `VITE_TRANSLATION_LAB` is not `true`.

## Next step

Leave the pull request open. Derek (DevOps) merges it by replying `merge`.

## Step 2a

Branch: `cursor/step2a-copy-batch-ec36`

Code commit: `253ee4f` (`253ee4f82e15247061d0565f46c4a8b96e04ed87`).

Started from `origin/main` at `1081538` (`10815385458e61a08008d2d0e7baf800a3f22b2a`). PR #284 had not merged, so the baseline is 811 tests (806 pass, 5 skipped).

Nothing was merged. Nothing was deployed. No database, auth rule, or road-list data was changed.

### What this branch does

Labels and short copy on the signed-in screens.

- The More menu item Suggest a feature no longer shows the line Class inventory.
- The Semester 2 exam page links Back to Chapter N, using that exam's own chapter, to `/study/term2/$chapter`. The locked view still shows the Chapter N−1 exam button. The shared room link is unchanged.
- The Verb Lab card says "Start here: the seven stems" on a fresh account. With progress and nothing due, it says "Continue:" and the English stem name for this path. If the stem cannot be read, it keeps "Next: Continue where you stopped". Due forms keep "Next: N forms due".
- `/iibs` still says Thirty lessons and that level's word count. `/iibs/road` says the listening-word count, then a visible note: the level count, and that repeats are removed for listening. Both numbers come from the lists. The page heading is "Listen on the road". The single set is plain text, "Level" plus the current level, because that page cannot switch levels. The road decks on the Grammar Path are unchanged.
- Scripture Learn builds "{N} lessons in Level {X}" from `iibsWeekCount` and the open level. With no level yet, the earlier sentence stays.
- Parsing Lab Guided and Independent: the selected mode is deep green with a check and `aria-pressed`. The other mode keeps the surface fill and gains a 1px ink border.
- Semester 2 Learn says "Semester 2: derived stems. Start with the next chapter."
- Semester 1 home intro says only "Your next step is below." The heading keeps "learn the words that open the text." The How to use HaDay link stays.
- The road heading is "Listen on the road · Level" plus the open level. The loose level line is gone. The empty "This level" card is gone; the link stays as plain text. The blurb says the list loops until you stop, and only that level's words play.
- Visible labels say "Daily keep (Zakhor)" and the guide tool says "Lexicon". The Hebrew kicker on /keep is unchanged.
- `docs/ROADMAP.md` title now says HebRabbAi. `scripts/brand-spelling.test.mjs` fails if the old capital-I spelling appears in `src/` or `docs/`, and it skips route ids, slugs, and migration files.

### Decisions

- The listening note is visible text, not a hover-only tip.
- The exam back link is local to the exam page so other pages keep the room link.
- Stem names use the English face only.

### Tests actually run

On 12 Dec 2026, in `/agent/repos/haday`, on this branch:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 824 tests, 819 pass, 0 fail, 5 skipped

Rebased onto main `2082e72`. The baseline there is 812 tests (807 pass, 5 skipped). This branch is 12 tests above that baseline. The new checks are `scripts/brand-spelling.test.mjs` and `scripts/step2a-copy.test.mjs`.

Screenshots are from a local production build with auth disabled. No account was created. Before shots are main at `2082e72`. The Vercel preview is behind SSO, and this connection got 403, so that preview was not used.

### Fix round 2

- The shared Dark control rules live on this branch only, on the named hooks `.seg-tab-on`, `.dark-seg-on`, and `.dark-seg-off`. Parchment in those rules is the literal `#f6f1e8`. Gold is `#c9a45c`. Later pull requests add the hooks to their own controls and do not copy the rules.
- The selected Scripture tab (Levels, Reading, Reading Lab) uses `.seg-tab-on` in every lamp.
- The header help button, the reading speed chip, Drill unknowns, the road Play button, and the music chips use the Dark hooks. Unselected music chips have a 1px ink-brown border in Light and Dim.
- The "This level" link is removed. It only returned to the level list, and that page does not describe this level's words or the loop, so it is not "About this level".
- The listening count is body text on its own line.

### Fix round 3

- The road count breaks after "listening words." The level-count sentence starts on the next line, still at body size.

## Step 2b

Branch: `cursor/step2b-repeated-cards-ec36`

Code commit: `1ee3801` (`1ee3801f1d62c7d101f630904ec23e0f31c0a0af`).

Started from `origin/main` at `1081538` (`10815385458e61a08008d2d0e7baf800a3f22b2a`). PR #284 had not merged, so the baseline is 811 tests (806 pass, 5 skipped). This branch does not include step 2a. Merge 2a first, then rebase this branch.

Nothing was merged. Nothing was deployed.

### What this branch does

Repeated cards come off the hubs.

- The Verb Lab card stays on Grammar Learn and on Scripture Learn (`/iibs/learn`). It is gone from Grammar Practice and Play, the Semester 1 home, both Scripture level screens, Scripture Practice, and Scripture Play.
- Six quiz and drill cards become three cards under "Special sets": Independent pronouns, Pronominal suffixes, and Qal imperfect suffixes. Each card has a Quiz link and a Drill link with the same `set` value as before. The selected segment is deep green with a check and `aria-pressed`.
- Those three cards stay on Semester 1 Practice, Semester 2 Practice, and Scripture Practice (`/iibs/study/$level`). They are removed from the other lesson, study, game, and level pages, including `/iibs` and the Scripture week page.
- No second "Drill unknowns" control was on the word card. The word card still says "Drill this lemma" or "Drill the lemmas this passage needs". The reading bar still says "Drill unknowns" once per path. Those were left as they are.

### Tests actually run

On 12 Dec 2026, in `/agent/repos/haday`, on this branch:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 813 tests, 808 pass, 0 fail, 5 skipped

Rebased onto main `2082e72`. The baseline there is 812 tests (807 pass, 5 skipped). This branch is 1 test above that baseline. The new check is in `scripts/independent-pronouns.test.mjs`. Older hub assertions in the verb-lab, paradigm, term2-room, pronominal-suffix, and imperfect-suffix scripts were updated because they locked the removed cards.

Screenshots are from a local production build with auth disabled. No account was created. Before shots are main at `2082e72`. The Vercel preview is behind SSO, and this connection got 403, so that preview was not used.

### Fixes

- Quiz and Drill are buttons that only choose the mode. Start quiz or Start drill is the link that leaves the page.
- The Special sets heading is small caps, left aligned, and sits on a card band in Dark mode.
- The Play hub's "How this room works" link has a chevron.
- Dim hub and special-set cards use a cream fill, `#f6f1e4`, on `.dim-cream-card` only. The `--color-card` token stays `#ddd4c4`. The framed-text check now expects that class on the guide panel.
- The Quiz and Drill toggles, and the Start link, use the literal deep green `#2f4a42`, parchment `#f6f1e8`, and ink brown `#1c1814`. Dark mode's primary token is sage, so the tokens would have flipped the selected state.

### Fix round 2

- The Quiz and Drill toggles and the Start link carry `.dark-seg-on` and `.dark-seg-off`. The colour rules stay on #285. This branch does not copy them.
- On Semester 2 hubs, "How this room works" is a slim row with a ▸ chevron, the same mark the Play hub already shows.

### Fix round 3

- The test no longer asserts that `styles.css` lacks `.dark-seg-on`. That rule lands from #285 on rebase.

## Step 2c

Branch: `cursor/step2c-drill-translation-lab-ec36`

Code commit: `4ae7be5` (`4ae7be5b6193b3fc4fe8ce64dfc8b0cf627ea637`).

Started from `origin/main` at `1081538` (`10815385458e61a08008d2d0e7baf800a3f22b2a`). PR #284 had not merged, so the baseline is 811 tests (806 pass, 5 skipped). This branch does not include steps 2a or 2b. Merge those first, then rebase this branch.

Nothing was merged. Nothing was deployed. No verse text, gloss, or grading was changed.

### What this branch does

- An empty Drill page, Grammar and Scripture, sits on a parchment panel and says "Nothing to drill yet. Tap a word you don't know in the Reading Lab and it will wait for you here."
- "Open Genesis 1" and "Choose a chapter" show only when the open term is Semester 1 and the student is not in the hall. Scripture goes to `/iibs/wlc`. Grammar goes to `/listen/read`. Semester 2 does not get those buttons. Grammar still has "Study set". Scripture still has "Back to the reading" when a return path is set.
- Semester 2 outside the hall may open exactly `/listen/lab`. The hall still sends that path to `/bbh`. `/listen/read` stays closed for Semester 2.
- The Listen hub shows the Translation Lab card in Semester 2 when the flag is on. The line is "Translate Genesis verse by verse."
- The lab lists 194 verses in 29 chapter groups. Only the open chapter is expanded until its heading opens the others. There is no Continue button. The six-step row still marks the current step. The inner `<main>` elements are `<div>` elements. No fourth Scripture tab and no Learn link on the lab page.

### Tests actually run

On 12 Dec 2026, in `/agent/repos/haday`, on this branch:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 816 tests, 811 pass, 0 fail, 5 skipped

Rebased onto main `2082e72`. The baseline there is 812 tests (807 pass, 5 skipped). This branch is 4 tests above that baseline.

Rebased again onto main `c8fefc8` after #285 and #286. On 13 Dec 2026, `npm run typecheck` exited 0 and `node --test scripts/*.test.mjs` reported 829 tests, 824 pass, 0 fail, 5 skipped.

Screenshots are from a local production build with auth disabled. No account was created. Before shots are main at `2082e72`. The Vercel preview is behind SSO, and this connection got 403, so that preview was not used.

### Fixes

- The lab's only back link is "‹ Back" at the top left. The Grammar lab goes to /hub/listen. The Scripture lab goes to /iibs.
- Each chapter heading is its own disclosure. The open verse's chapter starts expanded. No lab position is saved (the verse is React state only), so the Continue button stays out.
- The current step has a deep-green fill (`#2f4a42`, parchment text) and sits inside the work card. The colour is literal so Dark mode does not turn it sage.
- An empty Grammar Drill page links "‹ Practice" to /hub/practice, and the old Study set link is "Open the study set". An empty Scripture Drill page links "‹ Reading Lab" to the reading when `back` is set, otherwise /iibs/wlc. That replaces "Back to the reading".

### Fix round 2

- Each chapter heading shows ▸ when closed and ▾ when open, with a parchment hover and a deep-green focus outline. Each heading keeps its own aria-expanded and aria-controls.
- The empty Grammar Drill no longer renders StudyMenu. The top-left "‹ Practice" link stays. StudyMenu remains on a sitting that has words.
- The current step and "Mark the chunks" carry `.dark-seg-on`. The colour rules stay on #285.

### Fix round 3

- Each chapter row has the hook `.lab-chapter-row`. In Dark, hover is a transparent underline, and keyboard focus uses the gold outline `#c9a45c`. Light and Dim keep the parchment hover and the deep-green outline.

## Step 2d

Branch: `cursor/step2d-genesis-labels-ec36`

Code commit: `0ce013c` (`0ce013ce31a769c0e17394f50c12cf6a211e5d3d`).

Started from `origin/main` at `1081538` (`10815385458e61a08008d2d0e7baf800a3f22b2a`). PR #284 had not merged, so the baseline is 811 tests (806 pass, 5 skipped). This branch does not include steps 2a, 2b, or 2c. Merge those first, then rebase this branch.

Nothing was merged. Nothing was deployed. `lookupStrong` still returns null when an entry is missing and when the load fails.

### What this branch does

- The lexicon card shows a small spinner with the screen-reader text "Opening the lexicon". After about 4 seconds it adds "Still looking…". After about 10 seconds, or when the load fails, it shows Try again. Try again clears the cached failed chunk and fetches again. A word with no entry still says "No lexicon entry for …".
- The failed load is its own result, separate from a missing entry.
- A previous arrow at the first verse or first chapter is a faded ink glyph, `aria-disabled`, and stays focusable. The tip "This is the first verse" or "This is the first chapter" opens on hover and on keyboard focus. The next arrow uses the same treatment at the end of the range. The word-card drill links are unchanged.

### Fixes

- The chapter tip is portaled to `document.body` with a fixed position from the button's rectangle, so the toolbar's overflow row cannot clip it. Each tip is linked with `aria-describedby`.
- Verse arrows blocked because the chapter has no timings say "Verse-by-verse steps aren't ready for this chapter yet." End-of-range tips stay "This is the first verse", "This is the last verse", and "This is the last chapter".
- The outline box is gone. A blocked arrow is `text-ink/40` on the ink glyph, which follows each lamp. This reverses the earlier "no reduced opacity" note, by the Curator's decision. A working arrow stays full ink.
- A failed lexicon load says "The lexicon didn't load." with a deep-green Try again button. The BDB header is inside the ready branch, so it stays hidden while the load has failed. A missing entry still says "No lexicon entry for …".
- On a phone-width screen the word card starts below the toolbar (`top: 7.25rem`) and ends above the dock, so its top is not clipped.
- Dark mode only: `html[data-lamp="dark"] .manuscript-light` uses aged vellum `#e8d7b8` for the sheet, the radial highlight, and the inset ring. Hebrew stays `#2a2118` and verse numbers stay `#6d5644`. Unknown words are forced back to `#705848`, because the dark lamp otherwise paints them `#b5a48c`, which is 1.72:1 on this tan. Light and Dim sheets are unchanged. Measured contrast is recorded on the pull request.

After these fixes, `npm run typecheck` exited 0 and `node --test scripts/*.test.mjs` reported 815 tests, 810 pass, 0 fail, 5 skipped. That is 3 above the 812 baseline on main `2082e72`.

### Tests actually run

On 12 Dec 2026, in `/agent/repos/haday`, on this branch:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 815 tests, 810 pass, 0 fail, 5 skipped

Rebased onto main `2082e72`. The baseline there is 812 tests (807 pass, 5 skipped). This branch is 3 tests above that baseline. The new checks are in `scripts/step2d-genesis.test.mjs`.

Rebased again onto main `1172166` after #285, #286, and #287. On 13 Dec 2026, `npm run typecheck` exited 0 and `node --test scripts/*.test.mjs` reported 832 tests, 827 pass, 0 fail, 5 skipped.

Screenshots are from a local production build with auth disabled. No account was created. Before shots are main at `2082e72`. The Vercel preview is behind SSO, and this connection got 403, so that preview was not used.

### Fix round 2

- The phone word card stays anchored at the bottom. The base rule has no top, and its height is capped so the verse stays visible above a short card. The scroll uses the card's real top, so the picked word clears the dock as well as the card. The wide-screen sheet cap is unchanged.
- Lexicon Try again uses deep green `#2f4a42` and parchment `#f6f1e8`, plus the `.dark-seg-on` hook. The colour rule stays on #285.
- "Drill the lemmas this passage needs" and "Parse this verse" are separate links, stacked.
- "The recording did not load." sits in the player bar, in a polite live region, with Try again. Try again reloads the same audio source.
- The Dark reading panel is `#e2d0b0`. Verse numbers are `#5e4a3a`. Unknown words are `#604c3c`, lighter than the body ink `#2a2118`. The bottom-left shading stop is 0.1. Measured contrast is in the pull request.

Do not merge. The Chairman approves the merge.

## Road listening list dedupe

Branch: `cursor/road-dedupe-pointed-6fd1`

Code commit: `2830056` (`283005612a0011537dc08fe7097e72a6abb9a5ec`). This note follows that commit.

Started from `origin/main` at `f6d4f12` (`f6d4f124abca5ef9ff302d012557bde5309094ef`), after step 2 PRs #285, #286, #287, and #288. The kicker assertion in `scripts/iibs-road.test.mjs` already read "Listen on the road" on that main, so it was left as step 2a wrote it.

Nothing was merged. Nothing was deployed. Lesson data, `src/lib/listen.ts`, audio files, the neural manifest, and `vocab-clips.json` were not edited.

### Findings

The road list treated two words as the same when they shared consonants, because the dedupe key and the audio lookup both used `foldFinals(lettersOnly(...))`. Level A had 481 words in the lessons and 453 on the road. Some kept cards played another word's recording.

Pointed form (NFC, cantillation U+0591–U+05AF removed, vowel points kept) plus the road gloss gives one card per different word. The two Baal rows in Level A share a pointed form and one gloss is "Baal"; they become one road card, "owner, lord, husband; Baal". That pair is found from the lesson data. `src/lib/iibs-vocab.ts` is unchanged.

E 28.7 still drops because its gloss is empty after `roadGloss`. B keeps one true repeat (the same pointed form and the same gloss twice). "All" dedupes across levels with one shared set, so it is 1654 rather than the sum of the levels (1658).

A clip id is used only when the recording that would actually play is that card's word. A neural Hebrew clip counts when the vocab pointed form matches. An Open Hebrew Bible lemma clip counts only when its `he` matches under the same spelling rules. An id with neither counts, because it can only play a server clip for its own id or the device voice. `azar` and `sipper` do not count: their Open Hebrew Bible clips say a different word, and they have no neural clip. Dagesh or mappiq may differ only for `attah-now`. Holam and vav code-point order is the same word. Meteg is ignored. No other difference is ignored.

Road card ids `iibs-a-N` are counters, so the extra cards renumber them. The only thing keyed to them is the saved road position (`listen.ts` `POS_KEY`, an index in localStorage). A returning listener may resume a few cards off. That is acceptable.

### Decisions

- Dedupe key is the pointed form plus `roadGloss`. The first row in lesson order is kept. An empty gloss is still dropped.
- The Baal merge is only on the road card. The gloss is the owner's road gloss, then "; Baal".
- The same `one()` path applies to B–E and "all".
- Audio candidates are the full `VOCAB` list, not only `bbhVocab()`, so chapter 20 ids such as `bara` and `or` can match. `hebrewAlts` are not used. " / " spellings and comma spellings are tried, and a trailing hyphen is ignored, so the prefixes keep `be`, `ke`, and `le`.
- Preference when two ids match: `bbhVocab()` first, then a neural Hebrew clip, then vocab-list order. The two Level A "with" and direct-object cards share `et-with`. The merged Baal card uses `baal`. The Level A "now" card (14.13) keeps `attah-now`.
- If no candidate's playing clip is the card's own word, `heVoiceId` is undefined and the device voice speaks the card.
- The road blurb no longer says that repeats were removed. It shows "Level A · {N} listening words." with N from `current.items.length`.

Road note wording needs The Curator · Design Critic review; the note was removed and only the plain count is shown.

### Counts

| List | Before | After |
| --- | --- | --- |
| A | 453 | 480 |
| B | 282 | 299 |
| C | 293 | 300 |
| D | 291 | 300 |
| E | 271 | 279 |
| all | 1436 | 1654 |

Cards with no id of their own (`heVoiceId` undefined). Before, every assigned id had a neural or Open Hebrew Bible clip in the repo, so the "device voice unless a server clip exists" count was the same as the undefined count.

| List | Undefined before | Undefined after | Device unless a server clip exists, after |
| --- | --- | --- | --- |
| A | 208 of 453 | 179 of 480 | 196 of 480 |
| B | 233 of 282 | 255 of 299 | 269 of 299 |
| C | 268 of 293 | 271 of 300 | 284 of 300 |
| D | 272 of 291 | 288 of 300 | 294 of 300 |
| E | 256 of 271 | 268 of 279 | 275 of 279 |
| all | 1156 of 1436 | 1257 of 1654 | 1314 of 1654 |

Admin clips stored on the server were not checked. An id with no neural clip and no Open Hebrew Bible clip plays a server clip if one exists, otherwise the device voice.

### Device voice

Level A cards with no recording of their own. Hebrew and gloss are the road card, read from the lesson data.

- A 6.16 they (f.): `heVoiceId` undefined
- A 13.14 hair: `heVoiceId` undefined
- A 17.7 he slaughtered for sacrifice: `zabah` (no neural clip and no Open Hebrew Bible clip; server clip if one exists, otherwise device voice)
- A 20.9 womb: `heVoiceId` undefined
- A 28.3 inward part, midst: `heVoiceId` undefined
- A 30.4 keeper: `heVoiceId` undefined
- A 30.1 help, support: `heVoiceId` undefined (the `azar` clip is the verb, not this noun)
- A 6.6 animal, living thing: was `hayah-live`, now undefined
- A 10.14 he counted: was `sefer`, now `saphar` (no repo clip; server clip if one exists, otherwise device voice)
- A 16.1 maid, handmaid: was `ammah`, now undefined
- A 24.8 he helped: `heVoiceId` undefined (`azar` does not count)

B–E cards that lose a wrong clip and have none of their own, including B 14.10 "he recounted, he told" (was `sefer`, now undefined):

- B 2.6 Sheol was `saul`; B 3.8 strong was `hazaq`; B 6.9 he was sated was `sheba`; B 8.6 he was hostile was `oyeb`; B 10.6 hither was `hinneh`; B 11.9 peace-offering was `shillem`; B 12.7 he blessed was `barak`; B 14.6 he filled was `male`; B 14.10 he recounted was `sefer`; B 15.7 he made atonement was `kipper`; B 15.9 he sent away was `shalach`; B 16.2 hair was `shaar`; B 16.10 he consecrated was `qodesh`; B 17.1 bride was `kalah`; B 19.1 bed was `matteh`; B 24.3 scarlet was `sheni`; B 24.10 he spied was `regel`; B 25.2 leaf was `olah`; B 28.7 eight was `shemoneh`; B 30.1 oath was `elleh`; B 30.8 he sowed was `zera`
- C 2.1 knee was `barak`; C 3.6 from was `maal`; C 5.8 he approached was `nagash`; C 7.8 he trod was `derek`; C 13.6 riches was `eser`; C 14.10 he was straight was `yashar`; C 18.8 he put was `shem`; C 18.10 he sang was `sar`; C 19.8 he quarreled was `rab`; C 21.7 he brought news was `basar`; C 22.3 beloved was `david`; C 22.10 he rejoiced was `shesh`; C 27.5 wickedness was `rasha`
- D 1.8 he let live was `hayah-live`; D 2.4 fullness was `male`; D 4.1 dryness was `hereb`; D 5.3 memory was `zakar-v`; D 6.2 sin was `hata`; D 7.1 fire offering was `ishah`; D 8.1 delight was `haphets`; D 8.3 Asher was `asher`; D 13.1 safety was `batah`; D 15.7 he delayed was `achar`; D 26.1 saying was `amar`; D 28.2 pool was `berakah`; D 29.3 sleep was `shanah`
- E 1.1 food was `akol`; E 2.3 beard was `zaqen`; E 3.8 he came was `attah`; E 4.8 cloak was `solomon`; E 6.4 plague was `dabar`; E 8.6 he walked about was `halak`; E 8.9 he acted treacherously was `maal`; E 12.4 yoke was `al`; E 18.4 edict was `katab`; E 19.9 he lifted was `natan-nasa`; E 20.4 gatekeeper was `shaar`; E 23.3 rightness was `yashar`

Inflected clips, for the Tutor. These cards go to the device voice because the only matching id has no neural clip and its Open Hebrew Bible clip is an inflected form, not the vocab form: A 22.4 "he stole" (`ganab`) and A 24.4 "he grew, he became great" (`gadal`). `sabal`, `yahal`, and `laham` were not the only candidate of any device-voice card.

The pull request lists every card whose `heVoiceId` gains or changes, for A–E and "all", with the old id, the new id, and which source plays.

### Spelling index

Each vocabulary word's pointed-spelling key is computed once when the module loads, and a card looks that key up. The cards and the audio ids are the same as the first commit on this branch. On this machine the "all" list went from about 1031 ms to 18 ms. A test fails if that build takes 200 ms or more.

### Tests actually run

On 13 Dec 2026, in `/agent/repos/haday`, on this branch:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 838 tests, 833 pass, 0 fail, 5 skipped

The baseline on main `f6d4f12` was 832 tests, 827 pass, 0 fail, 5 skipped. This branch adds 6 tests in `scripts/iibs-road-dedupe.test.mjs`, including the 200 ms limit on the "all" list. Level A is locked at 480. `said.heVoiceId` is still `amar`. The card snapshot after the spelling index matched the snapshot from `2830056`.

Screenshots are from a local production build with auth disabled (`VITE_AUTH_ENABLED=false`). No account was created. The before shot is this branch's parent, main at `f6d4f12`, and shows 453 with the repeats note. The after shot shows "Level A · 480 listening words." and no repeats note.

Do not merge. The Chairman approves the merge.

## Security batch 1

Branch: `cursor/security-batch-auth-6b61`

Code commit: `7d3b02c` (`7d3b02c70aa5ebaab36721f69b06cd7593466a1e`). This note follows that commit.

Started from `origin/main` at `2d36bf3` (`2d36bf308994ab5e002ab91231b98718e67a68a7`).

Nothing was merged. Nothing was deployed. No Azure setting was read or changed. No Dependabot pull request was merged, closed, or edited. No database migration was added. No secret is in this note.

### What this branch does

- `better-auth` is `~1.7.30`. The lockfile has better-auth 1.7.30, nodemailer 10.6.7, zod 4.6.7, vite 8.4.4, and typescript-eslint 8.76.0. `package.json` changes only the better-auth line. No new dependency was added. `npm audit fix` ran without `--force`.
- The five retired sign-in origins are gone from `trustedOrigins`: the long Azure host, `https://haday.azurewebsites.net`, `https://haday.vercel.app`, `https://haday.class.app`, and `https://www.haday.class.app`. `https://hebrewmentor.haday.app`, `https://hebrew.haday.app`, `https://hadayhebbraimentor.jcdisn.com`, the preview hosts, `explicitBaseURL`, and the three local origins stay.
- The admin demo path calls `createUser(user, { method: "admin" })`.
- Unlink X calls `unlinkAccount({ accountId })` with the local account row id from `listAccounts()`. When X is the only method, the page still says "X is your only way in. Add email or Google before unlinking. To add a password, use Forgot password on the sign-in page." A server refusal `FAILED_TO_UNLINK_LAST_ACCOUNT` shows that same sentence.
- `accountLinkErrorMessage` matches both `email_doesn't_match` and `email_does_not_match`.
- The deploy job in `.github/workflows/main_haday.yml` has `permissions: contents: read`. Nothing else in that workflow changed.

### Decisions

- The better-auth 1.7.30 account schema has no `issuer` column. It matches `migrations/auth/0001_auth.sql` (id, timestamps, providerId, accountId, userId, tokens, scope, password). No migration.
- `advanced.trustedProxyHeaders` was not turned on. This machine is not Azure's proxy, so the callback host on the live site was not proven. That check waits until after deploy.
- Students may be signed out once after the upgrade, because 1.7 ties the cached session to the session cookie. That was not seen here. The local database was new.
- The effective-origin test sets `DATABASE_URL` to `postgresql://haday:haday@127.0.0.1:1/haday`, a closed local port. Importing the auth module otherwise starts the embedded database through Vite's `import.meta.glob`, which the test runner does not provide. Trusted origins do not depend on that database. `BETTER_AUTH_URL` is `https://hebrewmentor.haday.app` and `BETTER_AUTH_TRUSTED_ORIGINS` is unset, as the check requires.
- The Google link test now supplies `setCookie` and `getCookie` on the endpoint. 1.7 writes an account cookie on a successful link. The assertions on `accounts[].providerId` are unchanged.

### Tests actually run

On 17 Dec 2026, in `/agent/repos/haday`, on this branch:

- `npm run typecheck` — exit 0
- `node --test scripts/*.test.mjs` — 839 tests, 834 pass, 0 fail, 5 skipped
- `node scripts/audit-lemmas.mjs` — exit 0 (`lemma audit { a: 4, b: 2762, c: 0, d: 12993, e: 0, f: 760, g: 6572, h: 0 }`)
- `npm audit --json` — vulnerabilities `{ critical: 0, high: 0, moderate: 0, low: 0, total: 0 }`
- `npm audit --omit=dev --json` — the same counts, all zero
- `npx eslint` on `src/lib/auth/server.ts`, `src/lib/auth/x.ts`, `src/lib/admin.ts`, and `src/routes/account.tsx` — exit 0
- `npm run build:azure` — exit 0. `db:migrate` printed `DATABASE_URL not set — skipping`

The baseline on main `2d36bf3` was 838 tests, 833 pass, 0 fail, 5 skipped. This branch adds the effective trusted-origin test. No test was deleted, skipped, or weakened.

Local production server, `DATABASE_URL` empty, on port 8080. Each sign-in POST sent `Cookie: a=1`.

With `BETTER_AUTH_URL` unset, the five removed origins returned 403 `INVALID_ORIGIN`. `https://hebrewmentor.haday.app` returned 401 `INVALID_EMAIL_OR_PASSWORD`.

With `BETTER_AUTH_URL=https://hebrewmentor.haday.app`, the same five returned 403 `INVALID_ORIGIN`, and the class origin again returned 401 `INVALID_EMAIL_OR_PASSWORD`.

In better-auth 1.7.30, `dist/api/middlewares/origin-check.mjs` line 108 is `if (!(forceValidate || useCookies)) return;`. On this sign-in route a cookieless POST that still sends `Origin` is force-checked by the form CSRF middleware (the call `validateOrigin(ctx, true)` when an origin is present). A cookieless POST from `https://haday.vercel.app` also returned 403 `INVALID_ORIGIN`.

Email sign-up, confirmation, sign-in, and a reload were done on that local server. Mail was accepted only by a process on 127.0.0.1. The confirmation link's host was the class site, so the token was opened on localhost only. After sign-in the home page showed the local name and Sign out. Reload stayed signed in. `/admin` opened for that local owner and showed Create demo account. That button was not pressed. Google and X were not offered. No production account was created.

The embedded database files `pglite.data`, `pglite.wasm`, and `initdb.wasm` had to be copied beside `.output/server` before the local `node .output/server/index.mjs` process could open PGLite. Those files are not in git. Azure runs with `DATABASE_URL` and does not load them.

### Blocker before merge

`BETTER_AUTH_URL` and `BETTER_AUTH_TRUSTED_ORIGINS` on the Azure app were not read. Derek confirms those two values only: `BETTER_AUTH_URL` should be `https://hebrewmentor.haday.app`, and `BETTER_AUTH_TRUSTED_ORIGINS` should be unset. If either points at a removed host, changing it is a Chairman-yes step and is not part of this pull request.

### Next step

Do not merge. The Chairman approves the merge. Do not deploy from this branch. After a merge the Chairman approves, the live checks are email sign-up and confirm, email sign-in, Google, X, and Unlink X on https://hebrewmentor.haday.app. If one fails, stop and open a revert of the merge commit for the Chairman's yes.

### C1: Unlink X handler test

Commit: `f558afc` (`f558afc028578a62d5c8417c573e9ed4d56164f7`). This note's SHA line is the only change after that commit.

Chairman approved this addition on 18 Dec 2026. The app unlink call was not changed. `src/routes/account.tsx` still sends `unlinkAccount({ accountId: xRow.id })`, the local account row id. better-auth 1.7.30 accepts that id. A provider-side `accountId` was not required.

`scripts/x-sign-in.test.mjs` posts to `/api/auth/unlink-account` with the local row id.

- A student with an email password and a linked X account: the call returns 200 and the `twitter` row is gone. The credential row stays.
- A student whose only account row is `twitter`: the call returns 400 `FAILED_TO_UNLINK_LAST_ACCOUNT` and that row stays.

On 18 Dec 2026, after this test was added:

- `npx eslint scripts/x-sign-in.test.mjs --max-warnings 0` — exit 0
- `npm run typecheck` — exit 0
- `node --test scripts/x-sign-in.test.mjs` — 12 tests, 11 pass, 0 fail, 1 skipped
- `node --test scripts/*.test.mjs` — 840 tests, 835 pass, 0 fail, 5 skipped

Nothing was merged. No Azure setting was changed. No secret is in this note.
