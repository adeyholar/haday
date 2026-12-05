# Handover

This branch is not merged. Do not merge it. Do not deploy it. Merge waits for the Chairman’s yes.

Branch: `cursor/translation-lab-genesis-1-3-f49a`

Started from `origin/main` at `14a316b` (`14a316bafae3ccfcdf13130dfed18e8de91f8ac9`).

Code commit: `8589ddf` (`8589ddf8d4933b7d88d83eaa10adcfd6c36818e2`).

This note is the commit after that. No secrets are in this note.

## What this branch does

The Translation Lab now holds the 20 Tutor-checked Genesis 1–3 items (v0.4, Biblical Hebrew Tutor ✅, Chairman said go on 2026-12-05). A student can open any of them from a verse list in Genesis order. These 20 may be graded. No other verse was added, and these 20 are not marked “Practice, not yet checked”.

The engine accepts the Tutor’s keys: role `other`, the longer particle list, a head stem when a word has a pronominal suffix, object on אֹתוֹ / אֹתָם, and subject on the four pronoun and numeral chunks. A maqqef group is never split, and a chunk may hold more than one group. Say still grades the literal and `also` only. A new Smooth step, after Assemble and before Look, grades the smooth wordings. Look reads JPS from `verse.readings`, not from a hard-coded Genesis 1:3 pin file.

## Decisions

- `data/translation-lab/gen-1-3.json` is the catalog: an array of 20 LabVerse objects, sorted 1:1, 1:3, 1:4, … 3:23. `verse.ts` exports `LAB_VERSES` and still exports `GEN_1_3` as the Genesis 1:3 entry. A second, older Genesis 1:3 object was not kept. Item 1’s `also` on c3 includes “let it be”.
- The review `draft` block and the top-level review keys (`_readme`, `changeLog`, `openQuestionsForTutor`, `heldAndOpenItems`, verdicts) are not in the app data. Hebrew fields were copied, not retyped, and checked byte for byte against `data/wlc/Gen/{1,2,3}.json.gz`. Nothing was NFC-normalized in the stored text. The OSHB pin stays `3d15126fb1ef74867fc1434be1942e837932691f` and the dataset stays `1.2.0`.
- Optional fields actually shipped: `sentenceLiteral`, `sentenceSmooth`, `sentenceAlsoDivineName` (only where the draft set it), `readNotes`, `displayTogether` (Genesis 1:31 c5+c6, text “and behold, it was very good”), chunk `learnerNote` (Genesis 1:1 c1, the short “no the” note), and chunk `smoothAlso` (Genesis 1:10 c4, “Land” only). “Land” is not in `also`.
- Student notes, and nothing else from the draft: the Genesis 3:20 qere note (qere הִיא shown first, stored ketiv הִ֥וא unchanged), the Genesis 2:17 words 7 and 11 reading as 3ms “from it” with the stored tag HR/Sp1cp left in place, and the Genesis 3:1 plural-“you” note on תֹאכְלוּ. The same 3ms reading is recorded for 3:3, 3:11, and 3:17 when those verses are added later. Genesis 3:22 stays 1cp “from us”. The divine-name sentence “The Hebrew has יהוה; this lab reads it as Adonai.” is the existing Look note (`ADONAI_NOTE`) whenever the verse text contains יהוה. It is not copied a second time into `readNotes`. Where `sentenceAlsoDivineName` is set, the flowing sentence also accepts “the LORD God” in place of “Adonai God”.
- The four keys flipped from `other` to `subject` in this same change: Genesis 3:10 c7, 3:19 c12, 3:20 c6, and 2:25 c2.
- JPS 1917 pin files for the 19 verses that were missing are one line each under `data/translation-lab/jps1917/`, copied from BibleNLP/ebible `corpus/eng-engjps.txt` at commit `7c76696c0ab2a5b69258342522fdb2c5db055200`. Each `readings.jps` equals its pin line. YLT and WEB on every item still match `data/paradigms/ylt.json` and `public/tanakh/books/Gen.json`. `SOURCES.md` and `SHA256SUMS` name the catalog and all 20 pin files.
- `VITE_TRANSLATION_LAB` is unchanged. The lab stays closed unless the image build passes `true`. `Dockerfile` declares `ARG VITE_TRANSLATION_LAB` and leaves it empty when the build does not pass it. `.github/workflows/main_haday.yml` already passes `VITE_TRANSLATION_LAB=true` when `main` is built and deployed. This branch does not change that workflow and does not deploy. A later image enables the lab by building with that arg set to `true`. A build that omits it keeps the lab closed.
- The Listen card line stays “Translate Genesis 1:3 word by word.” The existing test locks that sentence. The lab screen itself no longer hard-codes one verse.
- `docs/ASBUILT.md` does not describe the Translation Lab, so it was not edited. `CHANGELOG.md` was not edited. Notion was not edited.

## Blockers

- Do not merge until the Chairman says yes. Claude Code reviews the open pull request after that, when the Chairman says the build is done. This branch was not sent to Claude.
- The Scripture Path lab (`/iibs/lab`) uses the same screen with English hidden until a tap. That hide-until-tap behaviour is covered by the script tests. A browser pass of `/iibs/lab` did not finish: with accounts off, the dev user can hold only one door, and the Grammar door was already chosen. `/listen/lab` on the existing port 8080 server redirected to `/login` because that server has accounts on, so the closed-lab sentence was not seen in the browser. The script test still locks “This lab is closed” when the flag is off.

## Tests actually run

On 5 Dec 2026, in `/agent/repos/haday`, after the catalog and the engine were in place, and again for the lab script after the step names were moved onto the header card:

- `npx tsc --noEmit` — exit 0
- `npx eslint src/lib/translation-lab/verse.ts src/lib/translation-lab/grade.ts src/components/translation-lab-open.tsx scripts/translation-lab.test.mjs --max-warnings 0` — exit 0
- `node --test scripts/*.test.mjs` — 793 tests, 788 pass, 0 fail, 5 skipped
- `node --test scripts/translation-lab.test.mjs` — 7 pass, 0 fail (this run is included in the full script run above, and was repeated after the header change)

Browser, on `http://127.0.0.1:8091/listen/lab`, with `VITE_TRANSLATION_LAB=true` and `VITE_AUTH_ENABLED=false`, after the dev user chose the Grammar door:

- The verse buttons run 1:1, 1:3, 1:4, 1:5, 1:8, 1:10, 1:27, 1:31, 2:7, 2:15, 2:17, 2:18, 2:25, 3:1, 3:9, 3:10, 3:13, 3:19, 3:20, 3:23. The steps are read, chunk, say, assemble, smooth, look, on the header card.
- Genesis 3:20 shows the qere note, and the chunk shows הִיא before the stored ketiv.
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

## Next step

The Chairman reviews the pull request and decides whether to merge. Do not merge. Do not deploy. After the Chairman says the build is done, Claude Code reviews the open pull request. Notion Change Log and the Developer Handbook wait until after a yes to merge.
