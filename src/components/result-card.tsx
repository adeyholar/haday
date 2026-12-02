import { resultCardCopy } from "@/lib/public-reading";

/** The shareable card. Result line and display name only. */
export function ResultCard({ challengeTitle, displayName }: { challengeTitle: string; displayName: string }) {
  const card = resultCardCopy(challengeTitle, displayName);
  return (
    <article className="rounded-[var(--radius-xl)] bg-card p-5 text-center shadow-[var(--shadow-border)]" data-result-card="">
      <p className="font-display text-2xl font-semibold text-ink">{card.result}</p>
      <p className="mt-3 text-sm text-muted">{card.name}</p>
    </article>
  );
}
