# Translation lab sources

One hundred ninety-four Tutor-checked verses in Genesis 1–29. Genesis 1–3 lives in `gen-1-3.json`. Genesis 4–6 lives in `gen-4-6.json`. Genesis 7–9 lives in `gen-7-9.json`. Genesis 10–13 lives in `gen-10-13.json`. Genesis 14–17 lives in `gen-14-17.json`. Genesis 18–21 lives in `gen-18-21.json`. Genesis 22–25 lives in `gen-22-25.json`. Genesis 26–29 lives in `gen-26-29.json`. Each file is a catalog in Genesis order, and the lab lists the eight catalogs in that same order. YLT and WEB on each item are copies of the pinned texts named below. The test `scripts/translation-lab.test.mjs` checks those strings still match. JPS 1917 is one pin file per verse, and `readings.jps` equals that file’s line.

## YLT

- File: `data/paradigms/ylt.json`
- Key: `verses["Gen.1.3"]`, and the same `verses[ref]` key for each other catalog ref

## WEB

- File: `public/tanakh/books/Gen.json`
- Field: the chapter, the verse number, `en.lines[0].text`
- That line is the versemap reading of the pinned World English Bible.

## JPS 1917

JPS 1917 is not in the versemap. The Look line for a verse is the one line in `data/translation-lab/jps1917/GEN.{chapter}.{verse}.txt`. Genesis 1:3 is `jps1917/GEN.1.3.txt`. The other verses in the catalogs have the same kind of file. Each file is one line copied from a public-domain export, not retyped.

- Local files: `data/translation-lab/jps1917/GEN.1.1.txt` through the other catalog verses, including `data/translation-lab/jps1917/GEN.1.3.txt`. The Genesis 4–29 lines are the approved items’ `readings.jps` strings, which name this same export. They were copied, not retyped.
- Upstream: [BibleNLP/ebible](https://github.com/BibleNLP/ebible) `corpus/eng-engjps.txt` at commit `7c76696c0ab2a5b69258342522fdb2c5db055200` (blob `050e194f2903d831541b7d28b569190c4d07dde9`)
- Verse index: `metadata/vref.txt` in that same commit (blob `93eeaf7efa57b877a3ed2be5de3fa595a99e069f`). Genesis 1:3 is the line `GEN 1:3`. Each other verse uses `GEN {chapter}:{verse}`.
- Work: The Holy Scriptures According to the Masoretic Text, Jewish Publication Society, 1917
- License: Public Domain. eBible.org distributes this Old JPS text as public domain. Each file is the verse line only.

`SHA256SUMS` pins `gen-1-3.json`, `gen-4-6.json`, `gen-7-9.json`, `gen-10-13.json`, `gen-14-17.json`, `gen-18-21.json`, `gen-22-25.json`, `gen-26-29.json`, and every `jps1917` pin file. Each catalog’s `readings.jps` must equal the verse line.
