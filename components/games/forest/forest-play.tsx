"use client";

import { BerryIcon } from "@/components/games/forest/berry-icon";
import { baskets } from "@/lib/games/first-steps";
import { Circle, Square, ArrowRight, ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { cardVariants } from "@/components/card";
import { Brain } from "@/components/games/forest/brain";
import { ForestControls, toggleGrove } from "@/components/games/forest/forest-controls";
import { ForestPicture } from "@/components/games/forest/forest-picture";
import { LossChart } from "@/components/games/forest/loss-chart";
import { CodeHood } from "@/components/games/mission/code-hood";
import { MissionFrame, type MissionVerdict } from "@/components/games/mission/mission-frame";
import type { MissionPlayContext } from "@/components/games/mission/mission-game";
import { SceneBox } from "@/components/games/mission/scene-box";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import type { ForestMission, ForestMissionWords } from "@/content/forest-schema";
import { type Feature, features } from "@/lib/games/forest/berries";
import { tally } from "@/lib/games/forest/flock";
import { hoodOf } from "@/lib/games/forest/hood";
import { type Verdict, isWon, verdictsOf } from "@/lib/games/forest/judge";
import { type Run, runMission } from "@/lib/games/forest/run";
import { checkForest } from "@/lib/games/forest/runner";
import { forestScene } from "@/lib/games/forest/scene";
import {
  type ForestAnswer,
  excerptOf,
  parseAnswer,
  serialise,
  snapFloor,
} from "@/lib/games/forest/source";
import type { CodeError } from "@/lib/games/compile";
import { RunTimeout } from "@/lib/games/run-worker";
import { describeError } from "@/lib/sandbox/errors";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";

const ForestScene = dynamic(
  () => import("@/components/three/forest-scene").then((mod) => mod.ForestScene),
  { ssr: false },
);

const forestDraftKey = (missionId: string) => `forest:${missionId}`;

// The missions whose numbers follow the learner's hand: the totems, the line and the neuron are
// measured at every move, the rest only on "Check".
const LIVE: readonly ForestMission["kind"][] = ["centroid", "line", "neuron"];

const decimals = (value: number) =>
  Number.isFinite(value) ? (value >= 1000 ? value.toExponential(1) : value.toFixed(3)) : "∞";

// One mission of Neuro-Forest: the forest on the left, what the learner sets on the right. The
// answer is kept as the mission's draft; "Check" trains the creatures in a worker, and the forest
// then shows them learning and walking out among the berries.
export function ForestPlay({
  mission,
  words,
  isBoss,
  context,
}: {
  mission: ForestMission;
  words: ForestMissionWords;
  isBoss: boolean;
  context: MissionPlayContext;
}) {
  const t = useTranslations("Game.forest");
  const intro = useTranslations("GameKit");
  const tSandbox = useTranslations("Sandbox");
  const draft = useDraftStore((state) => state.drafts[forestDraftKey(mission.id)]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const cards = words.oracle?.phrases ?? [];
  const questions = useMemo(() => words.oracle?.questions ?? [], [words]);
  const answer = useMemo(
    () => parseAnswer(mission, draft, cards.length),
    [mission, draft, cards.length],
  );
  const [run, setRun] = useState<Run>();
  const [verdict, setVerdict] = useState<MissionVerdict>({ state: "idle" });
  const [circle, setCircle] = useState(0);
  const [selected, setSelected] = useState(0);

  const live = useMemo(
    () => (LIVE.includes(mission.kind) ? runMission(mission, answer) : undefined),
    [mission, answer],
  );
  const scene = useMemo(
    () =>
      forestScene(
        mission,
        answer,
        run,
        questions.map(({ intent }) => intent),
      ),
    [mission, answer, run, questions],
  );
  const measured = (run ?? live)?.measured;
  const verdicts = measured ? verdictsOf(mission.goals, measured) : undefined;

  const change = (next: ForestAnswer) => {
    saveDraft(forestDraftKey(mission.id), serialise(next));
    setRun(undefined);
    if (verdict.state !== "checking") setVerdict({ state: "idle" });
  };

  const explain = (error: CodeError) => {
    const messages = sandboxMessages(tSandbox);
    const raw = new Error(
      error.kind === "missing" ? `${error.name} is not defined` : error.message,
    );
    raw.name = error.kind === "missing" ? "ReferenceError" : error.name;

    return t("stopped", { message: describeError(raw, messages) });
  };

  const check = async () => {
    setVerdict({ state: "checking" });
    try {
      const result = await checkForest({ mission, answer, oracle: { cards, questions } });
      setRun(result);
      if (result.codeError) {
        setVerdict({ state: "stopped", message: explain(result.codeError) });
      } else if (isWon(mission.goals, result.measured)) {
        setVerdict({ state: "won" });
        setCircle((value) => value + 1);
        context.onWon(excerptOf(answer) || (answer.kind === "code" ? answer.source : undefined));
      } else setVerdict({ state: "wrong" });
    } catch (error) {
      setVerdict({
        state: "stopped",
        message: error instanceof RunTimeout ? t("tooLong") : t("checkFailed"),
      });
    }
  };

  const note = (item: Verdict): string | undefined => {
    if (!measured) return undefined;
    const { labels, accuracy, testAccuracy, groups, intents, code } = measured;
    switch (item.goal.kind) {
      case "labels":
        return labels && t("measured.labels", labels);
      case "means":
        return t("measured.meansOff", { distance: decimals(item.value) });
      case "accuracy":
        return accuracy && t("measured.accuracy", accuracy);
      case "testAccuracy":
        return testAccuracy && t("measured.testAccuracy", testAccuracy);
      case "loss":
        return t("measured.loss", { loss: decimals(item.value) });
      case "mse":
        return t("measured.mse", { mse: decimals(item.value) });
      case "groves":
        return t("measured.groves", { count: item.value });
      case "fairness":
        return groups && t("measured.groups", groups);
      case "intents":
        return intents && t("measured.intents", intents);
      case "code":
        return code && t("measured.code", code);
      case "steady":
        return undefined;
    }
  };

  const release = scene.stage === "floor" ? scene.release : undefined;
  const counts = release && tally(release.outcomes);
  const status =
    verdict.state === "checking"
      ? t("training")
      : counts
        ? t("tally", counts)
        : (verdicts?.map(note).filter(Boolean).join(" ") ?? "");
  const legend =
    scene.stage === "sky"
      ? t("fireflyLegend")
      : scene.stage === "valley"
        ? t("valleyLegend")
        : scene.stage === "floor" && scene.opinion
          ? t("floorLegend")
          : undefined;
  const chosen: readonly Feature[] =
    answer.kind === "features"
      ? features.filter((feature) => answer.features.includes(feature))
      : ["hue", "spots"];
  const training = run?.training;
  const lossGoal = mission.goals.find((goal) => goal.kind === "loss");
  const hood = hoodOf(mission, answer);
  const cases = run?.cases?.filter((result) => !result.right) ?? [];

  function firstMoves() {
    if (mission.kind !== "label" || answer.kind !== "label" || context.index !== 0) return;
    const { current, correcting, count, place } = baskets(
      answer.labels,
      mission.solution,
      selected,
    );
    const pick = (basket: 0 | 1) => {
      const next = place(basket);
      change({ kind: "label", labels: next.labels });
      setSelected(next.selected);
    };
    const berry = mission.berries[current];
    return {
      title:
        current < 0
          ? intro("ready")
          : intro("berry", {
              n: String(current + 1),
              color: intro(berry.hue > 0 ? "red" : "blue"),
            }),
      explanation: intro(correcting ? "mistake" : "berryRule"),
      preview:
        current >= 0 ? (
          <span className="grid size-16 shrink-0 place-items-center rounded-full bg-background shadow-glass [&_svg]:size-16">
            <BerryIcon berry={berry} basket={null} />
          </span>
        ) : undefined,
      done: count,
      total: answer.labels.length,
      recommended: mission.solution[current] === 1 ? 1 : 0,
      choices:
        current < 0
          ? []
          : [
              {
                label: intro("square"),
                icon: Square,
                act: () => {
                  pick(0);
                },
              },
              {
                label: intro("round"),
                icon: Circle,
                act: () => {
                  pick(1);
                },
              },
            ],
    };
  }

  return (
    <MissionFrame
      moves={firstMoves()}
      game="forest"
      words={words}
      isBoss={isBoss}
      context={context}
      met={mission.goals.map((_, index) => verdicts?.at(index)?.met)}
      notes={verdicts?.map(note)}
      problems={cases.slice(0, 3).map((result) =>
        t("case", {
          number: (run?.cases?.indexOf(result) ?? 0) + 1,
          expected: decimals(result.expected),
          got: typeof result.got === "number" ? decimals(result.got) : String(result.got),
        }),
      )}
      verdict={verdict}
      onCheck={() => void check()}
      hood={<CodeHood code={hood} isAround={answer.kind === "code"} />}
      drafts={[forestDraftKey(mission.id)]}
      view={
        <>
          <SceneBox
            status={status}
            picture={
              <ForestPicture
                scene={scene}
                selected={mission.kind === "label" && !run ? selected : undefined}
              />
            }
            scene={(props) => (
              <ForestScene
                {...props}
                scene={scene}
                circle={circle}
                selected={mission.kind === "label" && !run ? selected : undefined}
                onPickBerry={mission.kind === "label" && !run ? setSelected : undefined}
                onPickFloor={
                  answer.kind === "centroid"
                    ? (hue, spots) => {
                        const at = { hue: snapFloor(hue), spots: snapFloor(spots) };
                        const far = (to: typeof at) => Math.hypot(hue - to.hue, spots - to.spots);
                        const { edible, poisonous } = answer.totems;
                        change({
                          kind: "centroid",
                          totems:
                            far(edible) <= far(poisonous)
                              ? { edible: at, poisonous }
                              : { edible, poisonous: at },
                        });
                      }
                    : undefined
                }
                onPickGrove={
                  answer.kind === "gather"
                    ? (grove) => {
                        change(toggleGrove(answer, grove));
                      }
                    : undefined
                }
              />
            )}
          >
            {scene.stage === "floor" && (
              <>
                <p className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-sm border bg-background px-2 py-0.5 text-xs">
                  {t(`features.${scene.axes[0]}`)}
                  <ArrowRight aria-hidden="true" className="ml-1 inline size-3" />
                </p>
                <p className="absolute bottom-10 left-2 rounded-sm border bg-background px-2 py-0.5 text-xs">
                  <ArrowUp aria-hidden="true" className="mr-1 inline size-3" />
                  {t(`features.${scene.axes[1]}`)}
                </p>
              </>
            )}
          </SceneBox>
          {legend !== undefined && <p className="text-sm text-muted-foreground">{legend}</p>}
          {counts && <p className="text-sm">{t("tally", counts)}</p>}
          {training && mission.kind !== "label" && (
            <LossChart
              train={training.trainLoss}
              check={training.checkLoss}
              goal={lossGoal?.atMost}
            />
          )}
          {run?.weights && mission.kind !== "oracle" && (
            <Brain
              weights={run.weights}
              inputs={chosen.map((feature) => t(`features.${feature}`))}
            />
          )}
          {run?.answers && words.oracle && (
            <ol
              className={cn(
                cardVariants({ padding: "none" }),
                "flex max-h-72 flex-col gap-2 overflow-y-auto p-3 text-sm",
              )}
            >
              {questions.map((question, index) => {
                const intent = (["greeting", "crystals", "danger", "goodbye"] as const)[
                  run.answers?.[index] ?? 0
                ];
                const isRight = intent === question.intent;

                return (
                  <li key={question.text} className="flex flex-col gap-0.5">
                    <span>{t("asked", { question: question.text })}</span>
                    <span className="text-muted-foreground">
                      {t("replied", { reply: words.oracle?.replies[intent] ?? "" })}{" "}
                      <span className={isRight ? "text-success" : "text-destructive"}>
                        {isRight ? `● ${t("understood")}` : `■ ${t("misunderstood")}`}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ol>
          )}
        </>
      }
    >
      <ForestControls
        mission={mission}
        answer={answer}
        onAnswer={change}
        selected={selected}
        onSelect={setSelected}
        cards={cards}
        onRun={() => void check()}
      />
    </MissionFrame>
  );
}
