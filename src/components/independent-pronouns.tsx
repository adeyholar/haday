import { useState } from "react";
import { Link } from "@tanstack/react-router";

type SetId = "pronouns" | "suffixes" | "yiqtol";
type Mode = "quiz" | "drill";

const SETS: { set: SetId; title: string; line: string }[] = [
  {
    set: "pronouns",
    title: "Independent pronouns",
    line: "Quiz the persons: I, you, he, she, we, they.",
  },
  {
    set: "suffixes",
    title: "Pronominal suffixes",
    line: "Qal perfect 3ms. He killed him, her, you, me, them, us.",
  },
  {
    set: "yiqtol",
    title: "Qal imperfect suffixes",
    line: "The stem before a pronominal suffix. Holem becomes sheva.",
  },
];

function segmentClass(on: boolean): string {
  return on
    ? "dark-seg-on inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] bg-[#2f4a42] px-3 text-sm font-semibold text-[#f6f1e8]"
    : "dark-seg-off inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] border border-[#1c1814] bg-[#f6f1e8] px-3 text-sm font-semibold text-[#1c1814]";
}

function ModeSwitch({ set }: { set: SetId }) {
  const [mode, setMode] = useState<Mode>("quiz");
  return (
    <div className="mt-3">
      <div className="grid grid-cols-2 gap-2" role="group" aria-label="Quiz or drill">
        <button type="button" aria-pressed={mode === "quiz"} onClick={() => setMode("quiz")} className={segmentClass(mode === "quiz")}>
          {mode === "quiz" ? "✓ Quiz" : "Quiz"}
        </button>
        <button type="button" aria-pressed={mode === "drill"} onClick={() => setMode("drill")} className={segmentClass(mode === "drill")}>
          {mode === "drill" ? "✓ Drill" : "Drill"}
        </button>
      </div>
      {mode === "quiz" ? (
        <Link
          to="/quiz"
          search={{ set }}
          className="dark-seg-on mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius-md)] bg-[#2f4a42] text-sm font-semibold text-[#f6f1e8]"
        >
          Start quiz
        </Link>
      ) : (
        <Link
          to="/drill"
          search={{ set }}
          className="dark-seg-on mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius-md)] bg-[#2f4a42] text-sm font-semibold text-[#f6f1e8]"
        >
          Start drill
        </Link>
      )}
    </div>
  );
}

/** Three special sets. The toggles stay on the page. Start follows the chosen mode. */
export function IndependentPronounLinks() {
  return (
    <section className="mt-4 text-left">
      <h2 className="special-sets-label text-left text-xs font-semibold uppercase tracking-[0.16em] text-ink">Special sets</h2>
      <ul className="mt-2 grid gap-2">
        {SETS.map((item) => (
          <li key={item.set} className="dim-cream-card rounded-[var(--radius-xl)] bg-card p-4 text-ink shadow-[var(--shadow-border)]">
            <span className="block font-display text-2xl font-bold">{item.title}</span>
            <span className="mt-1 block text-sm text-muted">{item.line}</span>
            <ModeSwitch set={item.set} />
          </li>
        ))}
      </ul>
    </section>
  );
}
