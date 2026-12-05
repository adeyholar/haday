# Handover

The Translation Lab is live. The Chairman (Adeola) said “Make it live” on 2026-12-05 12:26 PM ET and approved turning it on for students in production. `.github/workflows/main_haday.yml` builds with `VITE_TRANSLATION_LAB=true` again, the same setting as before #275 switched it off.

This branch is not merged. Do not merge it. Do not deploy it. Merge waits for the Chairman’s yes.

Branch: `cursor/translation-lab-genesis-1-3-f49a`

Started from `origin/main` at `14a316b` (`14a316bafae3ccfcdf13130dfed18e8de91f8ac9`).

Catalog commits: `8589ddf` shipped the 20 items, `9ac86a3` applied the review fixes, and `d47a11b` (`d47a11b3114ade1c2a81d8cc36500f8636d6a4a2`) is the Tutor-confirmed Genesis 3:20 note.

This note follows `d47a11b`. No secrets are in this note.

## What this branch does

The Translation Lab now holds the 20 Tutor-checked Genesis 1–3 items (v0.4, Biblical Hebrew Tutor ✅, Chairman said go on 2026-12-05). A student can open any of them from a verse list in Genesis order. These 20 may be graded. No other verse was added, and these 20 are not marked “Practice, not yet checked”.

The engine accepts the Tutor’s keys: role `other`, the longer particle list, a head stem when a word has a pronominal suffix, object on אֹתוֹ / אֹתָם, and subject on the four pronoun and numeral chunks. A maqqef group is never split, and a chunk may hold more than one group. Say still grades the literal and `also` only. A new Smooth step, after Assemble and before Look, grades the smooth wordings. Look reads JPS from `verse.readings`, not from a hard-coded Genesis 1:3 pin file.

## Decisions

- `data/translation-lab/gen-1-3.json` is the catalog: an array of 20 LabVerse objects, sorted 1:1, 1:3, 1:4, … 3:23. `verse.ts` exports `LAB_VERSES` and still exports `GEN_1_3` as the Genesis 1:3 entry. A second, older Genesis 1:3 object was not kept. Item 1’s `also` on c3 includes “let it be”.
- The review `draft` block and the top-level review keys (`_readme`, `changeLog`, `openQuestionsForTutor`, `heldAndOpenItems`, verdicts) are not in the app data. Hebrew fields were copied, not retyped, and checked byte for byte against `data/wlc/Gen/{1,2,3}.json.gz`. Nothing was NFC-normalized in the stored text. The OSHB pin stays `3d15126fb1ef74867fc1434be1942e837932691f` and the dataset stays `1.2.0`.
- Optional fields actually shipped: `sentenceLiteral`, `sentenceSmooth`, `sentenceAlsoDivineName` (only where the draft set it), `readNotes`, `displayTogether` (Genesis 1:31 c5+c6, text “and behold, it was very good”), chunk `learnerNote` (Genesis 1:1 c1, the short “no the” note), and chunk `smoothAlso` (Genesis 1:10 c4, “Land” only). “Land” is not in `also`.
- Student notes, and nothing else from the draft: the Genesis 3:20 reading note (the screen still shows qere הִיא first, stored ketiv הִ֥וא unchanged), the Genesis 2:17 words 7 and 11 reading as “from it”, and the Genesis 3:1 plural-“you” note on תֹאכְלוּ. The same reading is recorded for 3:3, 3:11, and 3:17 when those verses are added later. Genesis 3:22 stays “from us”. The wording the student sees was rewritten after review; the old and new sentences are listed below for the Biblical Hebrew Tutor. The divine-name sentence “The Hebrew has יהוה; this lab reads it as Adonai.” is the existing Look note (`ADONAI_NOTE`) whenever the verse text contains יהוה. It is not copied a second time into `readNotes`. Where `sentenceAlsoDivineName` is set, `gradeFlowingSentence` also accepts “the LORD God” in place of “Adonai God”. `gradeFlowingSentence` and `sentenceLiteral` are shipped in the engine and the catalog. No screen calls them yet. The screen shows `sentenceSmooth` after a correct smooth check.
- The four keys flipped from `other` to `subject` in this same change: Genesis 3:10 c7, 3:19 c12, 3:20 c6, and 2:25 c2.
- JPS 1917 pin files for the 19 verses that were missing are one line each under `data/translation-lab/jps1917/`, copied from BibleNLP/ebible `corpus/eng-engjps.txt` at commit `7c76696c0ab2a5b69258342522fdb2c5db055200`. Each `readings.jps` equals its pin line. YLT and WEB on every item still match `data/paradigms/ylt.json` and `public/tanakh/books/Gen.json`. `SOURCES.md` and `SHA256SUMS` name the catalog and all 20 pin files.
- #275 set the production build arg to `VITE_TRANSLATION_LAB=false` so that merge would not open the lab. The Chairman then said make it live, and the arg is `true` again. `Dockerfile` still leaves the arg empty when a build does not pass it. An unset arg stays closed.
- The Listen card line stays “Translate Genesis 1:3 word by word.” The existing test locks that sentence. The lab screen itself no longer hard-codes one verse.
- `docs/ASBUILT.md` does not describe the Translation Lab, so it was not edited. `CHANGELOG.md` was not edited. Notion was not edited.

## Blockers

- The Chairman said “Make it live” on 2026-12-05. Production builds with `VITE_TRANSLATION_LAB=true`.
- The Scripture Path lab (`/iibs/lab`) uses the same screen with English hidden until a tap. That hide-until-tap behaviour is covered by the script tests. A browser pass of `/iibs/lab` did not finish: with accounts off, the dev user can hold only one door, and the Grammar door was already chosen. `/listen/lab` on the existing port 8080 server redirected to `/login` because that server has accounts on, so the closed-lab sentence was not seen in the browser. The script test still locks “This lab is closed” when the flag is off.

## Student note wording

Biblical Hebrew Tutor PASS (2026-12-05) for Genesis 2:17 and Genesis 3:1. Both notes stay exactly as passed. Genesis 3:20 is Tutor-confirmed 2026-12-05. The Tutor found the intermediate sentence accurate but vague, and supplied the clearer wording that is now in the catalog.

Genesis 2:17 `readNotes[0].text` — Biblical Hebrew Tutor PASS (2026-12-05). Kept exactly.

Old: Words 7 and 11 (מִמֶּ֑נּוּ; מִמֶּ֖נּוּ) are read as 3rd masc. sing. “from it”. The stored tag stays HR/Sp1cp. The same reading applies at Genesis 3:3, 3:11, and 3:17. Genesis 3:22 stays “from us”.

New: Words 7 and 11 (מִמֶּ֑נּוּ; מִמֶּ֖נּוּ) are read as 3rd masc. sing. “from it”. The same reading applies at Genesis 3:3, 3:11, and 3:17. Genesis 3:22 stays “from us”.

Genesis 3:1 `readNotes[0].text` — Biblical Hebrew Tutor PASS (2026-12-05). Kept exactly.

Old: תֹאכְלוּ is plural (2mp): the serpent says “you” to both, Eve answers for both.

New: תֹאכְלוּ is plural: the serpent says “you” to both, and Eve answers for both.

Genesis 3:20 `readNotes[0].text` — Tutor-confirmed 2026-12-05.

Original developer wording: QERE/KETIV: word 7 is printed הִוא: ketiv consonants הוא (the masc. spelling), read as qere הִיא, “she” (a standing qere in the Torah). Show the qere first with the ketiv beside it.

Intermediate review rewrite: Word 7 is printed הִוא. Read הִיא, “she”. The written spelling הוא sits beside that reading.

Current catalog text, the Tutor’s confirmed wording: Word 7 is printed הִוא. Read it הִיא, “she.” In the Torah the word “she” is usually written with the letters הוא, and the vowels show it is read הִיא.

Scan of all 20 items for tag codes (`HR/…`), and for the words stored, show, render, and ketiv/qere display instructions:

- The three notes above are the only student-facing hits. `learnerNote` on Genesis 1:1 c1 has none of those.
- `wrongSource` strings still contain OSHB morph codes such as `HR/Ncbsa`. Those lines are the audit for a wrong tile. The screen does not show them. They were not rewritten. One of them is also a ketiv/qere comment, still not shown: Genesis 3:20 c6 `wrongSource[0]` is `General scholarship: reads the written (ketiv) consonants as masculine; the qere is “she”`. Left unchanged.

On Read, a note that contains English stays hidden until the student taps “Show the English for this word”. The Smooth miss line is exactly `Not quite. That is not the Hebrew order.`

## Tests actually run

On 5 Dec 2026, in `/agent/repos/haday`, on the tree at `d47a11b` (this handover edit does not change lab code):

- `npx tsc --noEmit` — exit 0
- `npx eslint src/lib/translation-lab/verse.ts src/lib/translation-lab/grade.ts src/components/translation-lab-open.tsx scripts/translation-lab.test.mjs --max-warnings 0` — exit 0
- `node --test scripts/translation-lab.test.mjs` — 8 pass, 0 fail, 0 skipped
- `node --test scripts/*.test.mjs` — 794 tests, 789 pass, 0 fail, 5 skipped

Earlier the same day, after the review fixes (hidden Read notes, rewritten student notes, smooth miss line, production flag off):

- `npx tsc --noEmit` — exit 0
- `npx eslint src/lib/translation-lab/verse.ts src/lib/translation-lab/grade.ts src/components/translation-lab-open.tsx scripts/translation-lab.test.mjs --max-warnings 0` — exit 0
- `node --test scripts/translation-lab.test.mjs` — 8 pass, 0 fail
- `node --test scripts/*.test.mjs` — 794 tests, 789 pass, 0 fail, 5 skipped

Earlier the same day, before those fixes: `node --test scripts/*.test.mjs` was 793 tests, 788 pass, 0 fail, 5 skipped.

Browser, on `http://127.0.0.1:8091/listen/lab`, with `VITE_TRANSLATION_LAB=true` and `VITE_AUTH_ENABLED=false`, after the dev user chose the Grammar door:

- The verse buttons run 1:1, 1:3, 1:4, 1:5, 1:8, 1:10, 1:27, 1:31, 2:7, 2:15, 2:17, 2:18, 2:25, 3:1, 3:9, 3:10, 3:13, 3:19, 3:20, 3:23. The steps are read, chunk, say, assemble, smooth, look, on the header card.
- After the review fix, on Read for Genesis 3:20 the English note that says “she” is absent until “Show the English for this word” is tapped, and then that note appears. Genesis 2:17 does not show “from it” before that tap. The chunk button still shows הִיא before the stored ketiv.
- Genesis 1:1 offers subject, verb, object, particle, and other, and the particle row includes הַ, לְ, כְּ, אֲשֶׁר, and הֲ.
- Genesis 1:3 was marked, said, assembled, and smoothed. The smooth step showed “God said, “Let there be light,” and there was light.” Look showed that sentence, Young’s Literal Translation, the World English Bible, and JPS 1917 “And God said: 'Let there be light.' And there was light.”

No production host was changed. No mail was sent.

## How to test locally

Do not copy production settings. Do not set `DATABASE_URL`, `RESEND_API_KEY`, `SENDGRID_API_KEY`, `SMTP_USER`, or `SMTP_PASS`.

```bash
git checkout cursor/translation-lab-genesis-1-3-f49a
npm ci
export HADAY_MAIL_DISABLED=1
export VITE_AUTH_ENABLED=false
export VITE_TRANSLATION_LAB=true
npm run dev
```

Open http://localhost:8080/listen/lab and choose the Grammar door if the app asks. The lab is closed if `VITE_TRANSLATION_LAB` is not `true`.

## Go-live checks

On 5 Dec 2026, in `/agent/repos/haday`, after setting the production build arg back to `VITE_TRANSLATION_LAB=true`:

- `npx tsc --noEmit` — exit 0
- `npx eslint src/lib/translation-lab/verse.ts src/lib/translation-lab/grade.ts src/components/translation-lab-open.tsx scripts/translation-lab.test.mjs --max-warnings 0` — exit 0
- `node --test scripts/translation-lab.test.mjs` — 8 pass, 0 fail, 0 skipped
- `node --test scripts/*.test.mjs` — 794 tests, 789 pass, 0 fail, 5 skipped

The script test that locked the production arg at `false` now expects `true`. The deploy of `9e93a83` (lab still off) completed successfully before this change.

## Next step

The lab is live as of the Chairman’s approval on 2026-12-05 12:26 PM ET. Production builds with `VITE_TRANSLATION_LAB=true`. Notion Change Log and the Developer Handbook can be updated after this merge.
