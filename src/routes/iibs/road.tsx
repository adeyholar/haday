import { useMemo } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Panel } from "@/components/panel";
import { RoadDeck, type RoadSet } from "@/components/road-deck";
import { useIibsRoom } from "@/components/iibs-door";
import { iibsRoadList } from "@/lib/iibs-road";
import { vocabLessons } from "@/lib/iibs-vocab";

function levelWordCount(level: string): number {
  const lessons = vocabLessons(level);
  return lessons ? lessons.reduce((sum, row) => sum + row.length, 0) : 0;
}

export const Route = createFileRoute("/iibs/road")({
  component: IibsRoadPage,
});

function IibsRoadPage() {
  const room = useIibsRoom();
  const sets = useMemo<RoadSet[]>(() => {
    if (!room.level) return [];
    const items = iibsRoadList(room.level);
    return [{ id: room.level, label: room.level, title: `Level ${room.level}`, hint: `${items.length} words`, items }];
  }, [room.level]);

  if (!room.ready) {
    return (
      <Panel>
        <p className="text-sm text-muted">Opening this level…</p>
      </Panel>
    );
  }
  if (!room.level) return <Navigate to="/iibs" />;

  const set = sets[0];
  if (!set || !room.level) return <Navigate to="/iibs" />;
  const levelWords = levelWordCount(room.level);

  return (
    <>
      <Panel className="mb-3 text-sm">
        <Link to="/iibs" className="inline-flex min-h-11 items-center font-semibold text-primary">
          This level
        </Link>
      </Panel>
      <RoadDeck
        heading="Listen on the road"
        kicker="Listen on the road"
        setLabelAsText
        sets={sets}
        setId={room.level}
        onSet={() => {}}
        blurb={(current) => (
          <>
            {`${current.title} · ${current.items.length} listening words. `}
            <span className="text-xs text-ink">{`${levelWords} in the level; repeats removed for listening. `}</span>
            Hebrew, then the plural when there is one, then the meaning. This level repeats. Other levels stay outside.
          </>
        )}
      />
    </>
  );
}
