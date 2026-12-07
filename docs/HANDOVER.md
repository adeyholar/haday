# Handover

The Translation Lab stays live. This branch adds the 26 Tutor-approved Genesis 22–25 items. Do not merge it. Merge waits until Derek (DevOps) replies `merge`.

Branch: `cursor/translation-lab-genesis-22-25-1200`

Started from `origin/main` at `c6e4b82` (`c6e4b82d439a8eaad2aab48078f59ecd174223ee`), the merge of PR #279 (Genesis 18–21).

Commits on this branch:

- `7783890` (`7783890e92fc45f63c3f46a45fa81cb3a22fb13b`) adds the 26 items.

This note follows that commit. No secrets are in this note.

## What this branch does

A student can open 155 verses, in Genesis order: the 129 already live from Genesis 1–21, then 26 from Genesis 22–25. The production flag stays `VITE_TRANSLATION_LAB=true`. The Listen card line stays “Translate Genesis 1:3 word by word.” No other screen was redesigned. The grading engine is unchanged.

Chapter counts in the new catalog: Genesis 22 has 6, 23 has 5, 24 has 8, and 25 has 7. Genesis 22:10, 25:22, 25:23, 25:31, and 25:33 are not among them. Genesis 3:10 and Genesis 16:2 are not in this diff.

## Decisions

- The new items are one catalog, `data/translation-lab/gen-22-25.json` (26), the same LabVerse shape as `gen-18-21.json`. `verse.ts` loads it after Genesis 18–21 and still exports `GEN_1_3` as Genesis 1:3. `gen-1-3.json`, `gen-4-6.json`, `gen-7-9.json`, `gen-10-13.json`, `gen-14-17.json`, and `gen-18-21.json` are byte-for-byte the files from `c6e4b82`. Their sha256 values are still `a976f9e06be9bd9d849f146c8bdae2742be1074b55b4850a846fec04a691f92c`, `219f784f29547fd9d5de3964f8abfcf9e904b0123dcff992a04c43fadb64422f`, `29eaed2fe07abbe9d5831e9f6901fc41e0963553da5569984c2b0cc4f6c9b1b9`, `b82351a127f0dbdb38845c81ebaba20ce5307fbcbfe2df526c39fdf546696f31`, `46f3071c37b932cebbf75f2ff99d04e1c389257660cb9dfde3cfd745e60c4e9f`, and `97ae13184470c6820e07296b690504cc7384134e894dbfaa1dd5db0c882e9e90`.
- The review `draft` block and the top-level review keys were not copied. Hebrew fields were copied by script from the Tutor-approved v0.3 JSON, not retyped. Nothing was NFC-normalized. The stored text matches `data/wlc/Gen/{22,23,24,25}.json.gz` in the stored byte order. The OSHB pin stays `3d15126fb1ef74867fc1434be1942e837932691f` and the dataset stays `1.2.0`.
- The input file checked out before the copy: Genesis 22–25 md5 `92005eeb8264d5ba78a06441561fe200` (26 items: 6, 5, 8, 7; 239 chunks).
- `sentenceAlsoDivineName` is set on the 6 verses that had it in the input: Genesis 22:11, 22:14, 24:1, 24:12, 24:27, and 25:21. On all 6, both sentences say “Adonai” and the smooth sentence does not already say “the LORD”. The other 20 new verses omit the flag.
- The one student note that already fit the schema was kept: `readNotes` on Genesis 22:18, word 1. No new verse has `learnerNote`, `displayTogether`, or a qere.
- YLT and WEB on every new item match `data/paradigms/ylt.json` and `public/tanakh/books/Gen.json`. Each `readings.jps` was copied into `data/translation-lab/jps1917/GEN.{chapter}.{verse}.txt`. Those strings name the same BibleNLP/ebible public-domain export already cited in `SOURCES.md` (commit `7c76696`). `SHA256SUMS` pins the new catalog and all 155 pin files. The new catalog sha256 is `17fee875c3b99ba6341b3fd8e2ae91988eb0a0787608a753857c9a140ee1476d`.
- The lab test still grades every item. Where a smooth sentence already says “the LORD” and does not say “Adonai”, the “replace Adonai with God” check is skipped, because that replacement would leave the string unchanged. Verses whose model says “Adonai” still reject “God” and still accept “the LORD” when the flag is set. `src/lib/translation-lab/grade.ts` was not edited.
- `docs/ASBUILT.md` does not describe the Translation Lab, so it was not edited. `CHANGELOG.md` was not edited.

## What did not fit the schema

Nothing in the live item bodies was rewritten. These input keys are review-only and are not LabVerse fields, so they are not in the catalog:

- On each item: `draft`.
- Inside `draft.chunks`: `roleLabel` (the Tutor’s chunk labels), `literalSource`, `wrongWhy`, `alsoProposed`, `hebrew`, and `questionForTutor`. The lab has roles, not a separate labels field.
- Also inside `draft`: `number`, `grammarPoint`, `whyThisVerse`, `mainVerbs`, `idioms`, `tutorNotes`, `divineNameNote`, `publishedReadingOverlaps`, `appTestConflicts`, `gradingKey`, `versemap`, `dataOverrides`, `questionsForTutor`, `tutorVerdict`, and `jpsPin`.
- Top-level: `_readme`, `version`, `proposed`, `lastUpdated`, `preparedBy`, `oshbPin`, `oshbDataset`, `hebrewSource`, `labRoles`, `labParticles`, `labParticlesSource`, `selectionRule`, and `openQuestionsForTutor`.

Every content field that is a LabVerse field was kept as given: words, text, chunks (`literal`, `smooth`, `also`, `smoothAlso`, `roles`, `particles`, `wrong`, `wrongSource`), `readNotes`, `readings`, `sentenceLiteral`, `sentenceSmooth`, and `sentenceAlsoDivineName`.

The stored Hebrew is often not NFC (26 verse texts and 163 word surfaces). That matches the WLC files. The screen still shows the existing NFC face (`wordFace` / `verseHebrew`).

## Tests actually run

On 7 Dec 2026, in `/agent/repos/haday`, on the tree at `7783890` (this handover edit does not change lab code):

- `npx tsc --noEmit` — exit 0
- `npx eslint src/lib/translation-lab/verse.ts src/lib/translation-lab/grade.ts src/components/translation-lab-open.tsx scripts/translation-lab.test.mjs --max-warnings 0` — exit 0
- `npm run lint` — exit 1, 14 errors and 53 warnings, all in files this branch does not change. None are under `src/lib/translation-lab/`, `scripts/translation-lab.test.mjs`, or `data/translation-lab/`
- `node scripts/audit-lemmas.mjs` — exit 0
- `node --test scripts/translation-lab.test.mjs` — 12 pass, 0 fail. That run grades all 155 items: chunk roles, Say (literal and `also`), Assemble, Smooth (including every `smoothAlso`), the model sentences, and the “the LORD” form wherever `sentenceAlsoDivineName` is set and the model says “Adonai”. Genesis 1–3 `flowingSentences` lists match the old “Adonai God” → “the LORD God” result. One test checks the Genesis 4–9 Hebrew samples. A second checks 16 Hebrew samples from Genesis 10–17, including Genesis 16:2 word 16 (tsere bytes `D6 B5`, not segol). A third checks 16 Hebrew samples from Genesis 18–21. A fourth checks 16 Hebrew samples from Genesis 22–25, 13 of them not NFC, as raw UTF-8 against the new catalog
- `node --test scripts/*.test.mjs` — 798 tests, 793 pass, 0 fail, 5 skipped

Browser, on `http://127.0.0.1:8091/listen/lab`, with `VITE_TRANSLATION_LAB=true` and `VITE_AUTH_ENABLED=false`, after College or school, the Grammar Path, and Semester 1. Port 8080 was already taken by another dev server, so this server used 8091.

- The verse buttons are the 155 refs in the order above. 22:1 follows 21:33. There is no 22:10, 25:22, 25:23, 25:31, or 25:33 button. The last button is 25:34.
- Genesis 22:1, Genesis 24:67, and Genesis 25:34 each show that heading. The Hebrew line on screen equals the NFC form of the stored verse text (128, 152, and 135 code points). The stored bytes stay the WLC order.
- The lab is not closed.
- `/listen` showed the road player and no Translation Lab card. `/hub/listen` showed the card, and its line is still “Translate Genesis 1:3 word by word.”

No production host was changed. No mail was sent.

## How to test locally

Do not copy production settings. Do not set `DATABASE_URL`, `RESEND_API_KEY`, `SENDGRID_API_KEY`, `SMTP_USER`, or `SMTP_PASS`.

```bash
git checkout cursor/translation-lab-genesis-22-25-1200
npm ci
export HADAY_MAIL_DISABLED=1
export VITE_AUTH_ENABLED=false
export VITE_TRANSLATION_LAB=true
npm run dev
```

Open http://localhost:8080/listen/lab and choose the Grammar path and Semester 1 if the app asks. The lab is closed if `VITE_TRANSLATION_LAB` is not `true`.

## Next step

Leave the pull request open. Derek (DevOps) merges it by replying `merge`.
