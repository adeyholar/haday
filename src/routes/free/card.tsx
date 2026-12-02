import { createFileRoute, Link } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { PublicFooter } from "@/components/public-footer";
import { ResultCard } from "@/components/result-card";
import { freeChallengeById } from "@/lib/free-challenge";
import { SIGNUP_AFTER_CHALLENGE } from "@/lib/public-reading";
import { shareMeta } from "@/lib/seo";

export const Route = createFileRoute("/free/card")({
  validateSearch: (search: Record<string, unknown>) => ({
    challenge: typeof search.challenge === "string" ? search.challenge : "",
    name: typeof search.name === "string" ? search.name : "",
  }),
  head: () => ({
    meta: [...shareMeta("Result | HaDay", "A finished challenge on HebRabbAi.", "/free/card"), { name: "robots", content: "noindex, nofollow" }],
  }),
  component: ResultCardPage,
});

function ResultCardPage() {
  const { challenge, name } = Route.useSearch();
  const item = freeChallengeById(challenge);
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6">
      <Panel>
        {item ? (
          <>
            <ResultCard challengeTitle={item.title} displayName={name} />
            <p className="mt-4 text-sm text-ink">{SIGNUP_AFTER_CHALLENGE}</p>
            <Link to="/login" className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline">
              Create a free account
            </Link>
          </>
        ) : (
          <p className="text-sm text-muted">That result is not on the public list.</p>
        )}
      </Panel>
      <PublicFooter />
    </main>
  );
}
