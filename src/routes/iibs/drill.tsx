import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ScriptureTabs } from "@/components/iibs-door";
import { Panel } from "@/components/panel";
import { showGenesisDrillLinks, useTermHall } from "@/lib/drill-empty";
import { useOpenTerm } from "@/lib/use-open-term";
import { PassageQuiz } from "@/components/passage-quiz";
import { findStudyItem } from "@/lib/tanakh-pool";
import { iibsPathItems } from "@/lib/iibs-weeks";
import { loadPassagePack } from "@/lib/reading-loop/passage";
import { openPassageSitting, passageSittingKey } from "@/lib/reading-loop/passage-quiz";
import { useStudy } from "@/lib/store";
import type { VocabItem } from "@/lib/vocab";

type DrillSearch = { from?: string };

export const Route = createFileRoute("/iibs/drill")({
  validateSearch: (search: Record<string, unknown>): DrillSearch => ({
    from: typeof search.from === "string" && search.from.startsWith("/iibs/") ? search.from : undefined,
  }),
  component: ScripturePassageDrill,
});

function itemsFor(ids: readonly string[]): VocabItem[] {
  const path = iibsPathItems();
  const items: VocabItem[] = [];
  for (const id of ids) {
    const item = findStudyItem(id) ?? path.find((row) => row.id === id);
    if (item) items.push(item);
  }
  return items;
}

function ScripturePassageDrill() {
  const term = useOpenTerm();
  const hall = useTermHall();
  const { from } = Route.useSearch();
  const sittings = useStudy((s) => s.game.passageSittings);
  const iibsSittings = useMemo(
    () => Object.fromEntries(Object.entries(sittings ?? {}).filter(([key]) => key.startsWith("iibs:"))),
    [sittings],
  );
  const pack = useMemo(() => loadPassagePack(), []);
  const ready = pack?.scope === "iibs" ? pack : null;
  const saved = ready
    ? openPassageSitting(iibsSittings, passageSittingKey("iibs", ready.ref))
    : openPassageSitting(iibsSittings);
  const pool = useMemo(() => itemsFor(ready?.ids ?? saved?.ids ?? []), [ready, saved]);
  const label = ready?.label || saved?.label || "This passage";
  const back = ready?.back || saved?.back || from;
  const refName = ready?.ref || saved?.ref || "";
  const placeKey = refName ? passageSittingKey("iibs", refName) : "";
  const sitting = placeKey ? openPassageSitting(sittings, placeKey) : null;

  return (
    <>
      <ScriptureTabs active="lab" />
      {!placeKey || !pool.length ? (
        <>
        {back ? (
          <a href={back} className="mb-3 inline-flex min-h-11 items-center font-semibold text-primary">
            ‹ Reading Lab
          </a>
        ) : (
          <Link to="/iibs/wlc" className="mb-3 inline-flex min-h-11 items-center font-semibold text-primary">
            ‹ Reading Lab
          </Link>
        )}
        <Panel>
          <p className="text-sm text-ink">
            Nothing to drill yet. Tap a word you don't know in the Reading Lab and it will wait for you here.
          </p>
          {showGenesisDrillLinks(term, hall) ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/iibs/wlc/$book/$ch"
                params={{ book: "Gen", ch: "1" }}
                className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] bg-primary px-4 text-sm font-semibold text-primary-foreground"
              >
                Open Genesis 1
              </Link>
              <Link
                to="/iibs/wlc"
                className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] border border-ink/40 px-4 text-sm font-semibold text-ink"
              >
                Choose a chapter
              </Link>
            </div>
          ) : null}
        </Panel>
        </>
      ) : (
        <PassageQuiz
          key={placeKey}
          placeKey={placeKey}
          scope="iibs"
          refName={refName}
          pool={pool}
          label={label}
          back={back}
          saved={sitting}
        />
      )}
    </>
  );
}
