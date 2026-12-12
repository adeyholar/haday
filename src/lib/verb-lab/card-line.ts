import { dueTotal, firstDueId, readProgressKey, type VerbLabProgress } from "@/lib/verb-lab/progress";
import { parseSquareId, squareTitle, stemFace, type VerbPath } from "@/lib/verb-lab/stems";

function freshAccount(progress: VerbLabProgress): boolean {
  return (
    !progress.welcomed &&
    !progress.continueId &&
    Object.keys(progress.boxes).length === 0 &&
    Object.keys(progress.due).length === 0 &&
    progress.cleared.length === 0
  );
}

function continueStemName(progress: VerbLabProgress, path: VerbPath): string | null {
  if (!progress.continueId) return null;
  const key = readProgressKey(progress.continueId);
  if (!key) return null;
  const square = parseSquareId(key.squareId);
  if (!square) return null;
  return stemFace(path, square.stem).en;
}

/** The Verb Lab card line. English stem names only. */
export function verbLabCardLine(progress: VerbLabProgress, path: VerbPath): string {
  const due = dueTotal(progress);
  const first = readProgressKey(firstDueId(progress) ?? "");
  if (due > 0 && first) return `Next: ${due} forms due · ${squareTitle(path, first.squareId)}`;
  if (freshAccount(progress)) return "Start here: the seven stems";
  const stem = continueStemName(progress, path);
  if (stem) return `Continue: ${stem}`;
  return "Next: Continue where you stopped";
}
