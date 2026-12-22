import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { GameMenu } from "@/components/game-menu";
import { Panel } from "@/components/panel";
import { StudyMenu } from "@/components/study-menu";
import { SelfQuizPlay, type SelfQuizMode } from "@/components/self-quiz-play";
import { cn } from "@/lib/cn";
import { COURSE_WEEKS, GAME_CHAPTER_TITLES, itemsForSelection, VOCAB, type VocabItem } from "@/lib/vocab";
import { itemsForTerm2Chapters, term2CardRank, TERM2_WEEKS, VOCAB_S2 } from "@/lib/vocab-s2";
import { useOpenTerm } from "@/lib/use-open-term";
import { useStudy } from "@/lib/store";
import { leadWithWeak, vocabRank } from "@/lib/weak-lead";
import type { GrammarTerm } from "@/lib/path";

type Search = { shell?: "game" | "study" };

const TERM2_CHAPTERS = TERM2_WEEKS.map((row) => row.show);

export const Route = createFileRoute("/self-quiz")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    shell: s.shell === "game" ? "game" : "study",
  }),
  component: SelfQuizPage,
});

function segmentClass(on: boolean): string {
  return on
    ? "dark-seg-on inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] bg-[#2f4a42] px-3 text-sm font-semibold text-[#f6f1e8]"
    : "dark-seg-off inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] border border-[#1c1814] bg-[#f6f1e8] px-3 text-sm font-semibold text-[#1c1814]";
}

function SelfQuizPage() {
  const { shell } = Route.useSearch();
  const term = useOpenTerm();
  return <SelfQuizBody key={term} term={term} gameShell={shell === "game"} />;
}

function SelfQuizBody({ term, gameShell }: { term: GrammarTerm; gameShell: boolean }) {
  const rate = useStudy((s) => s.rate);
  const noteActiveStudy = useStudy((s) => s.noteActiveStudy);
  const [weeks, setWeeks] = useState<number[]>([]);
  const [chapters, setChapters] = useState<number[]>([]);
  const [deck, setDeck] = useState<VocabItem[] | null>(null);
  const [mode, setMode] = useState<SelfQuizMode>("type");
  const [run, setRun] = useState(0);
  const [lastWeak, setLastWeak] = useState<VocabItem[]>([]);
  const second = term === 2;

  const pool = useMemo(
    () => (second ? itemsForTerm2Chapters(chapters) : itemsForSelection(weeks, chapters)),
    [second, weeks, chapters],
  );

  function toggle(list: number[], n: number, set: (v: number[]) => void) {
    set(list.includes(n) ? list.filter((x) => x !== n) : [...list, n]);
  }

  function start(from: VocabItem[]) {
    const cards = useStudy.getState().cards;
    setLastWeak([]);
    setDeck(
      leadWithWeak(
        from,
        (item) => (second ? term2CardRank((id) => vocabRank(cards, id), item.id) : vocabRank(cards, item.id)),
        (item) => item.id,
      ),
    );
    setRun((n) => n + 1);
  }

  const wordWord = pool.length === 1 ? "word" : "words";
  const chapterWord = chapters.length === 1 ? "chapter" : "chapters";

  return (
    <>
      <Panel className="mb-4">
        {gameShell ? <GameMenu /> : <StudyMenu />}
        <h1 className="mt-4 font-display text-3xl font-bold text-ink">Quiz myself</h1>
        <p className="mt-2 max-w-prose text-muted">
          {second
            ? "Pick any chapters (20–35) to combine into one quiz. Type the English or choose from four glosses; missed words come back."
            : "Pick any weeks and chapters. Every word in that mix is in the sitting. Type the English, or pick from four close glosses. A first miss is Try again. A second miss is Not yet — we’ll bring it back."}
        </p>
      </Panel>

      {!deck ? (
        <Panel>
          {second ? null : (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Weeks</p>
              <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                {COURSE_WEEKS.map((w) => {
                  const on = weeks.includes(w.week);
                  return (
                    <button
                      key={w.week}
                      type="button"
                      aria-pressed={on}
                      aria-label={`Week ${w.week}`}
                      onClick={() => toggle(weeks, w.week, setWeeks)}
                      className={cn(segmentClass(on), "px-1 text-xs")}
                    >
                      Wk {w.week}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          {second ? (
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Chapters</p>
              <div className="flex gap-3">
                <button
                  type="button"
                  className={cn("min-h-11 px-1 text-sm font-semibold text-primary", chapters.length === 16 && "opacity-40")}
                  disabled={chapters.length === 16}
                  onClick={() => setChapters([...TERM2_CHAPTERS])}
                >
                  Select all
                </button>
                <button
                  type="button"
                  className={cn("min-h-11 px-1 text-sm font-semibold text-primary", chapters.length === 0 && "opacity-40")}
                  disabled={chapters.length === 0}
                  onClick={() => setChapters([])}
                >
                  Clear
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-primary">Chapters</p>
          )}
          <div className={cn("mt-2 grid gap-1.5", second ? "grid-cols-4 sm:grid-cols-8" : "grid-cols-5")}>
            {(second ? TERM2_CHAPTERS : Array.from({ length: 19 }, (_, i) => i + 1)).map((ch) => {
              const on = chapters.includes(ch);
              const title = second
                ? TERM2_WEEKS.find((row) => row.show === ch)?.hint
                : GAME_CHAPTER_TITLES[ch];
              return (
                <button
                  key={ch}
                  type="button"
                  title={title}
                  aria-pressed={on}
                  aria-label={title ? `Chapter ${ch} ${title}` : `Chapter ${ch}`}
                  onClick={() => toggle(chapters, ch, setChapters)}
                  className={cn(segmentClass(on), "tabular-nums")}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-sm text-muted">
            {pool.length === 0
              ? second
                ? "Pick at least one chapter to start."
                : "Pick at least one week or chapter to start."
              : second
                ? `${pool.length} ${wordWord} across ${chapters.length} ${chapterWord} — full deck, no cap`
                : `${pool.length} ${wordWord} — full deck, no cap`}
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Answer format">
            <button type="button" aria-pressed={mode === "type"} onClick={() => setMode("type")} className={segmentClass(mode === "type")}>
              {mode === "type" ? "✓ Type English" : "Type English"}
            </button>
            <button
              type="button"
              aria-pressed={mode === "choice"}
              onClick={() => setMode("choice")}
              className={segmentClass(mode === "choice")}
            >
              {mode === "choice" ? "✓ 4 choices" : "4 choices"}
            </button>
          </div>
          <button
            type="button"
            className={cn(segmentClass(true), "mt-3 w-full", !pool.length && "opacity-40")}
            disabled={!pool.length}
            onClick={() => start(pool)}
          >
            Start quiz
          </button>
        </Panel>
      ) : (
        <Panel>
          <SelfQuizPlay
            key={run}
            items={deck}
            mode={mode}
            choicePool={pool}
            fallback={second ? VOCAB_S2 : VOCAB}
            onMark={(id, m) => {
              if (m === "weak") rate(id, "again");
              else if (m === "strong") rate(id, "easy");
              else rate(id, "good");
            }}
            onAttempt={noteActiveStudy}
            onDone={(weak) => setLastWeak(weak)}
          />
          <div className="mt-4 flex flex-col gap-2">
            {lastWeak.length ? (
              <button
                type="button"
                className={cn(segmentClass(false), "w-full")}
                onClick={() => start(lastWeak)}
              >
                Retry weak only
              </button>
            ) : null}
            <button
              type="button"
              className={cn(segmentClass(false), "w-full")}
              onClick={() => {
                setDeck(null);
                setLastWeak([]);
              }}
            >
              New mix
            </button>
          </div>
        </Panel>
      )}
    </>
  );
}
