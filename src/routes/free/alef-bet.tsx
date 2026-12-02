import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { PublicFooter } from "@/components/public-footer";
import { ResultCard } from "@/components/result-card";
import { ALEF_BET_TITLE, alefBetDays } from "@/lib/free-challenge";
import { SIGNUP_AFTER_CHALLENGE } from "@/lib/public-reading";
import { canonicalUrl, shareMeta } from "@/lib/seo";

const days = alefBetDays();

export const Route = createFileRoute("/free/alef-bet")({
  head: () => ({
    meta: shareMeta(ALEF_BET_TITLE, "Learn the Hebrew letters a few at a time. No sign-up needed to start.", "/free/alef-bet"),
    links: [{ rel: "canonical", href: canonicalUrl("/free/alef-bet") }],
  }),
  component: AlefBetChallenge,
});

function AlefBetChallenge() {
  const [day, setDay] = useState(0);
  const [name, setName] = useState("");
  const [done, setDone] = useState(false);
  const current = days[day];

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
      <Panel>
        <p className="text-xs font-semibold tracking-[0.08em] text-primary">Free challenge</p>
        <h1 className="mt-2 font-display text-4xl font-bold text-ink">{ALEF_BET_TITLE}</h1>
        <p className="mt-3 text-sm text-muted">Learn the Hebrew letters a few at a time. No sign-up needed to start.</p>
        {done ? (
          <div className="mt-5 grid gap-4">
            <ResultCard challengeTitle={ALEF_BET_TITLE} displayName={name} />
            <p className="text-sm text-ink">{SIGNUP_AFTER_CHALLENGE}</p>
            <Link to="/login" className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">
              Create a free account
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-4 text-sm font-semibold text-ink">Day {current.day} of 7</p>
            <ul className="mt-3 grid gap-3">
              {current.letters.map((letter) => (
                <li key={letter.id} className="rounded-[var(--radius-md)] bg-parchment px-3 py-3">
                  <p className="he-word text-4xl" dir="rtl" lang="he">
                    {letter.letter}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-ink">{letter.name}</p>
                  <p className="text-sm text-muted">{letter.sound}</p>
                </li>
              ))}
            </ul>
            {day < days.length - 1 ? (
              <button type="button" className="mt-4 inline-flex min-h-11 items-center rounded-[var(--radius-md)] bg-ink px-4 text-sm font-semibold text-parchment" onClick={() => setDay((n) => n + 1)}>
                Next day
              </button>
            ) : (
              <form
                className="mt-4 grid gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  setDone(true);
                }}
              >
                <label className="grid gap-1 text-sm">
                  <span className="font-medium text-muted">Name on the card</span>
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    className="h-11 rounded-[var(--radius-md)] border border-border bg-parchment px-3 text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <button type="submit" className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] bg-ink px-4 text-sm font-semibold text-parchment">
                  Finish
                </button>
              </form>
            )}
          </>
        )}
      </Panel>
      <PublicFooter />
    </main>
  );
}
