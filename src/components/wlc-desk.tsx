import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { clusterOffsets, joinsNext, verseLabel, wlcMaqafChains, type WlcChapter, type WlcWord } from "@/lib/wlc";
import type { FollowSpot } from "@/lib/wlc-follow";
import { useFollowScroll } from "@/lib/use-follow-scroll";
import { placeDesktopCard, wordFullyOffScreen, desktopCardSheet, type DesktopCardPlace } from "@/lib/wlc-card-place";
import { WlcLexicon } from "@/components/wlc-lexicon";
import { Link } from "@tanstack/react-router";
import { MorphLines } from "@/components/morph-lines";
import { poolFor } from "@/lib/reading-loop/pool";
import { lemmaForReading, ketivQereNumbers } from "@/lib/reading-loop/strong-lemma";
import { ketivDisplay, type KetivNote } from "@/lib/ketiv-qere";
import { isBookId, type BookId } from "@/lib/tanakh-canon";
import { savePassagePack, passageDrillIds, type StudyScope } from "@/lib/reading-loop/passage";

function verseParse(ref: string): { book: BookId; chapter: number; verse: number } | undefined {
  const [raw, ch, v] = ref.split(".");
  const chapter = Number(ch);
  const verse = Number(v);
  if (!raw || !isBookId(raw) || !chapter || !verse) return undefined;
  return { book: raw, chapter, verse };
}

function ketivNumbers(chapter: WlcChapter, word: WlcWord): number[] | undefined {
  const place = shownPlace(chapter, word);
  if (!place) return undefined;
  return ketivQereNumbers(place.shown, place.index);
}

function shownPlace(chapter: WlcChapter, word: WlcWord): { shown: WlcWord[]; index: number } | undefined {
  for (const verse of chapter.verses) {
    const shown = verse.words.filter((item) => item.kq_role !== "qere");
    const index = shown.findIndex((item) => item.id === word.id);
    if (index >= 0) return { shown, index };
  }
  return undefined;
}

/** The chapter page scrolls. On a desktop the word card floats and does not reserve a column. */
export const WLC_PAGE_SCROLL_QUERY = "(min-width: 0px)";
const WLC_SIDE_CARD_QUERY = "(min-width: 1024px)";

function pageScrolls(): boolean {
  return true;
}

function sideCard(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia(WLC_SIDE_CARD_QUERY).matches
    : false;
}

export type SheetTone = "light" | "dim";
export type SheetSize = "tight" | "small" | "page" | "large";

function WordFace({
  word,
  note,
  picked,
  spoken,
  dim,
  onPick,
}: {
  word: WlcWord;
  note: KetivNote | null;
  picked: boolean;
  spoken: boolean;
  dim: boolean;
  onPick: (word: WlcWord) => void;
}) {
  const face = note ? note.q : word.surface;
  const stressAt = note ? undefined : word.stress?.letter_index;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const faceRef = useRef<HTMLSpanElement>(null);
  const overlayRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const faceEl = faceRef.current;
    const overlay = overlayRef.current;
    if (stressAt == null || !button || !faceEl || !overlay) return;

    const place = () => {
      const text = faceEl.firstChild;
      const rangeAt = clusterOffsets(face)[stressAt];
      if (!text || text.nodeType !== Node.TEXT_NODE || !rangeAt) {
        overlay.style.visibility = "hidden";
        return;
      }
      const range = document.createRange();
      range.setStart(text, rangeAt.start);
      range.setEnd(text, rangeAt.end);
      const rects = [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0);
      if (!rects.length) {
        overlay.style.visibility = "hidden";
        return;
      }
      let left = Infinity;
      let right = -Infinity;
      let top = Infinity;
      for (const rect of rects) {
        left = Math.min(left, rect.left);
        right = Math.max(right, rect.right);
        top = Math.min(top, rect.top);
      }
      const cs = getComputedStyle(faceEl);
      const fontSize = parseFloat(cs.fontSize) || 16;
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      let ascent = fontSize;
      if (ctx) {
        ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const metrics = ctx.measureText(face.slice(rangeAt.start, rangeAt.end) || "א");
        if (metrics.fontBoundingBoxAscent) ascent = metrics.fontBoundingBoxAscent;
      }
      const buttonRect = button.getBoundingClientRect();
      overlay.style.visibility = "visible";
      overlay.style.left = `${left - buttonRect.left}px`;
      overlay.style.width = `${Math.max(0, right - left)}px`;
      overlay.style.top = `${top + ascent + fontSize * 0.72 - buttonRect.top}px`;
    };

    place();
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) place();
    });
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
    watch?.observe(button);
    watch?.observe(faceEl);
    const sheet = button.closest(".manuscript-sheet");
    if (sheet) watch?.observe(sheet);
    window.addEventListener("resize", place);
    return () => {
      cancelled = true;
      watch?.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [face, stressAt]);

  return (
    <button
      ref={buttonRef}
      type="button"
      dir="rtl"
      aria-pressed={picked}
      onClick={() => onPick(word)}
      className={`ms-word inline-flex min-h-11 items-center px-0.5 py-1 ${picked ? "ms-picked" : ""} ${
        spoken ? "ms-spoken" : ""
      } ${dim && !picked ? "ms-unknown" : ""} ${joinsNext(word) ? "ms-joins" : ""}`}
    >
      <span ref={faceRef} className="he-taam ms-word-face" lang="he">
        {face}
      </span>
      {stressAt != null ? (
        <span
          ref={overlayRef}
          className="ms-stress"
          aria-hidden="true"
          data-stress-index={stressAt}
        />
      ) : null}
      {note ? (
        <span className="he-taam ms-qere ms-1" lang="he">
          ({note.k})
        </span>
      ) : null}
      {word.trailer ? (
        <span className="he-taam ms-trailer" lang="he">
          {word.trailer}
        </span>
      ) : null}
    </button>
  );
}

function stressLabel(word: WlcWord): string {
  const stress = word.stress;
  if (!stress) return "—";
  const place = `${stress.syll_from_end} from the end`;
  if (stress.source === "postpositive-single") return `${place}. One pashta, so the stress is final.`;
  if (stress.source === "doubled") return `${place}. Doubled accent.`;
  if (stress.source) return `${place}. ${stress.source}`;
  return place;
}

function metegLine(word: WlcWord): string {
  const rows = word.meteg ?? [];
  if (!rows.length) return "—";
  return rows
    .map((row) => (row.function === "silluq" ? "silluq, the verse pause" : `meteg on letter ${row.letter_index + 1}`))
    .join(", ");
}

function WordCard({
  word,
  note,
  loop,
  neededIds,
  parse,
  qereNumbers,
  tokenIndex,
  onClose,
}: {
  word: WlcWord;
  note: KetivNote | null;
  loop?: { scope: StudyScope; ref: string; back: string };
  /** Class lemmas in this passage that are not mastered yet. */
  neededIds?: readonly string[];
  parse?: { book: BookId; chapter: number; verse: number };
  qereNumbers?: number[];
  tokenIndex?: number;
  onClose: () => void;
}) {
  const at =
    parse && (qereNumbers || typeof tokenIndex === "number")
      ? { ...parse, ...(typeof tokenIndex === "number" ? { index: tokenIndex } : {}), ...(qereNumbers ? { qereNumbers } : {}) }
      : parse;
  const lemma = loop ? lemmaForReading(word.surface, word.lemma, word.morph, poolFor(loop.scope), at) : undefined;
  const drillIds = lemma ? (neededIds ? passageDrillIds(lemma.id, neededIds) : [lemma.id]) : [];
  const scripture = loop?.scope === "iibs";
  const face = note?.q || word.surface;
  return (
    <div className="rounded-[var(--radius-xl)] bg-card p-4 shadow-[var(--shadow-border)]">
      <div className="flex items-start justify-between gap-3">
        <p className="he-taam text-4xl text-ink" dir="rtl" lang="he">
          {face}
          {!note && word.trailer.trim() ? word.trailer.trim() : ""}
        </p>
        <button type="button" onClick={onClose} className="min-h-11 shrink-0 font-semibold text-primary">
          Close
        </button>
      </div>
      {note ? (
        <p className="mt-1 text-sm text-muted">
          Ketiv{" "}
          <span className="he-taam text-2xl text-primary" dir="rtl" lang="he">
            {note.k}
          </span>
        </p>
      ) : null}
      {word.silluq_inferred ? (
        <p className="mt-2 text-sm text-primary">Silluq here was inferred. This verse has no sof pasuq.</p>
      ) : null}
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div>
          <dt className="text-muted">Consonants</dt>
          <dd className="he-taam text-xl" dir="rtl" lang="he">
            {word.consonants}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Accent</dt>
          <dd>{word.main_accent || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted">Meteg</dt>
          <dd>{metegLine(word)}</dd>
        </div>
        <div>
          <dt className="text-muted">Stress</dt>
          <dd>{stressLabel(word)}</dd>
        </div>
        <div>
          <dt className="text-muted">Pause path</dt>
          <dd>{word.rhythm_path || "—"}</dd>
        </div>
        <div>
          <dt className="text-muted">Lemma</dt>
          <dd className="he-taam text-xl" dir="rtl" lang="he">
            {word.lemma || "—"}
          </dd>
        </div>
        <div>
          <dt className="text-muted">Morph</dt>
          <dd className="break-all">{word.morph || "—"}</dd>
        </div>
      </dl>
      <MorphLines code={word.morph} />
      <div className="mt-3 flex flex-col items-start">
        {lemma && loop && drillIds.length ? (
          scripture ? (
            <Link
              to="/iibs/drill"
              search={{ from: loop.back }}
              onClick={() =>
                savePassagePack({
                  scope: "iibs",
                  ref: loop.ref,
                  label: loop.ref,
                  ids: [...drillIds],
                  back: loop.back,
                })
              }
              className="inline-flex min-h-11 items-center font-semibold text-primary"
            >
              {drillIds.length === 1 ? "Drill this lemma" : `Drill the lemmas this passage needs · ${drillIds.length}`}
            </Link>
          ) : (
            <Link
              to="/drill"
              search={{ set: "passage", from: loop.back }}
              onClick={() =>
                savePassagePack({
                  scope: loop.scope,
                  ref: loop.ref,
                  label: lemma.gloss,
                  ids: [...drillIds],
                  back: loop.back,
                })
              }
              className="inline-flex min-h-11 items-center font-semibold text-primary"
            >
              Drill this lemma
            </Link>
          )
        ) : null}
        {parse ? (
          <Link
            to="/iibs/parse-lab"
            search={{ book: parse.book, ch: parse.chapter, v: parse.verse, n: 1, mode: "guided" }}
            className="inline-flex min-h-11 items-center font-semibold text-primary"
          >
            Parse this verse
          </Link>
        ) : null}
      </div>
      {word.morph_note ? <p className="mt-3 text-sm text-muted">{word.morph_note}</p> : null}
      {word.review ? (
        <p className="mt-3 text-sm text-primary">
          Signed correction. The marks in this frame are the corrected Leningrad reading.
        </p>
      ) : null}
      <WlcLexicon lemma={word.lemma} morph={word.morph} />
    </div>
  );
}

export function WlcReading({
  chapter,
  tone,
  size,
  showNote,
  spot,
  resumeTick = 0,
  dimIds,
  neededIds,
  loop,
}: {
  chapter: WlcChapter;
  tone: SheetTone;
  size: SheetSize;
  showNote: boolean;
  spot: FollowSpot | null;
  resumeTick?: number;
  /** Word ids still to learn. Only applied while Dim unknowns is on. */
  dimIds?: ReadonlySet<string>;
  /** Class lemmas in this passage that are not mastered yet. */
  neededIds?: readonly string[];
  loop?: { scope: StudyScope; ref: string; back: string };
}) {
  const [picked, setPicked] = useState<WlcWord | null>(null);
  const [pickedRef, setPickedRef] = useState("");
  const frame = useRef<HTMLDivElement>(null);
  const system = chapter.verses[0]?.system === "poetic" ? "Poetry" : "Prose";
  const follow = useFollowScroll(spot ? String(spot.verse) : "");
  const { resume, showBack, targetRef } = follow;

  const card = useRef<HTMLDivElement>(null);
  const [cardHeight, setCardHeight] = useState(0);
  const [place, setPlace] = useState<DesktopCardPlace | null>(null);

  const closeCard = (focusWord: boolean) => {
    const word = frame.current?.querySelector<HTMLElement>(".ms-picked");
    setPicked(null);
    if (focusWord) window.setTimeout(() => word?.focus({ preventScroll: true }), 0);
  };

  useEffect(() => {
    setPicked(null);
    if (pageScrolls()) window.scrollTo({ top: 0 });
  }, [chapter.book, chapter.chapter]);

  useEffect(() => {
    if (!picked) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      closeCard(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked]);

  // Phones and short screens: the card is a bottom sheet over the page. Keep the
  // picked word in sight above it, and leave room under the last verse.
  useEffect(() => {
    const el = card.current;
    if (!picked || !el || typeof ResizeObserver === "undefined") {
      setCardHeight(0);
      return;
    }
    const sync = () => setCardHeight(!sideCard() || place?.mode === "sheet" ? el.getBoundingClientRect().height : 0);
    sync();
    const watch = new ResizeObserver(sync);
    watch.observe(el);
    return () => watch.disconnect();
  }, [picked, place?.mode]);

  useLayoutEffect(() => {
    if (!picked) {
      setPlace(null);
      return;
    }
    const mq = window.matchMedia(WLC_SIDE_CARD_QUERY);
    let last: DesktopCardPlace | null = null;
    const measure = () => {
      if (!mq.matches) {
        if (last) {
          last = null;
          setPlace(null);
        }
        return;
      }
      const sheet = frame.current?.getBoundingClientRect();
      const word = frame.current?.querySelector(".ms-picked")?.getBoundingClientRect();
      const toolbar = document.querySelector(".wlc-toolbar")?.getBoundingClientRect();
      const dock = document.querySelector(".read-dock")?.getBoundingClientRect();
      const root = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const dockTop = dock?.top ?? window.innerHeight;
      const toolbarBottom = (toolbar?.bottom ?? 6.75 * root) + 8;
      if (word && wordFullyOffScreen(word, window.innerHeight)) {
        closeCard(false);
        return;
      }
      const next =
        !sheet || !word || sheet.width < 1 || word.width < 1
          ? desktopCardSheet(toolbarBottom, dockTop)
          : placeDesktopCard({
              sheet: { left: sheet.left, right: sheet.right },
              word: { left: word.left, right: word.right },
              viewportWidth: window.innerWidth,
              toolbarBottom,
              dockTop,
              rootFontPx: root,
            });
      if (
        last &&
        last.mode === next.mode &&
        last.side === next.side &&
        Math.abs(last.left - next.left) < 0.5 &&
        Math.abs(last.width - next.width) < 0.5 &&
        Math.abs(last.top - next.top) < 0.5 &&
        Math.abs(last.maxHeight - next.maxHeight) < 0.5
      ) {
        return;
      }
      last = next;
      setPlace(next);
    };
    measure();
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (watch && frame.current) watch.observe(frame.current);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    mq.addEventListener("change", measure);
    return () => {
      watch?.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
      mq.removeEventListener("change", measure);
    };
  }, [picked]);

  useEffect(() => {
    if (!picked || !cardHeight) return;
    const word = frame.current?.querySelector<HTMLElement>(".ms-picked");
    if (!word) return;
    const rect = word.getBoundingClientRect();
    const cardTop = card.current?.getBoundingClientRect().top;
    const room = (cardTop && cardTop > 0 ? cardTop : window.innerHeight - cardHeight) - 12;
    if (rect.bottom > room) window.scrollBy({ top: rect.bottom - room, behavior: "smooth" });
  }, [picked, cardHeight]);

  useEffect(() => {
    if (resumeTick) resume();
  }, [resumeTick, resume]);

  return (
    <div
      className="wlc-reading flex min-h-0 flex-1 flex-col"
      style={cardHeight ? ({ "--wlc-card-h": `${Math.ceil(cardHeight)}px` } as CSSProperties) : undefined}
    >
      {picked ? (
        <div
          ref={card}
          className="wlc-card"
          data-place={place?.mode}
          data-side={place?.side}
          style={
            place && place.mode !== "sheet"
              ? { left: place.left, width: place.width, top: place.top, maxHeight: place.maxHeight }
              : undefined
          }
        >
          <WordCard
            word={picked}
            note={(() => {
              const place = shownPlace(chapter, picked);
              return place ? ketivDisplay(place.shown, place.index) : null;
            })()}
            loop={loop}
            neededIds={neededIds}
            parse={verseParse(pickedRef)}
            qereNumbers={ketivNumbers(chapter, picked)}
            tokenIndex={shownPlace(chapter, picked)?.index}
            onClose={() => closeCard(true)}
          />
        </div>
      ) : null}
      {showBack ? (
        <button type="button" className="read-back min-h-11 rounded-full bg-ink px-4 text-sm font-semibold text-parchment" onClick={resume}>
          Back to the reader
        </button>
      ) : null}
      <div
        ref={frame}
        tabIndex={0}
        aria-label="Chapter manuscript"
        className={`manuscript-sheet manuscript-${size} ${tone === "dim" ? "manuscript-dim" : "manuscript-light"}`}
      >
        {showNote ? (
          <p className="manuscript-note">
            {system}
            {chapter.dataset_version ? ` · Leningrad ${chapter.dataset_version}` : ""}. Accents and meteg stay on the word.
            A signed correction stays in this frame. The line sits under the stressed letter. A word in parentheses is the ketiv.
          </p>
        ) : null}
        <div className="ms-verses">
          {chapter.verses.map((verse, verseIndex) => {
            const shown = verse.words.filter((word) => word.kq_role !== "qere");
            const spokenId = spot?.verse === verseIndex && spot.word != null ? shown[spot.word]?.id : undefined;
            return (
            <div
              key={verse.ref}
              ref={(node) => {
                if (spot?.verse === verseIndex) targetRef.current = node;
              }}
              className={`read-line ms-verse flex items-start ${spot?.verse === verseIndex && spot.word == null ? "ms-spoken-verse" : ""}`}
              dir="rtl"
            >
              <span className="ms-verse-no mt-3 w-8 shrink-0 text-sm font-semibold" dir="ltr">
                {verseLabel(verse.ref)}
              </span>
              <p className="he-verse min-w-0 flex-1">
                {wlcMaqafChains(shown).map((chain) =>
                  chain.length === 1 ? (
                    <WordFace
                      key={chain[0].id}
                      word={chain[0]}
                      note={ketivDisplay(shown, shown.indexOf(chain[0]))}
                      picked={picked?.id === chain[0].id}
                      spoken={spokenId === chain[0].id}
                      dim={Boolean(dimIds?.has(chain[0].id))}
                      onPick={(word) => {
                        setPicked(word);
                        setPickedRef(verse.ref);
                      }}
                    />
                  ) : (
                    <span key={chain[0].id} className="ms-chain" dir="rtl">
                      {chain.map((word) => (
                        <WordFace
                          key={word.id}
                          word={word}
                          note={ketivDisplay(shown, shown.indexOf(word))}
                          picked={picked?.id === word.id}
                          spoken={spokenId === word.id}
                          dim={Boolean(dimIds?.has(word.id))}
                          onPick={(word) => {
                            setPicked(word);
                            setPickedRef(verse.ref);
                          }}
                        />
                      ))}
                    </span>
                  ),
                )}
              </p>
            </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
