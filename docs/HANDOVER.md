# Handover

The Translation Lab stays live. This branch adds the 37 Tutor-approved Genesis 4–9 items and the one-line sentence grading fix. Do not merge it. Merge waits until Derek (DevOps) replies `merge`.

Branch: `cursor/translation-lab-genesis-4-9-9c4c`

Started from `origin/main` at `3313f5a` (`3313f5a65b61b65731c1f8fdf0014176ad29be79`), the commit that turned the lab on in PR #276.

Commits on this branch:

- `d4e997f` (`d4e997fdb34f84caf7bf0546a6f4d2c3c0db6f75`) accepts “the LORD” for the Name alone.
- `da62e6f` (`da62e6f005dec920543c9f517123400436d255b9`) adds the 37 items.

This note follows those two commits. No secrets are in this note.

## What this branch does

A student can open 57 verses, in Genesis order: the existing 20 from Genesis 1–3, then 18 from Genesis 4–6, then 19 from Genesis 7–9. The production flag stays `VITE_TRANSLATION_LAB=true`. The Listen card line stays “Translate Genesis 1:3 word by word.” No other screen was redesigned.

In the sentence step, a verse with `sentenceAlsoDivineName` now accepts “the LORD” wherever the model says “Adonai”. “Adonai God” still becomes “the LORD God”, so the Genesis 1–3 sentence lists are unchanged. With the flag off, “the LORD” is not accepted for an “Adonai” sentence, and “God” is not accepted in place of the Name.

## Decisions

- The new items are two catalogs, `data/translation-lab/gen-4-6.json` (18) and `data/translation-lab/gen-7-9.json` (19), the same LabVerse shape as `gen-1-3.json`. `verse.ts` loads them after Genesis 1–3 and still exports `GEN_1_3` as Genesis 1:3. `gen-1-3.json` is byte-for-byte the file from `3313f5a`. Its sha256 is still `a976f9e06be9bd9d849f146c8bdae2742be1074b55b4850a846fec04a691f92c`.
- The review `draft` block and the top-level review keys were not copied. Hebrew fields were copied by script from the Tutor-approved v0.3 JSON, not retyped. Nothing was NFC-normalized. The stored text matches `data/wlc/Gen/{4,5,6,7,8,9}.json.gz` in the stored byte order. The OSHB pin stays `3d15126fb1ef74867fc1434be1942e837932691f` and the dataset stays `1.2.0`.
- `sentenceAlsoDivineName` is set on the 12 verses that had it in the input: Genesis 4:1, 4:6, 4:9, 4:16, 5:29, 6:5, 6:6, 6:8, 7:1, 7:16, 8:20, and 9:26. The other 25 new verses omit the flag, the same way Genesis 1–3 omits it when it is off.
- Student notes that already fit the schema were kept: `learnerNote` on 13 chunks in Genesis 4–6, and `readNotes` on Genesis 4:6 (word 7) and Genesis 4:8 (word 1). Genesis 7–9 has neither. No new verse has `displayTogether` or a qere.
- YLT and WEB on every new item match `data/paradigms/ylt.json` and `public/tanakh/books/Gen.json`. Each `readings.jps` was copied into `data/translation-lab/jps1917/GEN.{chapter}.{verse}.txt`. Those strings name the same BibleNLP/ebible public-domain export already cited in `SOURCES.md` (commit `7c76696`). `SHA256SUMS` pins both new catalogs and all 57 pin files.
- `docs/ASBUILT.md` does not describe the Translation Lab, so it was not edited. `CHANGELOG.md` was not edited.

## What did not fit the schema

Nothing in the live item bodies was rewritten. These input keys are review-only and are not LabVerse fields, so they are not in the catalogs:

- On each item: `draft`.
- Inside `draft.chunks`: `roleLabel` (the Tutor’s chunk labels), `literalSource`, `wrongWhy`, `alsoProposed`, `hebrew`, `questionForTutor`, and `questionForTutorV01` where present. The lab has roles, not a separate labels field.
- Also inside `draft`: `number`, `grammarPoint`, `whyThisVerse`, `mainVerbs`, `idioms`, `tutorNotes`, `divineNameNote`, `publishedReadingOverlaps`, `appTestConflicts`, `gradingKey`, `versemap`, `dataOverrides`, `questionsForTutor`, `tutorVerdict`, `jpsPin`, `tutorVerdictV01`, `tutorVerdictV02`, and `questionsForTutorV01` on the Genesis 4–6 file.
- Top-level: `_readme`, `version`, `proposed`, `lastUpdated`, `preparedBy`, `oshbPin`, `oshbDataset`, `hebrewSource`, `labRoles`, `labParticles`, `labParticlesSource`, `selectionRule`, `openQuestionsForTutor`, `changeLogV02`, `changeLogV03`, and `globalChecksV02` on the Genesis 7–9 file.

Every content field that is a LabVerse field was kept as given: words, text, chunks (`literal`, `smooth`, `also`, `smoothAlso`, `roles`, `particles`, `wrong`, `wrongSource`, `learnerNote`), `readNotes`, `readings`, `sentenceLiteral`, `sentenceSmooth`, and `sentenceAlsoDivineName`.

The stored Hebrew is often not NFC (92 strings in Genesis 4–6, 141 in Genesis 7–9). That matches the WLC files. The screen still shows the existing NFC face (`wordFace` / `verseHebrew`). Genesis 1:3 was already stored that way.

## Tests actually run

On 7 Dec 2026, in `/agent/repos/haday`, on the tree at `da62e6f` (this handover edit does not change lab code):

- `npx tsc --noEmit` — exit 0
- `npx eslint src/lib/translation-lab/verse.ts src/lib/translation-lab/grade.ts src/components/translation-lab-open.tsx scripts/translation-lab.test.mjs --max-warnings 0` — exit 0
- `npm run lint` — exit 1, 14 errors and 53 warnings, all in files this branch does not change. None are under `src/lib/translation-lab/`, `scripts/translation-lab.test.mjs`, or `data/translation-lab/`
- `node --test scripts/translation-lab.test.mjs` — 9 pass, 0 fail. That run grades all 57 items: chunk roles, Say (literal and `also`), Assemble, Smooth (including every `smoothAlso`), the model sentences, and the “the LORD” form wherever `sentenceAlsoDivineName` is set. Genesis 1–3 `flowingSentences` lists match the old “Adonai God” → “the LORD God” result. A separate test checks 16 Hebrew samples, 8 of them not NFC, as raw UTF-8 against the catalogs
- `node --test scripts/*.test.mjs` — 795 tests, 790 pass, 0 fail, 5 skipped

Before `da62e6f`, the new Name-alone assertions failed on `d4e997f`’s parent (the expected red run) and passed after the grading change.

Browser, on `http://127.0.0.1:8091/listen/lab`, with `VITE_TRANSLATION_LAB=true` and `VITE_AUTH_ENABLED=false`, after the Grammar door. Port 8080 was already taken by another dev server, so this server used 8091.

- The verse buttons are the 57 refs in the order above. 4:1 follows 3:23. 7:1 follows 6:22.
- Genesis 4:9, Genesis 1:3, and Genesis 9:26 each show that heading and a Hebrew line. The line on screen equals the NFC form of the stored verse text. The stored bytes stay the WLC order.
- The lab is not closed.
- `/listen` on that Grammar account showed the road player and no Translation Lab card. The card is still limited to term 1 (`showTranslationLabListenCard`). The locked sentence was not on that page. The script test still requires “Translate Genesis 1:3 word by word.”

No production host was changed. No mail was sent.

## How to test locally

Do not copy production settings. Do not set `DATABASE_URL`, `RESEND_API_KEY`, `SENDGRID_API_KEY`, `SMTP_USER`, or `SMTP_PASS`.

```bash
git checkout cursor/translation-lab-genesis-4-9-9c4c
npm ci
export HADAY_MAIL_DISABLED=1
export VITE_AUTH_ENABLED=false
export VITE_TRANSLATION_LAB=true
npm run dev
```

Open http://localhost:8080/listen/lab and choose the Grammar door if the app asks. The lab is closed if `VITE_TRANSLATION_LAB` is not `true`.

## Next step

Leave the pull request open. Derek (DevOps) merges it by replying `merge`.
