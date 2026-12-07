# Handover

The Translation Lab stays live. This branch adds the 43 Tutor-approved Genesis 10–17 items. Do not merge it. Merge waits until Derek (DevOps) replies `merge`.

Branch: `cursor/translation-lab-genesis-10-17-9937`

Started from `origin/main` at `df5b63f` (`df5b63f78a22c28af60988202db5a120b3614dcf`), the commit that recorded the Genesis 4–9 handover in PR #277.

Commits on this branch:

- `9c85df8` (`9c85df80498db81d645a88bb08b473b629aa2d46`) adds the 43 items.

This note follows that commit. No secrets are in this note.

## What this branch does

A student can open 100 verses, in Genesis order: the 57 already live from Genesis 1–9, then 20 from Genesis 10–13, then 23 from Genesis 14–17. The production flag stays `VITE_TRANSLATION_LAB=true`. The Listen card line stays “Translate Genesis 1:3 word by word.” No other screen was redesigned. The grading engine is unchanged.

Chapter counts in the new catalogs: Genesis 10 has 4, 11 has 5, 12 has 6, 13 has 5, 14 has 5, 15 has 6, 16 has 5, and 17 has 7. Genesis 14:22 is not one of them.

## Decisions

- The new items are two catalogs, `data/translation-lab/gen-10-13.json` (20) and `data/translation-lab/gen-14-17.json` (23), the same LabVerse shape as `gen-7-9.json`. `verse.ts` loads them after Genesis 7–9 and still exports `GEN_1_3` as Genesis 1:3. `gen-1-3.json`, `gen-4-6.json`, and `gen-7-9.json` are byte-for-byte the files from `df5b63f`. Their sha256 values are still `a976f9e06be9bd9d849f146c8bdae2742be1074b55b4850a846fec04a691f92c`, `219f784f29547fd9d5de3964f8abfcf9e904b0123dcff992a04c43fadb64422f`, and `29eaed2fe07abbe9d5831e9f6901fc41e0963553da5569984c2b0cc4f6c9b1b9`.
- The review `draft` block and the top-level review keys were not copied. Hebrew fields were copied by script from the Tutor-approved v0.3 JSON, not retyped. Nothing was NFC-normalized. The stored text matches `data/wlc/Gen/{10,11,12,13,14,15,16,17}.json.gz` in the stored byte order, including Genesis 16:2 word 16. That word keeps the repo’s tsere (`U+05B5`), not a segol. A separate segol fix is not in this branch. The OSHB pin stays `3d15126fb1ef74867fc1434be1942e837932691f` and the dataset stays `1.2.0`.
- The input files checked out before the copy: Genesis 10–13 md5 `36c392fcc07fc23f104dbee84ba43cf4` (20 items) and Genesis 14–17 md5 `49fa459ac4422cc7bc712c19303e31e9` (23 items).
- `sentenceAlsoDivineName` is set on the 15 verses that had it in the input: Genesis 10:9, 11:5, 11:8, 11:9, 12:1, 12:4, 12:7, 15:1, 15:6, 15:7, 15:18, 16:2, 16:7, 16:11, and 17:1. On 12 of those, the smooth sentence already says “the LORD” and the literal sentence says “Adonai” (10:9, 11:5, 11:8, 11:9, 15:1, 15:6, 15:7, 15:18, 16:2, 16:7, 16:11, 17:1). Genesis 12:1, 12:4, and 12:7 say “Adonai” in both sentences. The other 28 new verses omit the flag.
- The one student note that already fit the schema was kept: `readNotes` on Genesis 15:1, word 16. No new verse has `learnerNote`, `displayTogether`, or a qere.
- YLT and WEB on every new item match `data/paradigms/ylt.json` and `public/tanakh/books/Gen.json`. Each `readings.jps` was copied into `data/translation-lab/jps1917/GEN.{chapter}.{verse}.txt`. Those strings name the same BibleNLP/ebible public-domain export already cited in `SOURCES.md` (commit `7c76696`). `SHA256SUMS` pins both new catalogs and all 100 pin files.
- The lab test still grades every item. Where a smooth sentence already says “the LORD” and does not say “Adonai”, the “replace Adonai with God” check is skipped, because that replacement would leave the string unchanged. Verses whose model says “Adonai” still reject “God” and still accept “the LORD” when the flag is set. `src/lib/translation-lab/grade.ts` was not edited.
- `docs/ASBUILT.md` does not describe the Translation Lab, so it was not edited. `CHANGELOG.md` was not edited.

## What did not fit the schema

Nothing in the live item bodies was rewritten. These input keys are review-only and are not LabVerse fields, so they are not in the catalogs:

- On each item: `draft`.
- Inside `draft.chunks`: `roleLabel` (the Tutor’s chunk labels), `literalSource`, `wrongWhy`, `alsoProposed`, `hebrew`, and `questionForTutor`. The lab has roles, not a separate labels field.
- Also inside `draft`: `number`, `grammarPoint`, `whyThisVerse`, `mainVerbs`, `idioms`, `tutorNotes`, `divineNameNote`, `publishedReadingOverlaps`, `appTestConflicts`, `gradingKey`, `versemap`, `dataOverrides`, `questionsForTutor`, `tutorVerdict`, and `jpsPin`.
- Top-level: `_readme`, `version`, `proposed`, `lastUpdated`, `preparedBy`, `oshbPin`, `oshbDataset`, `hebrewSource`, `labRoles`, `labParticles`, `labParticlesSource`, `selectionRule`, `openQuestionsForTutor`, and `changeLogV03` on the Genesis 10–13 file.

Every content field that is a LabVerse field was kept as given: words, text, chunks (`literal`, `smooth`, `also`, `smoothAlso`, `roles`, `particles`, `wrong`, `wrongSource`), `readNotes`, `readings`, `sentenceLiteral`, `sentenceSmooth`, and `sentenceAlsoDivineName`.

The stored Hebrew is often not NFC (20 verse texts and 107 word surfaces in Genesis 10–13, 23 verse texts and 129 word surfaces in Genesis 14–17). That matches the WLC files. The screen still shows the existing NFC face (`wordFace` / `verseHebrew`).

## Tests actually run

On 7 Dec 2026, in `/agent/repos/haday`, on the tree at `9c85df8` (this handover edit does not change lab code):

- `npx tsc --noEmit` — exit 0
- `npx eslint src/lib/translation-lab/verse.ts src/lib/translation-lab/grade.ts src/components/translation-lab-open.tsx scripts/translation-lab.test.mjs --max-warnings 0` — exit 0
- `npm run lint` — exit 1, 14 errors and 53 warnings, all in files this branch does not change. None are under `src/lib/translation-lab/`, `scripts/translation-lab.test.mjs`, or `data/translation-lab/`
- `node --test scripts/translation-lab.test.mjs` — 10 pass, 0 fail. That run grades all 100 items: chunk roles, Say (literal and `also`), Assemble, Smooth (including every `smoothAlso`), the model sentences, and the “the LORD” form wherever `sentenceAlsoDivineName` is set and the model says “Adonai”. Genesis 1–3 `flowingSentences` lists match the old “Adonai God” → “the LORD God” result. One test checks the Genesis 4–9 Hebrew samples. A second checks 16 Hebrew samples from Genesis 10–17, 10 of them not NFC, as raw UTF-8 against the catalogs, including Genesis 16:2 word 16 (tsere bytes `D6 B5`, not segol)
- `node --test scripts/*.test.mjs` — 796 tests, 791 pass, 0 fail, 5 skipped

Browser, on `http://127.0.0.1:8091/listen/lab`, with `VITE_TRANSLATION_LAB=true` and `VITE_AUTH_ENABLED=false`, after the Grammar path and Semester 1. Port 8080 was already taken by another dev server, so this server used 8091.

- The verse buttons are the 100 refs in the order above. 10:1 follows 9:26. 15:1 follows 14:20. There is no 14:22 button. The last button is 17:22.
- Genesis 10:1, Genesis 16:2, Genesis 17:22, and Genesis 9:26 each show that heading. The Hebrew line on screen equals the NFC form of the stored verse text. The stored bytes stay the WLC order. The Genesis 16:2 line includes מִמֵּ֑נָּה, the tsere form of word 16.
- The lab is not closed.
- `/listen` showed the road player and no Translation Lab card. `/hub/listen` showed the card, and its line is still “Translate Genesis 1:3 word by word.”

No production host was changed. No mail was sent.

## How to test locally

Do not copy production settings. Do not set `DATABASE_URL`, `RESEND_API_KEY`, `SENDGRID_API_KEY`, `SMTP_USER`, or `SMTP_PASS`.

```bash
git checkout cursor/translation-lab-genesis-10-17-9937
npm ci
export HADAY_MAIL_DISABLED=1
export VITE_AUTH_ENABLED=false
export VITE_TRANSLATION_LAB=true
npm run dev
```

Open http://localhost:8080/listen/lab and choose the Grammar path and Semester 1 if the app asks. The lab is closed if `VITE_TRANSLATION_LAB` is not `true`.

## Next step

Leave the pull request open. Derek (DevOps) merges it by replying `merge`.
