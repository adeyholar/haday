import { useEffect, useState, type ReactNode } from "react";
import { clearStrongLoad, lookupStrongResult, type StrongEntry } from "@/lib/strongs";

const SLOW_MS = 4000;
const GIVE_UP_MS = 10000;

type Phase = "loading" | "slow" | "failed" | "missing" | "ready";

/** Spinner, then a slow note, then Try again. A missing entry stays a missing entry. */
export function LexiconStatus({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: (row: StrongEntry) => ReactNode;
}) {
  const [phase, setPhase] = useState<Phase>("loading");
  const [row, setRow] = useState<StrongEntry | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setPhase("loading");
    setRow(null);
    const slowTimer = window.setTimeout(() => {
      if (!cancelled) setPhase((current) => (current === "loading" ? "slow" : current));
    }, SLOW_MS);
    const giveUpTimer = window.setTimeout(() => {
      if (!cancelled) setPhase((current) => (current === "loading" || current === "slow" ? "failed" : current));
    }, GIVE_UP_MS);
    void lookupStrongResult(id).then((result) => {
      if (cancelled) return;
      window.clearTimeout(slowTimer);
      window.clearTimeout(giveUpTimer);
      if (result.status === "found") {
        setRow(result.entry);
        setPhase("ready");
        return;
      }
      setRow(null);
      setPhase(result.status === "failed" ? "failed" : "missing");
    });
    return () => {
      cancelled = true;
      window.clearTimeout(slowTimer);
      window.clearTimeout(giveUpTimer);
    };
  }, [id, attempt]);

  if (phase === "loading" || phase === "slow") {
    return (
      <p className="mt-2 flex items-center gap-2 text-sm text-muted">
        <span className="inline-block size-4 animate-spin rounded-full border-2 border-ink/30 border-t-ink" aria-hidden="true" />
        <span className="sr-only">Opening the lexicon</span>
        {phase === "slow" ? <span>Still looking…</span> : null}
      </p>
    );
  }
  if (phase === "failed") {
    return (
      <div>
        <p className="mt-2 text-sm text-ink">The lexicon didn't load.</p>
        <button
          type="button"
          className="dark-seg-on mt-2 min-h-11 rounded-[var(--radius-md)] bg-[#2f4a42] px-4 font-semibold text-[#f6f1e8]"
          onClick={() => {
            clearStrongLoad(id);
            setAttempt((current) => current + 1);
          }}
        >
          Try again
        </button>
      </div>
    );
  }
  if (phase === "missing") return <p className="mt-2 text-sm text-muted">No lexicon entry for {label}.</p>;
  if (!row) return null;
  return <>{children(row)}</>;
}
