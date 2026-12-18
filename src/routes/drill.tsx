import { useMemo } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { WeekSelect } from "@/components/week-select";
import { itemsForWeek, studySetMeta, type VocabItem } from "@/lib/vocab";
import { useStudy } from "@/lib/store";
import { FocusToggle } from "@/components/focus-toggle";
import { Panel } from "@/components/panel";
import { StudyMenu } from "@/components/study-menu";
import { DrillSitting } from "@/components/drill-sitting";
import { drillKey, finalDrillKey, passagePlaceForPool, pronounDrillKey, suffixDrillKey, yiqtolDrillKey } from "@/lib/etch";
import { finalExamDrillItems } from "@/lib/final-vocab";
import { independentPronounItems } from "@/lib/independent-pronouns";
import { pronominalSuffixItems } from "@/lib/pronominal-suffixes";
import { qalImperfectSuffixItems } from "@/lib/qal-imperfect-suffixes";
import { findStudyItem } from "@/lib/tanakh-pool";
import { iibsPathItems } from "@/lib/iibs-weeks";
import { loadPassagePack, passageDrillKey } from "@/lib/reading-loop/passage";
import { cn } from "@/lib/cn";
import { showGenesisDrillLinks, useTermHall } from "@/lib/drill-empty";
import { useOpenTerm } from "@/lib/use-open-term";

type DrillSearch = { set?: "final" | "passage" | "pronouns" | "suffixes" | "yiqtol"; from?: string };

export const Route = createFileRoute("/drill")({
  validateSearch: (search: Record<string, unknown>): DrillSearch => ({
    set: search.set === "final" || search.set === "passage" || search.set === "pronouns" || search.set === "suffixes" || search.set === "yiqtol" ? search.set : undefined,
    from: typeof search.from === "string" && search.from ? search.from : undefined,
  }),
  component: DrillPage,
});

function DrillPage() {
  const term = useOpenTerm();
  const hall = useTermHall();
  const { set, from } = Route.useSearch();
  const navigate = Route.useNavigate();
  const passage = set === "passage";
  const final = set === "final";
  const pronouns = set === "pronouns";
  const suffixes = set === "suffixes";
  const yiqtol = set === "yiqtol";
  const pack = useMemo(() => (passage ? loadPassagePack() : null), [passage]);
  const week = useStudy((s) => s.week);
  const focus = useStudy((s) => s.focus);
  const saveDrillAt = useStudy((s) => s.saveDrillAt);
  const pool = useMemo(() => {
    if (yiqtol) return qalImperfectSuffixItems();
    if (suffixes) return pronominalSuffixItems();
    if (pronouns) return independentPronounItems();
    if (passage) {
      const ids = pack?.ids ?? [];
      const items: VocabItem[] = [];
      for (const id of ids) {
        const item = findStudyItem(id) ?? iibsPathItems().find((row) => row.id === id);
        if (item) items.push(item);
      }
      return items;
    }
    return final ? finalExamDrillItems() : itemsForWeek(week);
  }, [yiqtol, suffixes, pronouns, passage, pack, final, week]);
  const label = yiqtol
    ? "Qal imperfect suffixes"
    : suffixes
      ? "Pronominal suffixes"
      : pronouns
        ? "Independent pronouns"
        : passage
          ? (pack?.label ?? "This passage")
          : final
            ? "Final exam"
            : studySetMeta(week).label;
  const placeKey = yiqtol
    ? yiqtolDrillKey(focus)
    : suffixes
      ? suffixDrillKey(focus)
      : pronouns
        ? pronounDrillKey(focus)
        : passage && pack
          ? passageDrillKey(pack.scope, pack.ref)
          : final
            ? finalDrillKey(focus)
            : drillKey(week, focus);
  const back = pack?.back || from;

  if (passage && !pack) {
    return (
      <>
      <Link to="/hub/practice" className="mb-3 inline-flex min-h-11 items-center font-semibold text-primary">
        ‹ Practice
      </Link>
      <Panel>
        <p className="text-sm text-ink">
          Nothing to drill yet. Tap a word you don't know in the Reading Lab and it will wait for you here.
        </p>
        {showGenesisDrillLinks(term, hall) ? (
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              to="/listen/read/$book/$ch"
              params={{ book: "Gen", ch: "1" }}
              className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] bg-primary px-4 text-sm font-semibold text-primary-foreground"
            >
              Open Genesis 1
            </Link>
            <Link
              to="/listen/read"
              className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-md)] border border-ink/40 px-4 text-sm font-semibold text-ink"
            >
              Choose a chapter
            </Link>
          </div>
        ) : null}
        <Link to="/drill" search={{ from }} className="mt-3 inline-flex min-h-11 items-center font-semibold text-primary">
          Open the study set
        </Link>
      </Panel>
      </>
    );
  }

  return (
    <DrillSitting
      pool={pool}
      label={label}
      readPlace={() => {
        const place = useStudy.getState().game.drillRuns?.[placeKey];
        if (!passage || pack?.scope !== "iibs") return place;
        return passagePlaceForPool(place, pool.map((item) => item.id));
      }}
      writePlace={(place) => saveDrillAt(placeKey, place)}
      showChapter={!passage && !pronouns && !suffixes && !yiqtol}
      chrome={
        <>
          <StudyMenu />
          {passage ? (
            <p className="mt-3 text-sm text-ink">
              <span className="font-semibold">{label}</span>
              <span className="text-muted"> · unknowns from this passage · its own saved place</span>
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigate({ search: (prev) => ({ ...prev, set: undefined }) })}
                className={cn(
                  "min-h-11 rounded-[var(--radius-md)] px-2 text-sm font-semibold",
                  final || pronouns || suffixes || yiqtol ? "bg-card text-muted shadow-[var(--shadow-border)]" : "bg-ink text-parchment",
                )}
              >
                Study set
              </button>
              <button
                type="button"
                onClick={() => navigate({ search: (prev) => ({ ...prev, set: "pronouns" }) })}
                className={cn(
                  "min-h-11 rounded-[var(--radius-md)] px-2 text-sm font-semibold",
                  pronouns ? "bg-ink text-parchment" : "bg-card text-muted shadow-[var(--shadow-border)]",
                )}
              >
                Pronouns
              </button>
              <button
                type="button"
                onClick={() => navigate({ search: (prev) => ({ ...prev, set: "suffixes" }) })}
                className={cn(
                  "min-h-11 rounded-[var(--radius-md)] px-2 text-sm font-semibold",
                  suffixes ? "bg-ink text-parchment" : "bg-card text-muted shadow-[var(--shadow-border)]",
                )}
              >
                Suffixes
              </button>
              <button
                type="button"
                onClick={() => navigate({ search: (prev) => ({ ...prev, set: "yiqtol" }) })}
                className={cn(
                  "min-h-11 rounded-[var(--radius-md)] px-2 text-sm font-semibold",
                  yiqtol ? "bg-ink text-parchment" : "bg-card text-muted shadow-[var(--shadow-border)]",
                )}
              >
                Imperfect
              </button>
              {term === 1 && !hall ? (
                <button
                  type="button"
                  onClick={() => navigate({ search: (prev) => ({ ...prev, set: "final" }) })}
                  className={cn(
                    "min-h-11 rounded-[var(--radius-md)] px-2 text-sm font-semibold",
                    final ? "bg-ink text-parchment" : "bg-card text-muted shadow-[var(--shadow-border)]",
                  )}
                >
                  Final exam
                </button>
              ) : null}
            </div>
          )}
          {passage && back ? (
            <a href={back} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary">
              Back to the reading
            </a>
          ) : null}
          {yiqtol ? (
            <p className="mt-2 text-sm text-ink">
              <span className="font-semibold">Qal imperfect suffixes</span>
              <span className="text-muted"> · preformative stays · holem becomes sheva before a suffix · 3fp and 2fp take none · its own saved place</span>
            </p>
          ) : suffixes ? (
            <p className="mt-2 text-sm text-ink">
              <span className="font-semibold">Pronominal suffixes</span>
              <span className="text-muted"> · Qal perfect 3ms · he killed him, her, you, me, them, us · its own saved place</span>
            </p>
          ) : pronouns ? (
            <p className="mt-2 text-sm text-ink">
              <span className="font-semibold">Independent pronouns</span>
              <span className="text-muted"> · eleven persons · the same drill on every module · its own saved place</span>
            </p>
          ) : final ? (
            <p className="mt-2 text-sm text-ink">
              <span className="font-semibold">Final exam</span>
              <span className="text-muted"> · the professor’s eighty words · closing the app keeps this sitting</span>
            </p>
          ) : passage ? null : (
            <div className="mt-4">
              <WeekSelect />
            </div>
          )}
          <FocusToggle pool={final || passage || pronouns || suffixes || yiqtol ? pool : undefined} />
        </>
      }
    />
  );
}