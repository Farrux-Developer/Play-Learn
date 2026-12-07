"use client";

import { NextIntlClientProvider, createTranslator } from "next-intl";
import { type Root, createRoot } from "react-dom/client";
import { AiStage, type ShowTraining, settingsKey } from "@/components/games/ai/ai-stage";
import type { GameWords } from "@/content/game-schema";
import { type TrainStage, aiStages } from "@/content/games/ai";
import { gameLevelId } from "@/lib/game/ids";
import { decimal } from "@/lib/games/ai/format";
import {
  type Measure,
  measure,
  neuronWeights,
  progressOf,
  reachesGoal,
} from "@/lib/games/ai/judge";
import { parseNeuron, parseSettings, trendOf } from "@/lib/games/ai/source";
import { trainInWorker } from "@/lib/games/ai/trainer";
import { type GameModule, type MountContext, draftKey } from "@/lib/games/module";
import { useDraftStore } from "@/store/draft-store";

type Translate = ReturnType<typeof createTranslator<MountContext["messages"], "Game.ai">>;

// On its own examples the pet is this close to perfect when it has learned them by heart.
const BY_HEART_SLACK = 2;

// What keeps a trained pet from the stage's goal, as sentences for the learner.
function problemsOf(
  stage: TrainStage,
  result: Measure,
  trainLoss: readonly number[],
  t: Translate,
  locale: MountContext["locale"],
): string[] {
  const { goal } = stage;
  if (reachesGoal(goal, result)) return [];
  switch (goal.measure) {
    case "correct":
      return [t("problems.wrong", { count: result.total - result.correct })];
    case "loss": {
      const trend = trendOf(trainLoss);
      const problem = t("problems.loss", {
        loss: decimal(result.loss, locale, 2),
        goal: decimal(goal.below, locale),
      });

      return trend === "settled" ? [problem] : [problem, t(`problems.${trend}`)];
    }
    case "check": {
      const problem = t("problems.check", {
        correct: result.checkCorrect,
        total: result.checkTotal,
        goal: goal.count,
      });

      return result.correct >= result.total - BY_HEART_SLACK
        ? [problem, t("problems.byHeart", { correct: result.correct, total: result.total })]
        : [problem];
    }
  }
}

// Neuro-Pet Trainer, the game of the AI island: the learner teaches a little neural network to
// tell ripe fruit from unripe. It trains for real, in a worker; the stage draws its brain.
export function createAiGame(words: GameWords): GameModule {
  let root: Root | null = null;
  let container: HTMLElement | null = null;
  let mounted: MountContext | null = null;
  // Where the mounted stage shows a training that the check ran.
  let show: ShowTraining | null = null;

  const current = () => {
    if (!mounted) throw new Error("No stage of Neuro-Pet Trainer is mounted.");
    const stage = aiStages.at(mounted.stage - 1);
    if (!stage) throw new Error(`Neuro-Pet Trainer has no stage ${String(mounted.stage)}.`);

    return { context: mounted, stage, key: draftKey(gameLevelId("ai", mounted.stage)) };
  };

  const register = (next: ShowTraining | null) => {
    show = next;
  };

  return {
    id: "ai",
    stages: aiStages.map((stage) => (stage.kind === "train" ? { timeLimit: stage.timeLimit } : {})),

    mount(target, context) {
      mounted = context;
      const { stage, key } = current();
      container = document.createElement("div");
      target.append(container);
      root = createRoot(container);
      root.render(
        <NextIntlClientProvider locale={context.locale} messages={context.messages}>
          <AiStage
            stage={stage}
            draftKey={key}
            onChange={context.onChange}
            onProgress={context.onProgress}
            register={register}
          />
        </NextIntlClientProvider>,
      );
    },

    unmount() {
      const [leaving, element] = [root, container];
      root = null;
      container = null;
      mounted = null;
      show = null;
      // A root may not be unmounted while React renders, which is when the host lets go of it.
      queueMicrotask(() => {
        leaving?.unmount();
        element?.remove();
      });
    },

    async evaluate() {
      const { context, stage, key } = current();
      const draft = useDraftStore.getState().drafts[key];
      const t = createTranslator({
        locale: context.locale,
        messages: context.messages,
        namespace: "Game.ai",
      });

      if (stage.kind === "neuron") {
        const result = measure(neuronWeights(parseNeuron(draft, stage)), stage.fruit);
        const wrong = result.total - result.correct;
        context.onProgress({ done: result.correct, total: result.total });

        return {
          isSolved: wrong === 0,
          problems: wrong === 0 ? [] : [t("problems.wrong", { count: wrong })],
        };
      }

      const settings = parseSettings(draft, stage);
      const training = await trainInWorker(settings, stage.fruit, stage.check);
      const result = measure(training.weights, stage.fruit, stage.check);
      show?.(settingsKey(settings), training);
      context.onProgress(progressOf(stage.goal, result));
      const problems = problemsOf(stage, result, training.trainLoss, t, context.locale);

      return { isSolved: problems.length === 0, problems };
    },

    hint(stage, level) {
      return words.stages.at(stage - 1)?.hints.at(level - 1) ?? "";
    },
  };
}
