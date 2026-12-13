"use client";

import { Minus, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { type KeyboardEvent, useMemo, useState } from "react";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { PlacementGrid, usePlacement } from "@/components/games/workshop/placement-grid";
import { StageView } from "@/components/games/workshop/stage-view";
import { useWorkshopCheck } from "@/components/games/workshop/use-workshop-check";
import { useWorkshopWords } from "@/components/games/workshop/use-workshop-words";
import { Button } from "@/components/ui/button";
import type { Box, CollidersMission, WorkshopMissionWords } from "@/content/workshop-schema";
import { checkColliders, collidersLevel } from "@/lib/games/workshop/check";
import { parseColliders, workshopDraftKey } from "@/lib/games/workshop/draft";
import { hoodOfColliders } from "@/lib/games/workshop/hood";
import { collidersShow } from "@/lib/games/workshop/view";
import { useDraftStore } from "@/store/draft-store";

type Edge = keyof Box;

const STEP = 0.25;
// Which way is out for an edge.
const outward: Readonly<Record<Edge, 1 | -1>> = { left: -1, right: 1, bottom: -1, top: 1 };
const edges = ["top", "bottom", "left", "right"] as const satisfies readonly Edge[];
// An arrow moves the edge it points at; with Shift, the opposite one, the same way.
const arrows: Readonly<Partial<Record<string, readonly [Edge, Edge, 1 | -1]>>> = {
  ArrowLeft: ["left", "right", -1],
  ArrowRight: ["right", "left", 1],
  ArrowUp: ["top", "bottom", 1],
  ArrowDown: ["bottom", "top", -1],
};

function Colliders({
  mission,
  boxes,
  selected,
  onSelect,
  onBox,
}: {
  mission: CollidersMission;
  boxes: readonly Box[];
  selected: number;
  onSelect: (index: number) => void;
  onBox: (index: number, box: Box) => void;
}) {
  const t = useTranslations("Game.workshop.colliders");
  const { number } = useWorkshopWords();
  const [note, setNote] = useState("");
  const box = boxes.at(selected);
  const mesh = mission.level.solids.at(selected)?.mesh;
  const say = ({ left, right, bottom, top }: Box) =>
    t("box", {
      left: number(left),
      right: number(right),
      bottom: number(bottom),
      top: number(top),
    });

  const move = (edge: Edge, by: 1 | -1) => {
    if (!box) return;
    const next = { ...box, [edge]: box[edge] + by * STEP };
    // A box keeps at least one step of width and height.
    if (next.right - next.left < STEP || next.top - next.bottom < STEP) return;
    onBox(selected, next);
    setNote(
      t("moved", { edge: t(`edges.${edge}`), number: selected + 1, value: number(next[edge]) }),
    );
  };
  const onKey = (event: KeyboardEvent) => {
    const arrow = arrows[event.key];
    if (!arrow) return;
    event.preventDefault();
    const [edge, opposite, by] = arrow;
    move(event.shiftKey ? opposite : edge, by);
  };

  return (
    <section aria-label={t("title")} className="flex flex-col gap-3">
      <h3 className="text-base font-medium">{t("title")}</h3>
      <div role="group" aria-label={t("title")} className="flex flex-wrap gap-2">
        {boxes.map((_, index) => (
          <Button
            key={index}
            type="button"
            variant={index === selected ? "secondary" : "outline"}
            size="touch"
            aria-pressed={index === selected}
            data-solid={index}
            onKeyDown={onKey}
            onClick={() => {
              onSelect(index);
            }}
          >
            {t("solid", { number: index + 1 })}
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{t("keys")}</p>
      {box && mesh && (
        <div className="flex flex-col gap-1 text-sm">
          <p>{t("mesh", { box: say(mesh) })}</p>
          <p className="font-medium">{t("collider", { box: say(box) })}</p>
        </div>
      )}
      <ul className="grid gap-2 sm:grid-cols-2">
        {edges.map((edge) => {
          const name = t(`edges.${edge}`);

          return (
            <li
              key={edge}
              className="flex items-center gap-2 rounded-tile border bg-background p-2"
            >
              <Button
                type="button"
                variant="outline"
                size="icon-touch"
                aria-label={t("in", { edge: name })}
                onClick={() => {
                  move(edge, outward[edge] === 1 ? -1 : 1);
                }}
              >
                <Minus aria-hidden="true" />
              </Button>
              <span className="flex-1 text-center text-sm">
                {name}
                <span className="block text-muted-foreground tabular-nums">
                  {box ? number(box[edge]) : ""}
                </span>
              </span>
              <Button
                type="button"
                variant="outline"
                size="icon-touch"
                aria-label={t("out", { edge: name })}
                onClick={() => {
                  move(edge, outward[edge]);
                }}
              >
                <Plus aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ul>
      <p role="status" className="sr-only">
        {note}
      </p>
    </section>
  );
}

// workshop-colliders: ground that the robot falls through and walls it hits in the air. The learner
// fits each solid's collider to its mesh, with Debug on from the start, and lays the platforms that
// are missing; the ghost runs the level anew at every change.
export function CollidersPlay({
  mission,
  words,
  label,
  context,
}: {
  mission: CollidersMission;
  words: WorkshopMissionWords;
  label: string;
  context: MissionPlayContext;
}) {
  const key = workshopDraftKey(mission.id);
  const saved = useDraftStore((state) => state.drafts[key]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const draft = useMemo(() => parseColliders(mission, saved), [mission, saved]);
  const [selected, setSelected] = useState(0);
  const level = useMemo(() => collidersLevel(mission, draft), [mission, draft]);
  const { verdict, checked, circle, run, forget, judge } = useWorkshopCheck(
    mission,
    context,
    level,
  );
  const live = useMemo(() => checkColliders(mission, draft), [mission, draft]);
  const { met, notes, problems } = judge(checked ?? live);
  const show = useMemo(() => collidersShow(mission, draft), [mission, draft]);
  const playable = useMemo(() => ({ level, rules: mission.rules }), [level, mission]);
  const save = (next: CollidersMission["starter"]) => {
    saveDraft(key, JSON.stringify(next));
    forget();
  };
  const placement = usePlacement({
    columns: mission.level.width,
    rows: mission.level.height,
    tools: ["platform"],
    limit: mission.missing,
    placed: { pieces: draft.pieces },
    onPlaced: ({ pieces }) => {
      save({ ...draft, pieces });
    },
  });
  const hood = hoodOfColliders(draft);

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
      problems={checked ? problems : []}
      verdict={verdict}
      onCheck={() => void run({ kind: "colliders", mission, draft }, hood)}
      drafts={[key]}
      view={
        <StageView
          show={show}
          status={problems.join(" ")}
          circle={circle}
          playable={playable}
          startsDebug
          selected={selected}
          editor={placement.editor}
        />
      }
    >
      <Colliders
        mission={mission}
        boxes={draft.colliders}
        selected={selected}
        onSelect={setSelected}
        onBox={(index, box) => {
          save({ ...draft, colliders: draft.colliders.with(index, box) });
        }}
      />
      <PlacementGrid placement={placement} level={mission.level} />
      <CodeHood code={hood} />
    </MissionFrame>
  );
}
