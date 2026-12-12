import { useState } from "react";
import { Link } from "@tanstack/react-router";

type SetId = "pronouns" | "suffixes" | "yiqtol";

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
    ? "inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] bg-primary text-primary-foreground px-3 text-sm font-semibold"
    : "inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] border border-ink/40 bg-surface px-3 text-sm font-semibold text-ink";
}

function ModeSwitch({ set }: { set: SetId }) {
  const [mode, setMode] = useState<"quiz" | "drill">("quiz");
  return (
    <div className="mt-3 grid grid-cols-2 gap-2" role="group" aria-label="Quiz or drill">
      <Link
        to="/quiz"
        search={{ set }}
        aria-pressed={mode === "quiz"}
        onClick={() => setMode("quiz")}
        className={segmentClass(mode === "quiz")}
      >
        {mode === "quiz" ? <span aria-hidden="true">✓ </span> : null}
        Quiz
      </Link>
      <Link
        to="/drill"
        search={{ set }}
        aria-pressed={mode === "drill"}
        onClick={() => setMode("drill")}
        className={segmentClass(mode === "drill")}
      >
        {mode === "drill" ? <span aria-hidden="true">✓ </span> : null}
        Drill
      </Link>
    </div>
  );
}

/** Three special sets. Quiz and Drill share the set id. Shown on Practice and Scripture Practice. */
export function IndependentPronounLinks() {
  return (
    <section className="mt-4">
      <h2 className="font-display text-2xl font-bold text-ink">Special sets</h2>
      <ul className="mt-2 grid gap-2">
        {SETS.map((item) => (
          <li key={item.set} className="rounded-[var(--radius-xl)] bg-card p-4 text-ink shadow-[var(--shadow-border)]">
            <span className="block font-display text-2xl font-bold">{item.title}</span>
            <span className="mt-1 block text-sm text-muted">{item.line}</span>
            <ModeSwitch set={item.set} />
          </li>
        ))}
      </ul>
    </section>
  );
}
