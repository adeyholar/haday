import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { choosePath } from "@/lib/learner-path";
import {
  HEARD_CHOICES,
  STUDY_PURPOSE_CHOICES,
  STUDY_PURPOSE_PROMPT,
  pathForStudyPurpose,
  type StudyPurpose,
} from "@/lib/onboarding";
import { GRAMMAR_PATH, HEARD_PROMPT, SCRIPTURE_PATH } from "@/lib/path-names";
import { markTermHall, rememberDoor, type HeardSource, type StudyPath } from "@/lib/path";

type Step = "heard" | "purpose" | "academic" | "personal";

export function OnboardingWizardModal({ onPlaced }: { onPlaced: (path: StudyPath) => void }) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>("heard");
  const [heard, setHeard] = useState<HeardSource | "">("");
  const [purpose, setPurpose] = useState<StudyPurpose | "">("");
  const [pathChoice, setPathChoice] = useState<StudyPath | "">("");
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const root = dialogRef.current;
    if (!root) return;
    const previously = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const focusable = () =>
      [...root.querySelectorAll<HTMLElement>("button:not(:disabled), [href], input, select, textarea")].filter(
        (node) => node.tabIndex !== -1,
      );
    focusable()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        return;
      }
      if (event.key !== "Tab") return;
      const nodes = focusable();
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previously?.focus();
    };
  }, [step]);

  async function save(path: StudyPath) {
    if (saving.current || busy || !heard || !purpose) return;
    saving.current = true;
    setBusy(true);
    setError("");
    try {
      const result = await choosePath({
        data: { path, heard_source: heard, study_purpose: purpose },
      });
      if (!result.ok) {
        setError(result.error);
        saving.current = false;
        setBusy(false);
        return;
      }
      rememberDoor(result.path);
      if (result.path === "bbh") markTermHall();
      onPlaced(result.path);
      window.location.assign(result.path === "iibs" ? "/iibs" : "/bbh");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that choice.");
      saving.current = false;
      setBusy(false);
    }
  }

  const heading =
    step === "heard" ? HEARD_PROMPT : step === "purpose" ? STUDY_PURPOSE_PROMPT : "Confirm your study path";

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/45 p-3 sm:place-items-center sm:p-6">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[min(40rem,calc(100dvh-1.5rem))] w-full max-w-lg overflow-y-auto rounded-[var(--radius-xl)] bg-card p-5 shadow-[var(--shadow-border)] sm:p-6"
      >
        <p className="text-xs font-semibold tracking-[0.08em] text-primary">HaDay · first sign-in</p>
        <h2 id={titleId} className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink">
          {heading}
        </h2>
        <p className="mt-2 text-sm text-muted">
          {step === "heard"
            ? "This is only how you found HaDay. It does not choose your course."
            : step === "purpose"
              ? "This chooses how you start. You can read both path descriptions before you confirm."
              : "This choice stays with this account."}
        </p>

        {step === "heard" ? (
          <fieldset className="mt-4 grid gap-2">
            <legend className="sr-only">{HEARD_PROMPT}</legend>
            {HEARD_CHOICES.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={cn(
                  "min-h-12 rounded-[var(--radius-md)] px-3 py-2 text-left text-sm font-semibold shadow-[var(--shadow-border)]",
                  heard === choice.id ? "bg-ink text-parchment" : "bg-card text-ink",
                )}
                onClick={() => {
                  setHeard(choice.id);
                  setError("");
                }}
              >
                {choice.label}
              </button>
            ))}
          </fieldset>
        ) : null}

        {step === "purpose" ? (
          <fieldset className="mt-4 grid gap-2">
            <legend className="sr-only">{STUDY_PURPOSE_PROMPT}</legend>
            {STUDY_PURPOSE_CHOICES.map((choice) => (
              <button
                key={choice.id}
                type="button"
                className={cn(
                  "min-h-16 rounded-[var(--radius-md)] px-3 py-2 text-left shadow-[var(--shadow-border)]",
                  purpose === choice.id ? "bg-ink text-parchment" : "bg-card text-ink",
                )}
                onClick={() => {
                  setPurpose(choice.id);
                  setPathChoice(choice.id === "academic" ? "bbh" : "");
                  setError("");
                }}
              >
                <span className="block text-sm font-semibold">{choice.label}</span>
                <span className={cn("mt-0.5 block text-xs", purpose === choice.id ? "text-parchment/80" : "text-muted")}>
                  {choice.note}
                </span>
              </button>
            ))}
          </fieldset>
        ) : null}

        {step === "academic" ? (
          <div className="mt-4 rounded-[var(--radius-md)] bg-surface p-4">
            <p className="text-sm font-semibold text-ink">{GRAMMAR_PATH.title}</p>
            <p className="he-word mt-1 text-2xl text-ink" dir="rtl" lang="he">
              {GRAMMAR_PATH.hebrew}
            </p>
            <p className="mt-2 text-sm text-muted">{GRAMMAR_PATH.line}</p>
            <p className="mt-3 text-sm text-ink">Academic study opens the Grammar Path.</p>
          </div>
        ) : null}

        {step === "personal" ? (
          <fieldset className="mt-4 grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Choose a study path</legend>
            {(
              [
                ["bbh", GRAMMAR_PATH],
                ["iibs", SCRIPTURE_PATH],
              ] as const
            ).map(([id, path]) => (
              <button
                key={id}
                type="button"
                className={cn(
                  "min-h-36 rounded-[var(--radius-md)] px-3 py-3 text-left shadow-[var(--shadow-border)]",
                  pathChoice === id ? "bg-ink text-parchment" : "bg-card text-ink",
                )}
                onClick={() => {
                  setPathChoice(id);
                  setError("");
                }}
              >
                <span className="block text-sm font-semibold">{path.title}</span>
                <span className="he-word mt-1 block text-xl font-normal" dir="rtl" lang="he">
                  {path.hebrew}
                </span>
                <span className={cn("mt-2 block text-xs leading-snug", pathChoice === id ? "text-parchment/80" : "text-muted")}>
                  {path.line}
                </span>
              </button>
            ))}
          </fieldset>
        ) : null}

        {error ? (
          <p className="mt-3 text-sm text-danger" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {step !== "heard" ? (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => {
                setError("");
                if (step === "purpose") setStep("heard");
                else setStep("purpose");
              }}
            >
              Back
            </Button>
          ) : null}
          {step === "heard" ? (
            <Button type="button" disabled={!heard} onClick={() => setStep("purpose")}>
              Continue
            </Button>
          ) : null}
          {step === "purpose" ? (
            <Button
              type="button"
              disabled={!purpose}
              onClick={() => setStep(purpose === "academic" ? "academic" : "personal")}
            >
              Continue
            </Button>
          ) : null}
          {step === "academic" ? (
            <Button type="button" disabled={busy} onClick={() => void save("bbh")}>
              {busy ? "Saving…" : "Confirm Grammar Path"}
            </Button>
          ) : null}
          {step === "personal" ? (
            <Button
              type="button"
              disabled={busy || pathForStudyPurpose("personal_or_non_academic", pathChoice) == null}
              onClick={() => {
                const path = pathForStudyPurpose("personal_or_non_academic", pathChoice);
                if (path) void save(path);
              }}
            >
              {busy ? "Saving…" : "Confirm this path"}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
