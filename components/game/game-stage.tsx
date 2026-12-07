"use client";

import { Pause } from "lucide-react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { cardVariants } from "@/components/card";
import { ChallengeDialog } from "@/components/game/challenge-dialog";
import { GameDialog } from "@/components/game/game-dialog";
import { TouchControls } from "@/components/game/touch-controls";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { Button } from "@/components/ui/button";
import type { Challenge, Island } from "@/content/island-schema";
import { useMediaQuery } from "@/hooks/use-media-query";
import { GAME_LEVELS } from "@/lib/game/ids";
import { controlFor, gameInput, gameStick, releaseAll } from "@/lib/game/input";
import type { Paint } from "@/lib/game/rewards";
import { type Opened, hasAllModules, isBossAwake, isPortalOpen, rulesOf } from "@/lib/game/session";
import { stageAt } from "@/lib/game/stages";
import { GAME_LEVEL_XP } from "@/lib/progress/xp";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/game-store";

// Three.js, the physics engine and the effects arrive with this import, and only here: after
// "Play", or when "Play" is hovered (components/game/game-lobby.tsx asks for the same chunk).
export const loadScene = () => import("@/components/three/code-islands-scene");

const CodeIslandsScene = dynamic(() => loadScene().then((mod) => mod.CodeIslandsScene), {
  ssr: false,
});

function challengeOf(island: Island, stage: number, opened: Opened): Challenge | undefined {
  return opened.kind === "boss"
    ? island.boss.phases[opened.phase]
    : island.stages[stage - 1]?.[opened.index];
}

type GameStageProps = {
  island: Island;
  paint: Paint;
  hasEffects: boolean;
};

// The game itself: the 3D scene with everything that is text laid over it as HTML.
export function GameStage({ island, paint, hasEffects }: GameStageProps) {
  const t = useTranslations("Game.stage");
  const tr = useTranslations("Game.rewards");
  const session = useGameStore((state) => state.session);
  const gains = useGameStore((state) => state.gains);
  const dispatch = useGameStore((state) => state.dispatch);
  const [outcome, setOutcome] = useState<"loading" | "ready" | "failed">("loading");
  // The stage whose bridge the robot raised: a new stage starts with its bridge down.
  const [raisedOn, setRaisedOn] = useState<number | null>(null);
  const hasTouch = useMediaQuery("(pointer: coarse)");
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const { phase, stage, opened } = session;
  const isPlaying = phase === "playing";
  const isBridgeUp = raisedOn === stage;
  const rules = rulesOf(stage);
  const portalOpen = isPortalOpen(session);
  const bossAwake = isBossAwake(session);
  const hasPuzzle = stageAt(stage).puzzle !== undefined;
  const challenge = opened ? challengeOf(island, stage, opened) : undefined;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const current = useGameStore.getState().session.phase;
      if (event.code === "Escape" && !event.repeat) {
        dispatch({ type: current === "paused" ? "resume" : "pause" });

        return;
      }
      const control = controlFor(event.code);
      if (!control || current !== "playing" || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      // Space and the arrows would scroll the page, and Space would press a focused button.
      event.preventDefault();
      gameInput[control] = true;
    };
    const onKeyUp = (event: KeyboardEvent) => {
      const control = controlFor(event.code);
      if (control) gameInput[control] = false;
    };
    const onHidden = () => {
      if (document.visibilityState === "hidden") dispatch({ type: "pause" });
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    document.addEventListener("visibilitychange", onHidden);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("visibilitychange", onHidden);
      releaseAll(gameInput, gameStick);
    };
  }, [dispatch]);

  // A key held when a challenge or a pause begins must not keep the robot walking after it.
  useEffect(() => {
    if (!isPlaying) releaseAll(gameInput, gameStick);
  }, [isPlaying]);

  const quit = () => {
    dispatch({ type: "quit" });
  };

  const status = portalOpen
    ? t("portalOpen")
    : bossAwake
      ? t("bossAwake", { boss: island.boss.name })
      : hasPuzzle && !isBridgeUp
        ? t("pushBlock")
        : hasPuzzle && !hasAllModules(session)
          ? t("bridgeUp")
          : t("collect");

  return (
    <section aria-labelledby="quest-stage-title" className="flex flex-col gap-3">
      <h2 id="quest-stage-title" className="sr-only">
        {t("title")}
      </h2>
      <div
        className={cn(
          cardVariants({ padding: "none" }),
          "relative h-[70svh] min-h-[26rem] overflow-hidden",
        )}
      >
        {outcome === "failed" ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
            <p role="alert">{t("failed")}</p>
            <Button variant="outline" size="touch" onClick={quit}>
              {t("backToMenu")}
            </Button>
          </div>
        ) : (
          <>
            <div role="img" aria-label={t("field")} className="absolute inset-0">
              <SceneErrorBoundary
                onError={() => {
                  setOutcome("failed");
                }}
              >
                <CodeIslandsScene
                  island={island.track}
                  stage={stage}
                  kept={session.kept}
                  bossHits={session.bossHits}
                  isBossAwake={bossAwake}
                  isPortalOpen={portalOpen}
                  isRunning={isPlaying}
                  // The robot's face answers a verdict behind the dialog, so the scene keeps
                  // drawing while a challenge is open (its physics is stopped).
                  isDrawing={isPlaying || phase === "challenge"}
                  isMotionReduced={prefersReducedMotion}
                  hasEffects={hasEffects}
                  paint={paint}
                  verdict={session.verdict}
                  verdicts={session.verdicts}
                  onModule={(index) => {
                    dispatch({ type: "touch-module", index });
                  }}
                  onBoss={() => {
                    dispatch({ type: "touch-boss" });
                  }}
                  onPortal={() => {
                    dispatch({ type: "enter-portal" });
                  }}
                  onBridge={(isUp) => {
                    setRaisedOn(isUp ? stage : null);
                  }}
                  onReady={() => {
                    setOutcome("ready");
                  }}
                />
              </SceneErrorBoundary>
            </div>
            {outcome === "loading" && (
              <p role="status" className="absolute inset-0 flex items-center justify-center">
                {t("loading")}
              </p>
            )}
            <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
              <dl className="flex flex-wrap gap-x-4 gap-y-1 rounded-lg bg-background px-3 py-2 text-sm font-medium tabular-nums">
                <div className="flex gap-1">
                  <dt>{t("stage")}:</dt>
                  <dd>{t("outOf", { value: stage, total: GAME_LEVELS })}</dd>
                </div>
                <div className="flex gap-1">
                  <dt>{t("modules")}:</dt>
                  <dd>{t("outOf", { value: session.kept.length, total: rules.modules })}</dd>
                </div>
                {rules.bossPhases > 0 && (
                  <div className="flex gap-1">
                    <dt>{t("boss")}:</dt>
                    <dd>{t("outOf", { value: session.bossHits, total: rules.bossPhases })}</dd>
                  </div>
                )}
                <div className="flex gap-1">
                  <dt>{t("score")}:</dt>
                  <dd>{session.score}</dd>
                </div>
              </dl>
              <Button
                variant="outline"
                size="touch"
                className="pointer-events-auto dark:bg-background dark:hover:bg-muted"
                onClick={() => {
                  dispatch({ type: "pause" });
                }}
              >
                <Pause aria-hidden="true" />
                {t("pause")}
              </Button>
            </div>
            {hasTouch && <TouchControls />}
          </>
        )}
      </div>
      <p role="status" className="min-h-6 text-sm font-medium">
        {status}
      </p>

      {phase === "challenge" && opened && challenge && (
        <ChallengeDialog
          key={challenge.id}
          challenge={challenge}
          opened={opened}
          bossName={island.boss.name}
          bossPhases={rules.bossPhases}
          attempts={session.attempts}
          verdict={session.verdict}
          onCheck={(isRight) => {
            dispatch({ type: "check", isRight });
          }}
          onRetry={() => {
            dispatch({ type: "retry" });
          }}
          onClose={() => {
            dispatch({ type: "close" });
          }}
        />
      )}
      {phase === "paused" && (
        <GameDialog labelledBy="quest-pause-title">
          <h2 id="quest-pause-title" className="text-xl font-bold">
            {t("pause")}
          </h2>
          <p className="text-muted-foreground">{t("pausedText")}</p>
          <div className="flex flex-wrap gap-3">
            <Button
              size="touch"
              onClick={() => {
                dispatch({ type: "resume" });
              }}
            >
              {t("resume")}
            </Button>
            <Button variant="outline" size="touch" onClick={quit}>
              {t("quit")}
            </Button>
          </div>
        </GameDialog>
      )}
      {(phase === "level-won" || phase === "finished") && (
        <GameDialog labelledBy="quest-won-title">
          <h2 id="quest-won-title" className="text-xl font-bold">
            {phase === "finished" ? t("finished") : t("stageWon", { stage })}
          </h2>
          <p>
            {gains.xp ? t("xpWon", { xp: GAME_LEVEL_XP }) : t("xpAlready")}{" "}
            {t("finalScore", { score: session.score })}
          </p>
          {gains.badges.map((badge) => (
            <p key={badge} className="font-medium">
              {t("newBadge", { badge: tr(`badge.${badge}`) })}
            </p>
          ))}
          {gains.paints.map((gained) => (
            <p key={gained} className="font-medium">
              {t("newPaint", { paint: tr(`paint.${gained}`) })}
            </p>
          ))}
          <div className="flex flex-wrap gap-3">
            {phase === "level-won" && (
              <Button
                size="touch"
                onClick={() => {
                  dispatch({ type: "next-stage" });
                }}
              >
                {t("nextStage")}
              </Button>
            )}
            <Button variant="outline" size="touch" onClick={quit}>
              {t("quit")}
            </Button>
          </div>
        </GameDialog>
      )}
    </section>
  );
}
