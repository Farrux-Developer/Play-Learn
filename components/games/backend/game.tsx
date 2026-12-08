"use client";

import { NextIntlClientProvider, createTranslator } from "next-intl";
import { type Root, createRoot } from "react-dom/client";
import { BackendStage, type ShowRun } from "@/components/games/backend/backend-stage";
import { sandboxMessages } from "@/components/lesson/sandbox-messages";
import type { GameWords } from "@/content/game-schema";
import { backendStages } from "@/content/games/backend";
import { gameLevelId } from "@/lib/game/ids";
import { RunTimeout, dispatchInWorker } from "@/lib/games/backend/dispatcher";
import { type Problem, problemsOf, progressOf } from "@/lib/games/backend/judge";
import { type GameModule, type MountContext, draftKey } from "@/lib/games/module";
import { describeError } from "@/lib/sandbox/errors";
import { useDraftStore } from "@/store/draft-store";

type Translate = ReturnType<typeof createTranslator<MountContext["messages"], "Game.backend">>;

// A problem of the run as a sentence for the learner.
function describe(problem: Problem, t: Translate, context: MountContext): string {
  switch (problem.kind) {
    case "missing":
      return t("problems.missing", { name: problem.name });
    case "thrown": {
      const sandbox = createTranslator({
        locale: context.locale,
        messages: context.messages,
        namespace: "Sandbox",
      });
      const error = Object.assign(new Error(problem.error.message), { name: problem.error.name });

      return t("problems.thrown", { reason: describeError(error, sandboxMessages(sandbox)) });
    }
    case "misrouted":
    case "wrongAnswer":
      return t(`problems.${problem.kind}`, {
        request: `${problem.method} ${problem.path}`,
        answer: problem.answer === "" ? '""' : problem.answer,
        expected: problem.expected,
      });
    case "more":
    case "usersRejected":
    case "usersDropped":
      return t(`problems.${problem.kind}`, { count: problem.count });
    case "slow":
      return t("problems.slow", {
        ms: problem.averageMs,
        goal: problem.goalMs,
        queries: problem.queries,
        requests: problem.requests,
      });
    case "noServer":
      return t("problems.noServer", {
        value: problem.value === "" ? '""' : problem.value,
        count: problem.count,
      });
    case "full":
      return t("problems.full", { server: problem.server, count: problem.count });
    case "users":
      return t("problems.users", {
        served: problem.served,
        total: problem.total,
        goal: problem.goal,
      });
  }
}

// Server Dispatcher, the game of the Backend island: the learner writes the functions a small
// server room runs on, and the stage's traffic runs through them in a worker.
export function createBackendGame(words: GameWords): GameModule {
  let root: Root | null = null;
  let container: HTMLElement | null = null;
  let mounted: MountContext | null = null;
  // Where the mounted stage shows a run that the check made.
  let show: ShowRun | null = null;

  const current = () => {
    if (!mounted) throw new Error("No stage of Server Dispatcher is mounted.");
    const stage = backendStages.at(mounted.stage - 1);
    if (!stage) throw new Error(`Server Dispatcher has no stage ${String(mounted.stage)}.`);

    return { context: mounted, stage, key: draftKey(gameLevelId("backend", mounted.stage)) };
  };

  const register = (next: ShowRun | null) => {
    show = next;
  };

  return {
    id: "backend",
    stages: backendStages.map((stage) => ({ timeLimit: stage.timeLimit })),

    mount(target, context) {
      mounted = context;
      const { stage, key } = current();
      container = document.createElement("div");
      target.append(container);
      root = createRoot(container);
      root.render(
        <NextIntlClientProvider locale={context.locale} messages={context.messages}>
          <BackendStage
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
      const source = useDraftStore.getState().drafts[key] ?? stage.starter;
      const t = createTranslator({
        locale: context.locale,
        messages: context.messages,
        namespace: "Game.backend",
      });
      try {
        const run = await dispatchInWorker(stage, source);
        show?.(source, run);
        context.onProgress(progressOf(stage, run));
        const problems = problemsOf(stage, run);

        return {
          isSolved: problems.length === 0,
          problems: problems.map((problem) => describe(problem, t, context)),
        };
      } catch (error) {
        if (error instanceof RunTimeout) return { isSolved: false, problems: [t("tooLong")] };
        throw error;
      }
    },

    hint(stage, level) {
      return words.stages.at(stage - 1)?.hints.at(level - 1) ?? "";
    },
  };
}
