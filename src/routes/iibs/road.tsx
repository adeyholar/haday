import { useMemo } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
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
    <RoadDeck
      heading={`Listen on the road · Level ${room.level}`}
      kicker="Listen on the road"
      setLabelAsText
      sets={sets}
      setId={room.level}
      onSet={() => {}}
      blurb={(current) => (
        <>
          <span className="block text-base text-ink">
            {`${current.title} · ${current.items.length} listening words.`}
            <br />
            {`${levelWords} in the level; repeats removed for listening.`}
          </span>
          <span className="mt-2 block">{`Hebrew, then the plural when there is one, then the meaning. The list loops until you stop. Only ${current.title} words play.`}</span>
        </>
      )}
    />
  );
}
