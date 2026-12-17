"use client";

import { DoorOpen, Users, Package } from "lucide-react";
import { gateProgress } from "@/lib/games/first-steps";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState } from "react";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame, type MissionVerdict } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { SceneBox } from "@/components/games/mission/scene-box";
import { FloorList, Tray, acceptedOn } from "@/components/games/warehouse/floor-list";
import { Inspector } from "@/components/games/warehouse/inspector";
import { ShiftPlayer } from "@/components/games/warehouse/shift-player";
import { useSentences } from "@/components/games/warehouse/use-sentences";
import { useShiftClock } from "@/components/games/warehouse/use-shift-clock";
import { FloorPicture } from "@/components/games/warehouse/warehouse-picture";
import type { FloorDraft, WarehouseMissionWords } from "@/content/warehouse-schema";
import { useMediaQuery } from "@/hooks/use-media-query";
import { parseDraft, serialiseDraft, warehouseDraftKey } from "@/lib/games/warehouse/draft";
import { hoodOfFloor } from "@/lib/games/warehouse/hood";
import { type MachineKind, type NodeKind, floorOf, nodeOf } from "@/lib/games/warehouse/layout";
import type { ShiftView } from "@/lib/games/warehouse/protocol";
import { RunTimeout, runInWarehouse } from "@/lib/games/warehouse/runner";
import { type FloorMission, codeOf, taskOf } from "@/lib/games/warehouse/shift";
import type { Failure } from "@/lib/games/warehouse/simulate";
import { spotOf, yardFraming, yardOf } from "@/lib/games/warehouse/view";
import { projector } from "@/lib/scene-kit/project";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";

const WarehouseScene = dynamic(
  () => import("@/components/three/warehouse-scene").then((mod) => mod.WarehouseScene),
  { ssr: false },
);

// How high over the paving a machine's label stands, and an empty pad's.
const labelHeights: Readonly<Record<NodeKind, number>> = {
  dock: 2.3,
  gate: 2.1,
  guard: 1.65,
  desk: 1.4,
  cache: 1.85,
  queue: 0.9,
  worker: 1.6,
  balancer: 1.7,
  replica: 1.6,
  rack: 2.35,
};
const EMPTY_LABEL = 0.5;

const noFailures: readonly Failure[] = [];

// The machine the inspector opens with: the first the learner has work on.
function firstPlace(mission: FloorMission): string | undefined {
  if (mission.kind !== "build") return mission.edits[0];

  return mission.blueprint.pads.at(0)?.id;
}

// One floor mission of Warehouse-Server: the yard on the left, with its shift; the tray, the places
// and the chosen machine on the right. "Run shift" plays a shift of the floor as it is; "Check"
// judges it, and plays the shift it judged.
export function FloorPlay({
  mission,
  words,
  isBoss,
  context,
}: {
  mission: FloorMission;
  words: WarehouseMissionWords;
  isBoss: boolean;
  context: MissionPlayContext;
}) {
  const t = useTranslations("Game.warehouse");
  const intro = useTranslations("GameKit");
  const key = warehouseDraftKey(mission.id);
  const saved = useDraftStore((state) => state.drafts[key]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const draft = useMemo(() => parseDraft(mission, saved), [mission, saved]);
  const { blueprint, shift: spec } = mission;
  const floor = useMemo(
    () => floorOf(blueprint, draft.pieces, draft.values),
    [blueprint, draft.pieces, draft.values],
  );
  const sentences = useSentences(words.places ?? {}, floor);
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [picked, setPicked] = useState<MachineKind | undefined>(blueprint.tray.at(0));
  const [selected, setSelected] = useState(firstPlace(mission));
  const [shift, setShift] = useState<ShiftView>();
  const [isRunning, setRunning] = useState(false);
  const [verdict, setVerdict] = useState<MissionVerdict>({ state: "idle" });
  const [checks, setChecks] = useState<readonly boolean[]>();
  const [problems, setProblems] = useState<readonly string[]>([]);
  const [note, setNote] = useState("");
  const [circle, setCircle] = useState(0);
  const [rps, setRps] = useState(
    spec.traffic.kind === "generated" ? spec.traffic.spec.rps : (spec.load?.min ?? 0),
  );
  const [pulled, setPulled] = useState<readonly string[]>([]);
  const labels = useRef<HTMLDivElement>(null);
  const timeline = shift?.error ? undefined : shift?.timeline;
  const player = useShiftClock(timeline, isStill);
  // The mission is mounted afresh for each round: a run that ends after it has gone is not shown.
  const isGone = useRef(false);

  useEffect(() => {
    isGone.current = false;

    return () => {
      isGone.current = true;
    };
  }, []);

  const chaos = mission.rules.find((rule) => rule.kind === "survives");
  const failures = useMemo<readonly Failure[]>(() => {
    const own = chaos
      ? pulled.map((node): Failure => ({ node, fromTick: chaos.fromTick }))
      : noFailures;

    return [...(spec.failures ?? noFailures), ...own];
  }, [chaos, pulled, spec.failures]);

  const change = (next: FloorDraft) => {
    saveDraft(key, serialiseDraft(next));
    setShift(undefined);
    player.reset();
    setChecks(undefined);
    setProblems([]);
    if (verdict.state !== "checking") setVerdict({ state: "idle" });
  };

  const place = (id: string, kind: MachineKind) => {
    change({
      ...draft,
      pieces: [...draft.pieces.filter(({ pad }) => pad !== id), { pad: id, kind }],
    });
    setNote(t("floor.placed", { machine: t(`machines.${kind}`), place: sentences.placeOf(id) }));
  };

  const choose = (id: string) => {
    setSelected(id);
    const pad = blueprint.pads.find((candidate) => candidate.id === id);
    if (!pad || nodeOf(floor, id)) return;
    // An empty pad takes the machine in hand, or else the one it is made for.
    const accepted = acceptedOn(blueprint, pad);
    const kind = picked && accepted.includes(picked) ? picked : accepted.at(0);
    if (kind) place(id, kind);
  };

  const remove = (id: string) => {
    const kind = nodeOf(floor, id)?.kind;
    change({ ...draft, pieces: draft.pieces.filter(({ pad }) => pad !== id) });
    if (kind) {
      setNote(t("floor.removed", { machine: t(`machines.${kind}`), place: sentences.placeOf(id) }));
    }
  };

  const fail = (error: unknown) => {
    if (isGone.current) return;
    setVerdict({
      state: "stopped",
      message: error instanceof RunTimeout ? t("tooLong") : t("checkFailed"),
    });
  };

  const run = async () => {
    setRunning(true);
    try {
      const answer = await runInWarehouse({
        kind: "shift",
        mission,
        draft,
        ...(spec.load ? { rps } : {}),
        failures: failures.slice(spec.failures?.length ?? 0),
      });
      if (isGone.current) return;
      if (answer.kind !== "shift") throw new Error("failed");
      setShift(answer.shift);
      const found = [
        ...answer.shift.layout.map(sentences.layout),
        ...(answer.shift.error
          ? sentences.floorProblem({ kind: "code", ...answer.shift.error })
          : []),
      ];
      setProblems(found);
      setVerdict({ state: "idle" });
      player.start(answer.shift.timeline);
    } catch (error) {
      fail(error);
    } finally {
      if (!isGone.current) setRunning(false);
    }
  };

  const check = async () => {
    setVerdict({ state: "checking" });
    try {
      const answer = await runInWarehouse({ kind: "check", mission, draft });
      if (isGone.current) return;
      if (answer.kind !== "check") throw new Error("failed");
      setShift(answer.shift);
      setPulled([]);
      setChecks(answer.verdict.checks);
      const found = answer.verdict.problems.flatMap(sentences.floorProblem);
      const rate = answer.verdict.rps;
      setProblems(
        found.length > 0 && rate !== null && spec.load
          ? [t("problems.rate", { rps: rate }), ...found]
          : found,
      );
      if (rate !== null && spec.load) setRps(rate);
      player.start(answer.shift.timeline);
      if (answer.verdict.passed) {
        setVerdict({ state: "won" });
        setCircle((value) => value + 1);
        context.onWon(
          mission.kind === "build"
            ? hoodOfFloor(floor).split("\n").slice(3).join("\n")
            : codeOf(mission, draft)[mission.edits[0] ?? ""],
        );
      } else setVerdict({ state: "wrong" });
    } catch (error) {
      fail(error);
    }
  };

  const moment = Math.floor(player.tick);
  const isDown = (id: string) =>
    timeline !== undefined &&
    failures.some(({ node, fromTick }) => node === id && fromTick <= player.tick);
  const places = [...blueprint.fixtures, ...blueprint.pads];
  const project = projector(yardFraming(yardOf(blueprint)), 100, 62.5);
  const spots = places.map((spot) => {
    const [x, z] = spotOf(blueprint, spot);

    const kind = nodeOf(floor, spot.id)?.kind;

    return [x, kind ? labelHeights[kind] : EMPTY_LABEL, z] as const;
  });
  const { summary } = shift ?? {};
  const status =
    verdict.state === "checking" || isRunning
      ? t("shift.running")
      : summary && !shift?.error
        ? t("log.summary", {
            total: summary.total,
            ok: summary.ok,
            clientErrors: summary.clientErrors,
            serverErrors: summary.serverErrors,
          })
        : note;
  const chosen = selected === undefined ? undefined : nodeOf(floor, selected);
  const canEdit =
    chosen !== undefined && mission.kind !== "build" && mission.edits.includes(chosen.id);

  const first = gateProgress(draft);
  const { wrongRoute } = first;
  const setRoute = (path: string) => {
    setSelected("gate");
    change(first.route(path));
  };
  return (
    <MissionFrame
      isBusy={isRunning}
      moves={
        mission.id === "warehouse-first-gate"
          ? {
              title: intro(first.connected ? "ready" : first.gate ? "route" : "gate"),
              explanation: intro(
                !first.gate ? "gateInfo" : wrongRoute ? "routeWrong" : "routeInfo",
              ),
              done: first.connected ? 2 : first.gate ? 1 : 0,
              total: 2,
              recommended: first.gate ? 1 : 0,
              choices: first.connected
                ? []
                : !first.gate
                  ? [
                      {
                        label: intro("gate"),
                        icon: DoorOpen,
                        act: () => {
                          choose("gate");
                        },
                      },
                    ]
                  : [
                      {
                        label: intro("orders"),
                        detail: "GET /orders",
                        icon: Package,
                        selected: wrongRoute,
                        act: () => {
                          setRoute("/orders");
                        },
                      },
                      {
                        label: intro("users"),
                        detail: "GET /users",
                        icon: Users,
                        act: () => {
                          setRoute("/users");
                        },
                      },
                    ],
            }
          : undefined
      }
      game="warehouse"
      words={words}
      isBoss={isBoss}
      context={context}
      met={mission.rules.map((_, index) => checks?.at(index))}
      problems={problems}
      verdict={verdict}
      onCheck={() => void check()}
      hood={<CodeHood code={hoodOfFloor(floor)} />}
      drafts={[key]}
      view={
        <>
          <SceneBox
            status={status}
            picture={
              <FloorPicture
                blueprint={blueprint}
                floor={floor}
                timeline={timeline}
                tick={player.tick}
              />
            }
            scene={(props) => (
              <WarehouseScene
                {...props}
                world={{ stage: "floor", blueprint, floor, timeline, failures, selected }}
                labels={{ layer: labels, points: spots }}
                circle={circle}
                clock={player.clock}
                onPick={choose}
              />
            )}
          >
            <div ref={labels} aria-hidden="true" className="pointer-events-none absolute inset-0">
              {places.map((spot, index) => {
                const node = nodeOf(floor, spot.id);
                const [x, y, z] = spots[index] ?? [0, 0, 0];
                const at = project.at(x, y, z);

                return (
                  <span
                    key={spot.id}
                    style={{ left: `${String(at.x)}%`, top: `${String(at.y / 0.625)}%` }}
                    className={cn(
                      "absolute max-w-28 -translate-x-1/2 -translate-y-full truncate rounded-xs border bg-background px-1.5 py-0.5 text-[0.6875rem] leading-4",
                      node?.kind === "desk" && "font-mono",
                      selected === spot.id && "border-wood bg-popover font-medium ring-1 ring-wood",
                      places.length > 5 && selected !== spot.id && "max-sm:hidden",
                    )}
                  >
                    {node ? (node.kind === "desk" ? node.name : t(`machines.${node.kind}`)) : "+"}
                  </span>
                );
              })}
            </div>
          </SceneBox>
          <ShiftPlayer
            shift={shift}
            player={player}
            isRunning={isRunning}
            onRun={() => void run()}
            load={spec.load}
            rps={rps}
            onRps={setRps}
            plugs={(chaos?.nodes ?? [])
              .filter((node) => nodeOf(floor, node))
              .map((node) => ({
                node,
                fromTick: chaos?.fromTick ?? 0,
                isOut: pulled.includes(node),
              }))}
            onPlug={(node) => {
              setPulled((now) => (now.includes(node) ? now.filter((id) => id !== node) : [node]));
            }}
            sentences={sentences}
          />
        </>
      }
    >
      {blueprint.tray.length > 0 && (
        <>
          <Tray blueprint={blueprint} floor={floor} picked={picked} onPick={setPicked} />
          <p className="text-sm text-muted-foreground">{t("floor.keys")}</p>
        </>
      )}
      <FloorList
        blueprint={blueprint}
        floor={floor}
        places={sentences.placeOf}
        selected={selected}
        loadOf={(id) => (timeline ? (timeline.meters[id]?.load[moment] ?? 0) : undefined)}
        isDown={isDown}
        onSelect={choose}
        onRemove={remove}
      />
      <Inspector
        key={chosen?.id ?? "none"}
        floor={floor}
        node={chosen?.kind === "dock" ? undefined : chosen}
        place={chosen ? sentences.placeOf(chosen.id) : ""}
        draft={draft}
        code={chosen ? (codeOf(mission, draft)[chosen.id] ?? "") : ""}
        canEdit={canEdit}
        task={chosen && mission.isBug !== true ? taskOf(mission, chosen.id) : undefined}
        onDraft={change}
        onRun={() => void check()}
      />
    </MissionFrame>
  );
}
