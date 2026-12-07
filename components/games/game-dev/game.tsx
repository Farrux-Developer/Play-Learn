"use client";

import { NextIntlClientProvider, createTranslator } from "next-intl";
import { type Root, createRoot } from "react-dom/client";
import { type ShowRun, PhysicsStage } from "@/components/games/game-dev/physics-stage";
import { problemTexts } from "@/components/games/game-dev/sentences";
import type { GameWords } from "@/content/game-schema";
import { type PhysicsStage as Stage, physicsStages } from "@/content/games/game-dev";
import { gameLevelId } from "@/lib/game/ids";
import { progressOf } from "@/lib/games/game-dev/judge";
import { type StageRun, runTune } from "@/lib/games/game-dev/run";
import { RunTimeout, runInWorker } from "@/lib/games/game-dev/runner";
import { parseSettings, settingsKey } from "@/lib/games/game-dev/source";
import { type GameModule, type MountContext, draftKey } from "@/lib/games/module";
import { useDraftStore } from "@/store/draft-store";

// Runs a stage's work as the learner left it: the sliders' settings on the page, code in a worker.
async function runStage(
  stage: Stage,
  draft: string | undefined,
): Promise<{ work: string; result: StageRun }> {
  if (stage.kind === "tune") {
    const settings = parseSettings(draft, stage);

    return { work: settingsKey(settings), result: runTune(stage, settings) };
  }
  const work = draft ?? stage.starter;

  return { work, result: await runInWorker(stage, work) };
}

// Physics Lab, the game of the Game Dev island: the learner tunes a little physics engine with
// sliders, then writes its code, and a robot runs the course with it. Slider stages run on the
// page; code runs in a worker.
export function createPhysicsGame(words: GameWords): GameModule {
  let root: Root | null = null;
  let container: HTMLElement | null = null;
  let mounted: MountContext | null = null;
  // Where the mounted stage shows a run that the check made.
  let show: ShowRun | null = null;

  const current = () => {
    if (!mounted) throw new Error("No stage of Physics Lab is mounted.");
    const stage = physicsStages.at(mounted.stage - 1);
    if (!stage) throw new Error(`Physics Lab has no stage ${String(mounted.stage)}.`);

    return { context: mounted, stage, key: draftKey(gameLevelId("game-dev", mounted.stage)) };
  };

  const register = (next: ShowRun | null) => {
    show = next;
  };

  return {
    id: "game-dev",
    stages: physicsStages.map((stage) => ({
      timeLimit: stage.kind === "code" ? stage.timeLimit : undefined,
    })),

    mount(target, context) {
      mounted = context;
      const { stage, key } = current();
      container = document.createElement("div");
      target.append(container);
      root = createRoot(container);
      root.render(
        <NextIntlClientProvider locale={context.locale} messages={context.messages}>
          <PhysicsStage
            stage={stage}
            draftKey={key}
            onChange={context.onChange}
            onProgress={context.onProgress}
            onCheck={context.onCheck}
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
      const speaker = { locale: context.locale, messages: context.messages };
      try {
        const { work, result } = await runStage(stage, draft);
        show?.(work, result);
        context.onProgress(progressOf(stage, result));
        const problems = problemTexts(stage, result, speaker);

        return { isSolved: problems.length === 0, problems };
      } catch (error) {
        if (error instanceof RunTimeout) {
          const t = createTranslator({
            locale: context.locale,
            messages: context.messages,
            namespace: "Game.physics",
          });
          return { isSolved: false, problems: [t("tooLong")] };
        }
        throw error;
      }
    },

    hint(stage, level) {
      return words.stages.at(stage - 1)?.hints.at(level - 1) ?? "";
    },
  };
}
