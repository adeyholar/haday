import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/panel";
import { LAB_CREDITS } from "@/lib/translation-lab/credits";
import {
  assembleEnglishVisible,
  assembleTiles,
  flowingSentences,
  glossVisible,
  gradeAssemble,
  gradeChunks,
  gradeSay,
  gradeSmooth,
  lookEnglishVisible,
  lookReadings,
  readNoteVisible,
  sayChoices,
  sayChoicesVisible,
  smoothEnglishVisible,
  smoothTiles,
  type ChunkMark,
} from "@/lib/translation-lab/grade";
import { explainMorph } from "@/lib/morph-parse";
import {
  chunkShown,
  chunkWords,
  LAB_PARTICLES,
  LAB_VERSES,
  labChapterGroups,
  labVerseByRef,
  lookOrderLines,
  shownWord,
  verseHebrew,
  type LabChunk,
  type LabPath,
  type LabRole,
  type LabStep,
  type LabVerse,
} from "@/lib/translation-lab/verse";

const ROLES: LabRole[] = ["subject", "verb", "object", "particle", "other"];
const STEPS: LabStep[] = ["read", "chunk", "say", "assemble", "smooth", "look"];

function StepRow({ step }: { step: LabStep }) {
  return (
    <ol className="mb-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide">
      {STEPS.map((name) => {
        const current = name === step;
        return (
          <li
            key={name}
            className={current ? "dark-seg-on rounded-[var(--radius-sm)] bg-[#2f4a42] px-2 py-1 text-[#f6f1e8]" : "px-2 py-1 text-ink"}
            aria-current={current ? "step" : undefined}
          >
            {name}
          </li>
        );
      })}
    </ol>
  );
}
const NAME = "יהוה";

type DraftMark = { id: string; roles: (LabRole | undefined)[]; particles: string[] };

function He({ children }: { children: string }) {
  return (
    <bdi lang="he" dir="rtl">
      {children}
    </bdi>
  );
}

function AdonaiNote({ note }: { note: string }) {
  const at = note.indexOf(NAME);
  if (at < 0) return note;
  return (
    <>
      {note.slice(0, at)}
      <He>{NAME}</He>
      {note.slice(at + NAME.length)}
    </>
  );
}

function ReadNotes({ verse, step, englishTapped }: { verse: LabVerse; step: LabStep; englishTapped: boolean }) {
  const notes = (verse.readNotes ?? []).filter((note) => readNoteVisible(note.text, step, englishTapped));
  if (notes.length === 0) return null;
  return (
    <div className="mt-4 space-y-2">
      {notes.map((note) => (
        <p key={note.text} className="text-sm text-primary">
          {note.text}
        </p>
      ))}
    </div>
  );
}

function FlowingSentence({ verse }: { verse: LabVerse }) {
  const sentences = flowingSentences(verse, "smooth");
  const model = sentences[0];
  const alias = sentences[1];
  if (!model) return null;
  return (
    <div>
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">The sentence</h2>
      <p className="mt-1 text-base text-ink">{model}</p>
      {alias ? <p className="mt-2 text-sm text-muted">Also accepted: {alias}</p> : null}
      {verse.chunks.some((chunk) => chunk.learnerNote) ? (
        <div className="mt-3 space-y-2">
          {verse.chunks.map((chunk) =>
            chunk.learnerNote ? (
              <p key={chunk.id} className="text-sm text-primary">
                {chunk.learnerNote}
              </p>
            ) : null,
          )}
        </div>
      ) : null}
    </div>
  );
}

export function OpenLab({ path }: { path: LabPath }) {
  const [ref, setRef] = useState(LAB_VERSES[0]?.ref ?? "");
  const [step, setStep] = useState<LabStep>("read");
  const [closedChapters, setClosedChapters] = useState<number[]>([]);
  const [extraOpen, setExtraOpen] = useState<number[]>([]);
  const verse = labVerseByRef(ref);
  const chapters = labChapterGroups();
  useEffect(() => {
    if (!verse) return;
    setClosedChapters((list) => (list.includes(verse.chapter) ? list.filter((chapter) => chapter !== verse.chapter) : list));
  }, [verse]);
  if (!verse) {
    return (
      <div className="mx-auto w-full max-w-2xl px-5 py-8" data-lab-open="1">
        <p className="text-sm text-muted">This verse is not in the lab.</p>
      </div>
    );
  }
  return (
    <div className="mx-auto w-full max-w-2xl px-5 py-8" data-lab-open="1">
      {path === "bbh" ? (
        <Link to="/hub/listen" className="mb-3 inline-flex min-h-11 items-center font-semibold text-primary">
          ‹ Back
        </Link>
      ) : (
        <Link to="/iibs" className="mb-3 inline-flex min-h-11 items-center font-semibold text-primary">
          ‹ Back
        </Link>
      )}
      <Panel>
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Translation lab</p>
        <h1 className="mt-1 font-display text-3xl font-bold text-ink">
          Genesis {verse.chapter}:{verse.verse}
        </h1>
        <p className="mt-2 text-sm text-muted">
          {path === "bbh" ? "Grammar Path. The gloss stays hidden until you tap." : "English stays hidden until you tap."}
        </p>
        <nav className="mt-4" aria-label="Verses">
          {chapters.map((group) => {
            const expanded = group.chapter === verse.chapter ? !closedChapters.includes(group.chapter) : extraOpen.includes(group.chapter);
            const label = `Genesis ${group.chapter}`;
            const listId = `lab-chapter-${group.chapter}`;
            return (
              <div key={group.chapter} className="mt-3">
                <h2 className="text-sm font-semibold text-ink">
                  <button
                    type="button"
                    className="lab-chapter-row flex min-h-11 w-full items-center gap-2 rounded-[var(--radius-md)] px-2 font-semibold text-ink hover:bg-[#f6f1e8] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f4a42]"
                    aria-expanded={expanded}
                    aria-controls={listId}
                    onClick={() => {
                      if (group.chapter === verse.chapter) {
                        setClosedChapters((list) =>
                          list.includes(group.chapter) ? list.filter((chapter) => chapter !== group.chapter) : [...list, group.chapter],
                        );
                        return;
                      }
                      setExtraOpen((list) =>
                        list.includes(group.chapter) ? list.filter((chapter) => chapter !== group.chapter) : [...list, group.chapter],
                      );
                    }}
                  >
                    <span aria-hidden="true">{expanded ? "▾" : "▸"}</span>
                    {label}
                  </button>
                </h2>
                <div id={listId} hidden={!expanded} className="mt-2 flex flex-wrap gap-2">
                    {group.verses.map((item) => {
                      const pressed = item.ref === verse.ref;
                      return (
                        <button
                          key={item.ref}
                          type="button"
                          aria-pressed={pressed}
                          className={`min-h-11 rounded-[var(--radius-md)] px-3 text-sm font-semibold ${pressed ? "bg-primary text-primary-foreground" : "bg-surface text-ink shadow-[var(--shadow-border)]"}`}
                          onClick={() => {
                            setRef(item.ref);
                            setStep("read");
                          }}
                        >
                          {item.chapter}:{item.verse}
                        </button>
                      );
                    })}
                  </div>
              </div>
            );
          })}
        </nav>
      </Panel>
      <LabSession key={verse.ref} path={path} verse={verse} onStep={setStep} />
    </div>
  );
}

function LabSession({ path, verse, onStep }: { path: LabPath; verse: LabVerse; onStep: (step: LabStep) => void }) {
  const [step, setStep] = useState<LabStep>("read");
  useEffect(() => {
    onStep(step);
  }, [onStep, step]);
  const [picked, setPicked] = useState<string | null>(null);
  const [englishTap, setEnglishTap] = useState<string | null>(null);
  const [marks, setMarks] = useState<Record<string, DraftMark>>({});
  const [chunkMiss, setChunkMiss] = useState<string[] | null>(null);
  const [sayAt, setSayAt] = useState(0);
  const [sayOpen, setSayOpen] = useState(false);
  const [sayNote, setSayNote] = useState("");
  const [placed, setPlaced] = useState<string[]>([]);
  const [assembleNote, setAssembleNote] = useState("");
  const [assembleOpen, setAssembleOpen] = useState(false);
  const [smoothPlaced, setSmoothPlaced] = useState<string[]>([]);
  const [smoothNote, setSmoothNote] = useState("");
  const [smoothOpen, setSmoothOpen] = useState(false);
  const [smoothDone, setSmoothDone] = useState(false);
  const [lookOpen, setLookOpen] = useState(false);
  const shownChunks = chunkMiss ? verse.chunks.filter((chunk) => chunkMiss.includes(chunk.id)) : verse.chunks;
  const sayChunk = verse.chunks[sayAt];
  const look = lookReadings(verse);
  const bank = assembleTiles(verse).filter((tile) => !placed.includes(tile.id));
  const smoothBank = smoothTiles(verse).filter((tile) => !smoothPlaced.includes(tile.id));

  function setWordRole(chunk: LabChunk, index: number, role: LabRole) {
    setMarks((prev) => {
      const current = prev[chunk.id];
      const roles = current?.roles ? [...current.roles] : chunk.words.map(() => undefined);
      roles[index] = role;
      return { ...prev, [chunk.id]: { id: chunk.id, roles, particles: current?.particles ?? [] } };
    });
  }

  function toggleParticle(chunk: LabChunk, particle: string) {
    setMarks((prev) => {
      const current = prev[chunk.id];
      const had = current?.particles ?? [];
      const particles = had.includes(particle) ? had.filter((item) => item !== particle) : [...had, particle];
      const roles = current?.roles ? [...current.roles] : chunk.words.map(() => undefined);
      return { ...prev, [chunk.id]: { id: chunk.id, roles, particles } };
    });
  }

  function checkChunks() {
    const ready: ChunkMark[] = Object.values(marks).flatMap((mark) => {
      if (mark.roles.length === 0 || mark.roles.some((role) => !role)) return [];
      return [{ id: mark.id, roles: mark.roles.filter((role): role is LabRole => !!role), particles: mark.particles }];
    });
    const result = gradeChunks(ready, verse);
    if (result.ok) {
      setChunkMiss(null);
      setSayAt(0);
      setSayOpen(false);
      setSayNote("");
      setStep("say");
      return;
    }
    setChunkMiss(result.missed);
  }

  function pickSay(choice: string) {
    if (!sayChunk) return;
    if (!gradeSay(sayChunk.id, choice, verse)) {
      setSayNote("Not this word. The same chunk comes back.");
      return;
    }
    setSayNote("");
    setSayOpen(false);
    if (sayAt + 1 >= verse.chunks.length) {
      setPlaced([]);
      setAssembleNote("");
      setAssembleOpen(false);
      setSmoothPlaced([]);
      setSmoothNote("");
      setSmoothOpen(false);
      setSmoothDone(false);
      setLookOpen(false);
      setStep("assemble");
      return;
    }
    setSayAt(sayAt + 1);
  }

  function checkAssemble() {
    const order = placed.map((id) => verse.chunks.find((chunk) => chunk.id === id)?.literal ?? "");
    if (!gradeAssemble(order, verse)) {
      setAssembleNote("That is not the Hebrew order.");
      setPlaced([]);
      return;
    }
    setSmoothPlaced([]);
    setSmoothNote("");
    setSmoothOpen(false);
    setSmoothDone(false);
    setLookOpen(false);
    setStep("smooth");
  }

  function checkSmooth() {
    const order = smoothPlaced.map((id) => verse.chunks.find((chunk) => chunk.id === id)?.smooth ?? "");
    if (!gradeSmooth(order, verse)) {
      setSmoothNote("Not quite. That is not the Hebrew order.");
      setSmoothPlaced([]);
      return;
    }
    setSmoothDone(true);
    setSmoothNote("");
  }

  return (
    <>
      {step === "read" ? (
        <Panel className="mt-4">
          <StepRow step={step} />
          <p className="he-verse text-3xl leading-relaxed text-ink" dir="rtl" lang="he">
            {verseHebrew(verse)}
          </p>
          <div className="mt-4 flex flex-wrap gap-2" dir="rtl">
            {verse.chunks.map((chunk) => (
              <button
                key={chunk.id}
                type="button"
                className="min-h-12 rounded-[var(--radius-md)] bg-surface px-3 text-2xl text-ink shadow-[var(--shadow-border)]"
                lang="he"
                onClick={() => setPicked(chunk.id)}
              >
                <He>{chunkShown(chunk, verse)}</He>
              </button>
            ))}
          </div>
          {picked ? (
            <ParseBlock
              path={path}
              verse={verse}
              chunkId={picked}
              englishTap={englishTap}
              onEnglish={() => setEnglishTap(picked)}
            />
          ) : null}
          <ReadNotes verse={verse} step="read" englishTapped={englishTap !== null} />
          <Button type="button" className="dark-seg-on mt-4" onClick={() => setStep("chunk")}>
            Mark the chunks
          </Button>
        </Panel>
      ) : null}

      {step === "chunk" ? (
        <Panel className="mt-4">
          <StepRow step={step} />
          <p className="text-sm text-muted">
            Mark each word. A maqqef group stays together. Mark{" "}
            {LAB_PARTICLES.map((particle, index) => (
              <span key={particle}>
                {index === 0 ? "" : index === LAB_PARTICLES.length - 1 ? ", or " : ", "}
                <He>{particle}</He>
              </span>
            ))}{" "}
            when that particle is inside the chunk.
          </p>
          <ul className="mt-4 space-y-4">
            {shownChunks.map((chunk) => {
              const mark = marks[chunk.id];
              const words = chunkWords(chunk, verse);
              return (
                <li key={chunk.id}>
                  <p className="he-verse text-2xl text-ink" dir="rtl" lang="he">
                    <He>{chunkShown(chunk, verse)}</He>
                  </p>
                  {words.map((word, index) => (
                    <div key={word.id} className="mt-3">
                      <p className="text-sm text-ink">
                        <He>{shownWord(word, verse)}</He>
                        <span className="text-xs text-muted"> OSHB {word.n}</span>
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {ROLES.map((role) => {
                          const pressed = mark?.roles[index] === role;
                          return (
                            <button
                              key={role}
                              type="button"
                              aria-pressed={pressed}
                              className={`min-h-11 rounded-[var(--radius-md)] px-3 text-sm font-semibold ${pressed ? "bg-primary text-primary-foreground" : "bg-surface text-ink shadow-[var(--shadow-border)]"}`}
                              onClick={() => setWordRole(chunk, index, role)}
                            >
                              {role}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  <div className="mt-2 flex flex-wrap gap-2" dir="rtl">
                    {LAB_PARTICLES.map((particle) => {
                      const pressed = mark?.particles.includes(particle) ?? false;
                      return (
                        <button
                          key={particle}
                          type="button"
                          lang="he"
                          aria-pressed={pressed}
                          className={`min-h-11 rounded-[var(--radius-md)] px-3 text-lg ${pressed ? "bg-primary text-primary-foreground" : "bg-surface text-ink shadow-[var(--shadow-border)]"}`}
                          onClick={() => toggleParticle(chunk, particle)}
                        >
                          <He>{particle}</He>
                        </button>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
          {chunkMiss ? <p className="mt-3 text-sm text-primary">Only the missed chunks come back.</p> : null}
          <Button type="button" className="mt-4" onClick={checkChunks}>
            Check the chunks
          </Button>
        </Panel>
      ) : null}

      {step === "say" && sayChunk ? (
        <Panel className="mt-4">
          <StepRow step={step} />
          <p className="he-verse text-3xl text-ink" dir="rtl" lang="he">
            <He>{chunkShown(sayChunk, verse)}</He>
          </p>
          <p className="mt-2 text-sm text-muted">Pick a meaning.</p>
          {path === "iibs" ? (
            <button
              type="button"
              className="mt-3 min-h-11 font-semibold text-primary"
              aria-expanded={sayOpen}
              aria-controls={`lab-say-${sayChunk.id}`}
              onClick={() => setSayOpen(true)}
            >
              English
            </button>
          ) : null}
          {sayChoicesVisible(path, sayOpen) ? (
            <div id={`lab-say-${sayChunk.id}`} className="mt-3 flex flex-col gap-2">
              {sayChoices(sayChunk).map((choice) => (
                <button
                  key={choice}
                  type="button"
                  className="min-h-12 rounded-[var(--radius-md)] bg-surface px-3 text-start text-sm font-semibold text-ink shadow-[var(--shadow-border)]"
                  onClick={() => pickSay(choice)}
                >
                  {choice}
                </button>
              ))}
            </div>
          ) : null}
          {sayNote ? <p className="mt-3 text-sm text-primary">{sayNote}</p> : null}
        </Panel>
      ) : null}

      {step === "assemble" ? (
        <Panel className="mt-4">
          <StepRow step={step} />
          <p className="text-sm text-muted">Put the tiles in Hebrew order.</p>
          {path === "iibs" ? (
            <button
              type="button"
              className="mt-3 min-h-11 font-semibold text-primary"
              aria-expanded={assembleOpen}
              aria-controls="lab-assemble"
              onClick={() => setAssembleOpen(true)}
            >
              English
            </button>
          ) : null}
          {assembleEnglishVisible(path, assembleOpen) ? (
            <div id="lab-assemble">
              <p className="mt-3 min-h-12 text-base text-ink">
                {placed.map((id) => verse.chunks.find((chunk) => chunk.id === id)?.literal).join(" · ") || "Tap a tile."}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {bank.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    className="min-h-12 rounded-[var(--radius-md)] bg-surface px-3 text-sm font-semibold text-ink shadow-[var(--shadow-border)]"
                    onClick={() => setPlaced((prev) => [...prev, tile.id])}
                  >
                    {tile.label}
                  </button>
                ))}
              </div>
              {assembleNote ? <p className="mt-3 text-sm text-primary">{assembleNote}</p> : null}
              <div className="mt-4 flex gap-2">
                <Button type="button" variant="outline" onClick={() => setPlaced((prev) => prev.slice(0, -1))}>
                  Undo
                </Button>
                <Button type="button" onClick={checkAssemble}>
                  Check the order
                </Button>
              </div>
            </div>
          ) : null}
        </Panel>
      ) : null}

      {step === "smooth" ? (
        <Panel className="mt-4">
          <StepRow step={step} />
          <p className="text-sm text-muted">Put the smooth wordings in Hebrew order.</p>
          {path === "iibs" ? (
            <button
              type="button"
              className="mt-3 min-h-11 font-semibold text-primary"
              aria-expanded={smoothOpen}
              aria-controls="lab-smooth"
              onClick={() => setSmoothOpen(true)}
            >
              English
            </button>
          ) : null}
          {smoothEnglishVisible(path, smoothOpen) ? (
            <div id="lab-smooth">
              {smoothDone ? (
                <div className="mt-3">
                  <FlowingSentence verse={verse} />
                  <Button type="button" className="mt-4" onClick={() => setStep("look")}>
                    Look at the translations
                  </Button>
                </div>
              ) : (
                <>
                  <p className="mt-3 min-h-12 text-base text-ink">
                    {smoothPlaced.map((id) => verse.chunks.find((chunk) => chunk.id === id)?.smooth).join(" · ") || "Tap a tile."}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {smoothBank.map((tile) => (
                      <button
                        key={tile.id}
                        type="button"
                        className="min-h-12 rounded-[var(--radius-md)] bg-surface px-3 text-sm font-semibold text-ink shadow-[var(--shadow-border)]"
                        onClick={() => setSmoothPlaced((prev) => [...prev, tile.id])}
                      >
                        {tile.label}
                      </button>
                    ))}
                  </div>
                  {smoothNote ? <p className="mt-3 text-sm text-primary">{smoothNote}</p> : null}
                  <div className="mt-4 flex gap-2">
                    <Button type="button" variant="outline" onClick={() => setSmoothPlaced((prev) => prev.slice(0, -1))}>
                      Undo
                    </Button>
                    <Button type="button" onClick={checkSmooth}>
                      Check the smooth order
                    </Button>
                  </div>
                </>
              )}
            </div>
          ) : null}
        </Panel>
      ) : null}

      {step === "look" ? (
        <Panel className="mt-4">
          <StepRow step={step} />
          {path === "iibs" ? (
            <button
              type="button"
              className="min-h-11 font-semibold text-primary"
              aria-expanded={lookOpen}
              aria-controls="lab-look"
              onClick={() => setLookOpen(true)}
            >
              English
            </button>
          ) : null}
          {lookEnglishVisible(path, step, lookOpen) ? (
            <div id="lab-look">
              <FlowingSentence verse={verse} />
              <h2 className="mt-4 text-sm font-semibold uppercase tracking-wide text-muted">In Hebrew order</h2>
              <p className="mt-1 text-base text-ink">{lookOrderLines(verse).join(" · ")}</p>
              <h2 className="mt-4 text-sm font-semibold uppercase tracking-wide text-muted">Young's Literal Translation</h2>
              <p className="mt-1 text-base text-ink">{look.ylt}</p>
              <h2 className="mt-4 text-sm font-semibold uppercase tracking-wide text-muted">World English Bible</h2>
              <p className="mt-1 text-base text-ink">{look.web}</p>
              <h2 className="mt-4 text-sm font-semibold uppercase tracking-wide text-muted">JPS 1917</h2>
              <p className="mt-1 text-base text-ink">{look.jps}</p>
              {look.note ? (
                <p className="mt-4 text-sm text-primary">
                  <AdonaiNote note={look.note} />
                </p>
              ) : null}
              <ReadNotes verse={verse} step="look" englishTapped />
              <p className="mt-4 text-xs text-muted">{LAB_CREDITS}</p>
            </div>
          ) : null}
        </Panel>
      ) : null}
    </>
  );
}

function ParseBlock({
  path,
  verse,
  chunkId,
  englishTap,
  onEnglish,
}: {
  path: LabPath;
  verse: LabVerse;
  chunkId: string;
  englishTap: string | null;
  onEnglish: () => void;
}) {
  const chunk = verse.chunks.find((item) => item.id === chunkId);
  if (!chunk) return null;
  const showGloss = glossVisible(path, englishTap === chunkId);
  return (
    <div className="mt-4 text-sm text-ink">
      {chunkWords(chunk, verse).map((word) => (
        <p key={word.id}>
          <He>{shownWord(word, verse)}</He>
          {" · "}
          {explainMorph(word.morph)}
        </p>
      ))}
      {showGloss ? (
        <p id={`lab-gloss-${chunk.id}`} className="mt-2">
          Class gloss: {chunk.literal}
        </p>
      ) : null}
      <button
        type="button"
        className="mt-2 min-h-11 font-semibold text-primary"
        aria-expanded={showGloss}
        aria-controls={`lab-gloss-${chunk.id}`}
        onClick={onEnglish}
      >
        Show the English for this word
      </button>
    </div>
  );
}
