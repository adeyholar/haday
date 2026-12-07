# Handover

The Translation Lab stays live. This branch adds the 29 Tutor-approved Genesis 18–21 items. Do not merge it. Merge waits until Derek (DevOps) replies `merge`.

Branch: `cursor/translation-lab-genesis-18-21-0d02`

Started from `origin/main` at `2d67d91` (`2d67d9169a191b6aac85bc884211d7d5dc6a0e85`), the merge of PR #278 (Genesis 10–17).

Commits on this branch:

- `b1d91d4` (`b1d91d431a1d622e6ac1cad22354b5d227cbe9e1`) adds the 29 items.

This note follows that commit. No secrets are in this note.

## What this branch does

A student can open 129 verses, in Genesis order: the 100 already live from Genesis 1–17, then 29 from Genesis 18–21. The production flag stays `VITE_TRANSLATION_LAB=true`. The Listen card line stays “Translate Genesis 1:3 word by word.” No other screen was redesigned. The grading engine is unchanged.

Chapter counts in the new catalog: Genesis 18 has 8, 19 has 8, 20 has 5, and 21 has 8. Genesis 14:22, 18:25, 21:4, and 21:14 are not among them. Genesis 3:10 and Genesis 16:2 are not in this diff.

## Decisions

- The new items are one catalog, `data/translation-lab/gen-18-21.json` (29), the same LabVerse shape as `gen-14-17.json`. `verse.ts` loads it after Genesis 14–17 and still exports `GEN_1_3` as Genesis 1:3. `gen-1-3.json`, `gen-4-6.json`, `gen-7-9.json`, `gen-10-13.json`, and `gen-14-17.json` are byte-for-byte the files from `2d67d91`. Their sha256 values are still `a976f9e06be9bd9d849f146c8bdae2742be1074b55b4850a846fec04a691f92c`, `219f784f29547fd9d5de3964f8abfcf9e904b0123dcff992a04c43fadb64422f`, `29eaed2fe07abbe9d5831e9f6901fc41e0963553da5569984c2b0cc4f6c9b1b9`, `b82351a127f0dbdb38845c81ebaba20ce5307fbcbfe2df526c39fdf546696f31`, and `46f3071c37b932cebbf75f2ff99d04e1c389257660cb9dfde3cfd745e60c4e9f`.
- The review `draft` block and the top-level review keys were not copied. Hebrew fields were copied by script from the Tutor-approved v0.3 JSON, not retyped. Nothing was NFC-normalized. The stored text matches `data/wlc/Gen/{18,19,20,21}.json.gz` in the stored byte order. The OSHB pin stays `3d15126fb1ef74867fc1434be1942e837932691f` and the dataset stays `1.2.0`.
- The input file checked out before the copy: Genesis 18–21 md5 `ab866a247140de1c314c99937520de74` (29 items: 8, 8, 5, 8).
- `sentenceAlsoDivineName` is set on the 11 verses that had it in the input: Genesis 18:1, 18:17, 18:20, 18:33, 19:13, 19:16, 19:24, 19:27, 20:18, 21:1, and 21:33. On all 11, both sentences say “Adonai” and the smooth sentence does not already say “the LORD”. The other 18 new verses omit the flag.
- The one student note that already fit the schema was kept: `readNotes` on Genesis 18:18, word 7. No new verse has `learnerNote`, `displayTogether`, or a qere.
- YLT and WEB on every new item match `data/paradigms/ylt.json` and `public/tanakh/books/Gen.json`. Each `readings.jps` was copied into `data/translation-lab/jps1917/GEN.{chapter}.{verse}.txt`. Those strings name the same BibleNLP/ebible public-domain export already cited in `SOURCES.md` (commit `7c76696`). `SHA256SUMS` pins the new catalog and all 129 pin files. The new catalog sha256 is `97ae13184470c6820e07296b690504cc7384134e894dbfaa1dd5db0c882e9e90`.
- The lab test still grades every item. Where a smooth sentence already says “the LORD” and does not say “Adonai”, the “replace Adonai with God” check is skipped, because that replacement would leave the string unchanged. Verses whose model says “Adonai” still reject “God” and still accept “the LORD” when the flag is set. `src/lib/translation-lab/grade.ts` was not edited.
- `docs/ASBUILT.md` does not describe the Translation Lab, so it was not edited. `CHANGELOG.md` was not edited.

## What did not fit the schema

Nothing in the live item bodies was rewritten. These input keys are review-only and are not LabVerse fields, so they are not in the catalog:

- On each item: `draft`.
- Inside `draft.chunks`: `roleLabel` (the Tutor’s chunk labels), `literalSource`, `wrongWhy`, `alsoProposed`, `hebrew`, and `questionForTutor`. The lab has roles, not a separate labels field.
- Also inside `draft`: `number`, `grammarPoint`, `whyThisVerse`, `mainVerbs`, `idioms`, `tutorNotes`, `divineNameNote`, `publishedReadingOverlaps`, `appTestConflicts`, `gradingKey`, `versemap`, `dataOverrides`, `questionsForTutor`, `tutorVerdict`, and `jpsPin`.
- Top-level: `_readme`, `version`, `proposed`, `lastUpdated`, `preparedBy`, `oshbPin`, `oshbDataset`, `hebrewSource`, `labRoles`, `labParticles`, `labParticlesSource`, `selectionRule`, and `openQuestionsForTutor`.

Every content field that is a LabVerse field was kept as given: words, text, chunks (`literal`, `smooth`, `also`, `smoothAlso`, `roles`, `particles`, `wrong`, `wrongSource`), `readNotes`, `readings`, `sentenceLiteral`, `sentenceSmooth`, and `sentenceAlsoDivineName`.

The stored Hebrew is often not NFC (29 verse texts and 173 word surfaces). That matches the WLC files. The screen still shows the existing NFC face (`wordFace` / `verseHebrew`).

## Tests actually run

On 7 Dec 2026, in `/agent/repos/haday`, on the tree at `b1d91d4` (this handover edit does not change lab code):

- `npx tsc --noEmit` — exit 0
- `npx eslint src/lib/translation-lab/verse.ts src/lib/translation-lab/grade.ts src/components/translation-lab-open.tsx scripts/translation-lab.test.mjs --max-warnings 0` — exit 0
- `npm run lint` — exit 1, 14 errors and 53 warnings, all in files this branch does not change. None are under `src/lib/translation-lab/`, `scripts/translation-lab.test.mjs`, or `data/translation-lab/`
- `node --test scripts/translation-lab.test.mjs` — 11 pass, 0 fail. That run grades all 129 items: chunk roles, Say (literal and `also`), Assemble, Smooth (including every `smoothAlso`), the model sentences, and the “the LORD” form wherever `sentenceAlsoDivineName` is set and the model says “Adonai”. Genesis 1–3 `flowingSentences` lists match the old “Adonai God” → “the LORD God” result. One test checks the Genesis 4–9 Hebrew samples. A second checks 16 Hebrew samples from Genesis 10–17, including Genesis 16:2 word 16 (tsere bytes `D6 B5`, not segol). A third checks 16 Hebrew samples from Genesis 18–21, 12 of them not NFC, as raw UTF-8 against the new catalog
- `node --test scripts/*.test.mjs` — 797 tests, 792 pass, 0 fail, 5 skipped

Browser, on `http://127.0.0.1:8091/listen/lab`, with `VITE_TRANSLATION_LAB=true` and `VITE_AUTH_ENABLED=false`, after College or school and the Grammar Path. Port 8080 was already taken by another dev server, so this server used 8091.

- The verse buttons are the 129 refs in the order above. 10:1 follows 9:26. 15:1 follows 14:20. 18:1 follows 17:22. There is no 14:22, 18:25, 21:4, or 21:14 button. The last button is 21:33.
- Genesis 18:1, Genesis 20:18, and Genesis 21:33 each show that heading. The Hebrew line on screen equals the NFC form of the stored verse text (97, 108, and 85 code points). The stored bytes stay the WLC order.
- The lab is not closed.
- `/listen` showed the road player and no Translation Lab card. `/hub/listen` showed the card, and its line is still “Translate Genesis 1:3 word by word.”

No production host was changed. No mail was sent.

## How to test locally

Do not copy production settings. Do not set `DATABASE_URL`, `RESEND_API_KEY`, `SENDGRID_API_KEY`, `SMTP_USER`, or `SMTP_PASS`.

```bash
git checkout cursor/translation-lab-genesis-18-21-0d02
npm ci
export HADAY_MAIL_DISABLED=1
export VITE_AUTH_ENABLED=false
export VITE_TRANSLATION_LAB=true
npm run dev
```

Open http://localhost:8080/listen/lab and choose the Grammar path and Semester 1 if the app asks. The lab is closed if `VITE_TRANSLATION_LAB` is not `true`.

## Next step

Leave the pull request open. Derek (DevOps) merges it by replying `merge`.
