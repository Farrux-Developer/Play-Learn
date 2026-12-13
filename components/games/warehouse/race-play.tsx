"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame, type MissionVerdict } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { SceneBox } from "@/components/games/mission/scene-box";
import { orderText, useSentences } from "@/components/games/warehouse/use-sentences";
import { RacePicture } from "@/components/games/warehouse/warehouse-picture";
import { DataTable } from "@/components/lesson/check-results";
import { CodeEditor } from "@/components/lesson/code-editor";
import { Button } from "@/components/ui/button";
import type { RaceMission, WarehouseMissionWords } from "@/content/warehouse-schema";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { ShiftClock } from "@/lib/games/warehouse/clock";
import { warehouseDraftKey } from "@/lib/games/warehouse/draft";
import type { RaceResult, RaceTable } from "@/lib/games/warehouse/race";
import { hoodOfOrders } from "@/lib/games/warehouse/hood";
import { RunTimeout, runInWarehouse } from "@/lib/games/warehouse/runner";
import type { ResultTable } from "@/lib/sandbox/outcome";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";

const WarehouseScene = dynamic(
  () => import("@/components/three/warehouse-scene").then((mod) => mod.WarehouseScene),
  { ssr: false },
);

// How long the robots take for a step.
const STEP_MS = 1500;

const tableOf = ({ columns, rows }: RaceTable): ResultTable => ({
  columns,
  rows: rows.map((row) => row.map((cell) => (cell === null ? null : String(cell)))),
  total: rows.length,
});

// The race of two robots for the last lamp: the learner's SQL, every order of the robots' steps
// tried, and the order that breaks the rule (or the two in turn) played step by step.
export function RacePlay({
  mission,
  words,
  label,
  context,
}: {
  mission: RaceMission;
  words: WarehouseMissionWords;
  label: string;
  context: MissionPlayContext;
}) {
  const t = useTranslations("Game.warehouse");
  const key = warehouseDraftKey(mission.id);
  const source = useDraftStore((state) => state.drafts[key]) ?? mission.starter;
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const sentences = useSentences(words.places ?? {});
  const isStill = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [result, setResult] = useState<RaceResult>();
  const [verdict, setVerdict] = useState<MissionVerdict>({ state: "idle" });
  const [problems, setProblems] = useState<readonly string[]>([]);
  const [circle, setCircle] = useState(0);
  const [which, setWhich] = useState<"shown" | "sequential">("shown");
  const [step, setStep] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const clock = useRef<ShiftClock>({ tick: 0 });
  const play = result?.[which] ?? undefined;
  const last = play?.steps.length ?? 0;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(() => {
      setStep((now) => Math.min(last, now + 1));
      if (step + 1 >= last) setPlaying(false);
    }, STEP_MS);

    return () => {
      clearTimeout(timer);
    };
  }, [isPlaying, step, last]);

  const begin = (next: "shown" | "sequential", steps: number) => {
    setWhich(next);
    setStep(isStill ? steps : 0);
    setPlaying(!isStill && steps > 0);
  };

  const check = async () => {
    setVerdict({ state: "checking" });
    try {
      const answer = await runInWarehouse({ kind: "race", mission, source });
      if (answer.kind !== "race") throw new Error("failed");
      setResult(answer.result);
      begin("shown", answer.result.shown?.steps.length ?? 0);
      setProblems(answer.verdict.problems.flatMap(sentences.raceProblem));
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

  const current = step > 0 ? play?.steps[step - 1] : undefined;
  const tables = (step > 0 ? play?.tables[step - 1] : undefined) ?? [];
  const isBroken = play?.held.includes(false) ?? false;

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
            status={
              verdict.state === "checking"
                ? t("race.running")
                : current
                  ? t("race.step", { number: step, robot: current.robot + 1 })
                  : ""
            }
            picture={<RacePicture />}
            scene={(props) => (
              <WarehouseScene
                {...props}
                world={{ stage: "race", play, step }}
                circle={circle}
                clock={clock}
              />
            )}
          />
          {play && result && (
            <section
              aria-label={t("race.run")}
              className={cn(cardVariants({ padding: "compact" }), "flex flex-col gap-3")}
              data-testid="race-player"
            >
              <p className="text-sm text-muted-foreground">
                {t("race.tried", { tried: result.tried, orders: result.orders })}
              </p>
              <div role="group" aria-label={t("race.run")} className="flex flex-wrap gap-2">
                {(["shown", "sequential"] as const).map((name) => (
                  <Button
                    key={name}
                    type="button"
                    size="touch"
                    variant={which === name ? "secondary" : "outline"}
                    aria-pressed={which === name}
                    onClick={() => {
                      begin(name, result[name]?.steps.length ?? 0);
                    }}
                  >
                    {name === "sequential"
                      ? t("race.inTurn")
                      : isBroken || verdict.state !== "won"
                        ? t("race.shown")
                        : t("race.order", { order: orderText(result.shown?.order ?? []) })}
                  </Button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-touch"
                  aria-label={t("race.back")}
                  disabled={step === 0}
                  onClick={() => {
                    setPlaying(false);
                    setStep(step - 1);
                  }}
                >
                  <ChevronLeft aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-touch"
                  aria-label={t("race.forward")}
                  disabled={step >= last}
                  onClick={() => {
                    setPlaying(false);
                    setStep(step + 1);
                  }}
                >
                  <ChevronRight aria-hidden="true" />
                </Button>
                <p className="text-sm font-medium">
                  {current
                    ? t("race.step", { number: step, robot: current.robot + 1 })
                    : t("race.order", { order: orderText(play.order) })}
                </p>
              </div>
              {current && (
                <pre
                  tabIndex={0}
                  className="overflow-x-auto rounded-sm bg-muted p-3 font-mono text-xs leading-5"
                >
                  <code>{current.statements.join("\n")}</code>
                </pre>
              )}
              {current?.error !== undefined && (
                <p className="text-sm text-destructive">{current.error}</p>
              )}
              <div className="grid gap-3 sm:grid-cols-3">
                {tables.map((table) => (
                  <DataTable
                    key={table.name}
                    table={tableOf(table)}
                    caption={sentences.placeOf(table.name)}
                  />
                ))}
              </div>
            </section>
          )}
        </>
      }
    >
      <CodeEditor
        id="warehouse-sql"
        label={t("inspector.sql")}
        fileName="robot.sql"
        value={source}
        onChange={(value) => {
          saveDraft(key, value);
          if (verdict.state !== "checking") setVerdict({ state: "idle" });
        }}
        onRun={() => void check()}
      />
      <CodeHood isAround code={hoodOfOrders(source)} />
    </MissionFrame>
  );
}
