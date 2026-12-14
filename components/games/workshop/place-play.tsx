"use client";

import { useMemo } from "react";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { PlacementGrid, type Tool, usePlacement } from "@/components/games/workshop/placement-grid";
import { StageView } from "@/components/games/workshop/stage-view";
import { useWorkshopCheck } from "@/components/games/workshop/use-workshop-check";
import type { PlaceMission, WorkshopMissionWords } from "@/content/workshop-schema";
import { parsePieces, workshopDraftKey } from "@/lib/games/workshop/draft";
import { withPieces } from "@/lib/games/workshop/engine";
import { hoodOfPieces } from "@/lib/games/workshop/hood";
import { placeShow } from "@/lib/games/workshop/view";
import { useDraftStore } from "@/store/draft-store";

// workshop-rewards: the learner lays a trail of coins through a level, on the grid or right in the
// scene, and may run it; the check sends in a robot that goes from coin to coin.
export function PlacePlay({
  mission,
  words,
  label,
  context,
}: {
  mission: PlaceMission;
  words: WorkshopMissionWords;
  label: string;
  context: MissionPlayContext;
}) {
  const key = workshopDraftKey(mission.id);
  const saved = useDraftStore((state) => state.drafts[key]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const pieces = useMemo(() => parsePieces(mission, saved), [mission, saved]);
  const { verdict, checked, circle, run, forget, judge } = useWorkshopCheck(mission, context);
  const { met, notes, problems } = judge(checked);
  const show = useMemo(() => placeShow(mission, pieces, checked?.runs), [mission, pieces, checked]);
  const playable = useMemo(
    () => ({ level: withPieces(mission.level, pieces), rules: mission.rules }),
    [mission, pieces],
  );
  const [first = "coin", ...rest] = mission.palette;
  const placement = usePlacement({
    columns: mission.level.width,
    rows: mission.level.height,
    tools: [first, ...rest] satisfies [Tool, ...Tool[]],
    limit: mission.limit,
    placed: { pieces },
    onPlaced: (placed) => {
      saveDraft(key, JSON.stringify(placed.pieces));
      forget();
    },
  });
  const hood = hoodOfPieces(pieces);

  return (
    <MissionFrame
      game="workshop"
      words={words}
      label={label}
      isBug={mission.isBug === true}
      isBoss={false}
      context={context}
      met={met}
      notes={notes}
      problems={problems}
      verdict={verdict}
      onCheck={() => void run({ kind: "place", mission, draft: pieces }, hood)}
      drafts={[key]}
      view={
        <StageView
          show={show}
          status={placement.note}
          circle={circle}
          playable={playable}
          pieces={pieces}
          editor={placement.editor}
        />
      }
    >
      <PlacementGrid placement={placement} level={mission.level} />
      <CodeHood code={hood} />
    </MissionFrame>
  );
}
