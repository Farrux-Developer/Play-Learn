"use client";

import { NextIntlClientProvider, createTranslator } from "next-intl";
import { type Root, createRoot } from "react-dom/client";
import { WebStage } from "@/components/games/web/web-stage";
import type { GameWords } from "@/content/game-schema";
import { webStages } from "@/content/games/web";
import { gameLevelId } from "@/lib/game/ids";
import { type Problem, compareSnapshots, pieceTag } from "@/lib/games/web/compare";
import { measureWorld } from "@/lib/games/web/measure";
import { solutionSource, stageSource } from "@/lib/games/web/source";
import { type GameModule, type MountContext, draftKey } from "@/lib/games/module";
import { useDraftStore } from "@/store/draft-store";

type Translate = ReturnType<typeof createTranslator<MountContext["messages"], "Game.web">>;

const code = (text: string) => `\`${text}\``;

// A problem of the comparison as a sentence for the learner.
function describe(problem: Problem, t: Translate): string {
  const piece = code(pieceTag(problem.piece));
  switch (problem.kind) {
    case "missing":
    case "extra":
    case "parent":
      return t(`problems.${problem.kind}`, {
        piece,
        parent: code(pieceTag(problem.parent)),
        count: problem.count,
      });
    case "place": {
      const x =
        problem.dx === 0
          ? ""
          : t(problem.dx > 0 ? "move.right" : "move.left", { px: Math.abs(problem.dx) });
      const y =
        problem.dy === 0
          ? ""
          : t(problem.dy > 0 ? "move.down" : "move.up", { px: Math.abs(problem.dy) });
      if (x !== "" && y !== "") return t("problems.placeBoth", { piece, x, y });

      return t("problems.place", { piece, move: x || y });
    }
    case "size":
      return t("problems.size", {
        piece,
        width: problem.width,
        height: problem.height,
        targetWidth: problem.targetWidth,
        targetHeight: problem.targetHeight,
      });
    case "colour":
      return problem.colour === null
        ? t("problems.noColour", { piece })
        : t("problems.colour", { piece, colour: code(problem.colour) });
  }
}

// World Builder, the game of the Web island: the learner builds a world of HTML and CSS until it
// matches the sketch. The stage renders in a React root of its own, inside the host's element.
export function createWebGame(words: GameWords): GameModule {
  let root: Root | null = null;
  let container: HTMLElement | null = null;
  let mounted: MountContext | null = null;

  const current = () => {
    if (!mounted) throw new Error("No stage of World Builder is mounted.");
    const stage = webStages.at(mounted.stage - 1);
    if (!stage) throw new Error(`World Builder has no stage ${String(mounted.stage)}.`);

    return { context: mounted, stage, key: draftKey(gameLevelId("web", mounted.stage)) };
  };

  return {
    id: "web",
    stages: webStages.map((stage) => (stage.kind === "page" ? { timeLimit: stage.timeLimit } : {})),

    mount(target, context) {
      mounted = context;
      const { stage, key } = current();
      container = document.createElement("div");
      target.append(container);
      root = createRoot(container);
      root.render(
        <NextIntlClientProvider locale={context.locale} messages={context.messages}>
          <WebStage
            stage={stage}
            draftKey={key}
            onChange={context.onChange}
            onProgress={context.onProgress}
            onCheck={context.onCheck}
          />
        </NextIntlClientProvider>,
      );
    },

    unmount() {
      const [leaving, element] = [root, container];
      root = null;
      container = null;
      mounted = null;
      // A root may not be unmounted while React renders, which is when the host lets go of it.
      queueMicrotask(() => {
        leaving?.unmount();
        element?.remove();
      });
    },

    async evaluate() {
      const { context, stage, key } = current();
      const draft = useDraftStore.getState().drafts[key];
      const [actual, target] = await Promise.all([
        measureWorld(stageSource(stage, draft)),
        measureWorld(solutionSource(stage)),
      ]);
      const comparison = compareSnapshots(actual, target);
      const t = createTranslator({
        locale: context.locale,
        messages: context.messages,
        namespace: "Game.web",
      });
      context.onProgress({ done: comparison.matched, total: comparison.total });

      return {
        isSolved: comparison.problems.length === 0,
        problems: comparison.problems.map((problem) => describe(problem, t)),
      };
    },

    hint(stage, level) {
      return words.stages.at(stage - 1)?.hints.at(level - 1) ?? "";
    },
  };
}
