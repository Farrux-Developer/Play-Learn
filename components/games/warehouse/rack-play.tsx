"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame, type MissionVerdict } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { SceneBox } from "@/components/games/mission/scene-box";
import { useSentences } from "@/components/games/warehouse/use-sentences";
import { RacksPicture } from "@/components/games/warehouse/warehouse-picture";
import { DataTable } from "@/components/lesson/check-results";
import { CodeEditor } from "@/components/lesson/code-editor";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import { Skeleton } from "@/components/ui/skeleton";
import type { SqlMission, WarehouseMissionWords } from "@/content/warehouse-schema";
import type { ShiftClock } from "@/lib/games/warehouse/clock";
import { warehouseDraftKey } from "@/lib/games/warehouse/draft";
import { hoodOfQuery } from "@/lib/games/warehouse/hood";
import { RunTimeout, runInWarehouse } from "@/lib/games/warehouse/runner";
import type { PlanStep, RackResult } from "@/lib/games/warehouse/sql-floor";
import { CABINET, racksOf, tablesOf, walkOf } from "@/lib/games/warehouse/view";
import type { ResultTable } from "@/lib/sandbox/outcome";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";

const WarehouseScene = dynamic(
  () => import("@/components/three/warehouse-scene").then((mod) => mod.WarehouseScene),
  { ssr: false },
);

// The numbers of the orders that a result names in its column `id`.
function pickedBy(table: ResultTable | undefined): number[] {
  const column = table?.columns.indexOf("id") ?? -1;
  if (!table || column < 0) return [];

  return table.rows.map((row) => Number(row[column])).filter((id) => Number.isInteger(id));
}

// A table of the mission, read from the database when the learner opens it.
function Shelf({ name, mission, place }: { name: string; mission: SqlMission; place: string }) {
  const t = useTranslations("Game.warehouse.rack");
  const tSandbox = useTranslations("Sandbox");
  const [table, setTable] = useState<ResultTable>();
  const isAsked = useRef(false);

  const open = async () => {
    if (isAsked.current) return;
    isAsked.current = true;
    try {
      const answer = await runInWarehouse({
        kind: "sql",
        // The query alone, without the mission's own question of the result.
        mission: { ...mission, check: undefined },
        source: `SELECT * FROM ${name};`,
        messages: sandboxMessages(tSandbox),
      });
      if (answer.kind === "sql") setTable(answer.result.outcome.actual);
    } catch {
      // Closed and opened again, the shelf is asked again.
      isAsked.current = false;
    }
  };

  return (
    <details
      className={cn(cardVariants({ padding: "none" }), "min-w-0")}
      data-testid={`shelf-${name}`}
      onToggle={(event) => {
        if (event.currentTarget.open) void open();
      }}
    >
      <summary className="flex min-h-11 cursor-pointer items-center gap-2 px-3 text-sm font-medium">
        {place}
        <code className="rounded-xs bg-muted px-1.5 text-xs">{name}</code>
      </summary>
      <div className="max-h-72 overflow-y-auto border-t p-3">
        {table ? (
          <DataTable table={table} caption={t("title", { name })} />
        ) : (
          <Skeleton aria-hidden="true" className="h-24 rounded-tile" />
        )}
      </div>
    </details>
  );
}

// One rack mission: the database's tables as shelves, and the robot that fetches what the learner's
// SQL asks for, the way the database planned it.
export function RackPlay({
  mission,
  words,
  label,
  context,
}: {
  mission: SqlMission;
  words: WarehouseMissionWords;
  label: string;
  context: MissionPlayContext;
}) {
  const t = useTranslations("Game.warehouse");
  const tSandbox = useTranslations("Sandbox");
  const tCheck = useTranslations("Lesson.check");
  const key = warehouseDraftKey(mission.id);
  const source = useDraftStore((state) => state.drafts[key]) ?? mission.starter;
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const sentences = useSentences(words.places ?? {});
  const [result, setResult] = useState<RackResult>();
  const [verdict, setVerdict] = useState<MissionVerdict>({ state: "idle" });
  const [problems, setProblems] = useState<readonly string[]>([]);
  const [circle, setCircle] = useState(0);
  // No shift plays here: the scene's clock stands still.
  const clock = useRef<ShiftClock>({ tick: 0 });
  const labels = useRef<HTMLDivElement>(null);
  const tables = useMemo(() => tablesOf(mission), [mission]);
  const actual = result?.outcome.actual;
  const racks = useMemo(() => racksOf(tables, pickedBy(actual)), [tables, actual]);
  const walk = useMemo(
    () => (result && result.plan.length > 0 ? walkOf(result.plan, racks) : undefined),
    [result, racks],
  );

  const check = async () => {
    setVerdict({ state: "checking" });
    try {
      const answer = await runInWarehouse({
        kind: "sql",
        mission,
        source,
        messages: sandboxMessages(tSandbox),
      });
      if (answer.kind !== "sql") throw new Error("failed");
      setResult(answer.result);
      setProblems(answer.verdict.problems.flatMap(sentences.rackProblem));
      if (answer.verdict.passed) {
        setVerdict({ state: "won" });
        setCircle((value) => value + 1);
        context.onWon(source);
      } else setVerdict({ state: "wrong" });
    } catch (error) {
      setVerdict({
        state: "stopped",
        message: error instanceof RunTimeout ? t("tooLong") : t("checkFailed"),
      });
    }
  };

  const told = (step: PlanStep) =>
    step.how === "scan"
      ? t("rack.scan", { table: step.table, rows: step.rows })
      : step.index !== null
        ? t("rack.search", { table: step.table, index: step.index, rows: step.rows })
        : t("rack.searchKey", { table: step.table, rows: step.rows });
  const plan = result?.plan.map(told) ?? [];

  return (
    <MissionFrame
      game="warehouse"
      words={words}
      label={label}
      isBug={mission.isBug === true}
      isBoss={false}
      context={context}
      met={mission.rules.map((_, index) => result?.checks.at(index))}
      problems={problems}
      verdict={verdict}
      onCheck={() => void check()}
      drafts={[key]}
      view={
        <>
          <SceneBox
            status={verdict.state === "checking" ? t("checking") : plan.join(" ")}
            picture={<RacksPicture racks={racks} />}
            scene={(props) => (
              <WarehouseScene
                {...props}
                world={{
                  stage: "racks",
                  racks,
                  walk,
                  hasIndex: result?.plan.some(({ index }) => index !== null) ?? false,
                }}
                labels={{
                  layer: labels,
                  points: [
                    ...racks.map(({ boxes }) =>
                      boxes.length > 20 ? ([0, 2.9, -1.2] as const) : ([-1.2, 1.5, 2.2] as const),
                    ),
                    [CABINET[0], 1.9, CABINET[1] - 0.8],
                  ],
                }}
                circle={circle}
                clock={clock}
              />
            )}
          >
            <div ref={labels} aria-hidden="true" className="pointer-events-none absolute inset-0">
              {tables.map((name, index) => (
                <code
                  key={name}
                  style={{
                    left: `${String(50 - index * 14)}%`,
                    top: `${String(34 + index * 30)}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-full rounded-xs border bg-background px-1.5 py-0.5 text-[0.6875rem] leading-4"
                >
                  {name}
                </code>
              ))}
            </div>
          </SceneBox>
          {plan.length > 0 && (
            <ul className="flex flex-col gap-1 text-sm" data-testid="rack-plan">
              {plan.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          {result?.outcome.expected && (
            <div
              className={cn(
                cardVariants({ padding: "none" }),
                "grid max-h-80 gap-3 overflow-y-auto p-3 sm:grid-cols-2",
              )}
            >
              {actual && <DataTable table={actual} caption={tCheck("yourResult")} />}
              {!result.outcome.passed && (
                <DataTable table={result.outcome.expected} caption={tCheck("expected")} />
              )}
            </div>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-2">
        {tables.map((name) => (
          <Shelf key={name} name={name} mission={mission} place={sentences.placeOf(name)} />
        ))}
      </div>
      <CodeEditor
        id="warehouse-sql"
        label={t("inspector.sql")}
        fileName="query.sql"
        value={source}
        onChange={(value) => {
          saveDraft(key, value);
          if (verdict.state !== "checking") setVerdict({ state: "idle" });
        }}
        onRun={() => void check()}
      />
      <CodeHood isAround code={hoodOfQuery(source)} />
    </MissionFrame>
  );
}
