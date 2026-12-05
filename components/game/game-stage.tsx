"use client";

import { Pause } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { cardVariants } from "@/components/card";
import { GameDialog } from "@/components/game/game-dialog";
import { QuestionDialog } from "@/components/game/question-dialog";
import { TouchControls } from "@/components/game/touch-controls";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { Button } from "@/components/ui/button";
import { useMediaQuery } from "@/hooks/use-media-query";
import { GAME_LEVELS } from "@/lib/game/ids";
import { controlFor, gameInput, releaseAll } from "@/lib/game/input";
import { isPortalOpen, rulesOf } from "@/lib/game/session";
import { GAME_LEVEL_XP } from "@/lib/progress/xp";
import { cn } from "@/lib/utils";
import { useGameStore } from "@/store/game-store";

// Three.js and the physics engine arrive with this import, and only here: after "Играть".
const QuestScene = dynamic(
  () => import("@/components/three/quest-scene").then((mod) => mod.QuestScene),
  { ssr: false },
);

// The game itself: the 3D scene with everything that is text laid over it as HTML.
export function GameStage() {
  const session = useGameStore((state) => state.session);
  const wonXp = useGameStore((state) => state.wonXp);
  const dispatch = useGameStore((state) => state.dispatch);
  const [outcome, setOutcome] = useState<"loading" | "ready" | "failed">("loading");
  const hasTouch = useMediaQuery("(pointer: coarse)");
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const { phase, level } = session;
  const isPlaying = phase === "playing";
  const isAsking = phase === "question" && session.feedback === null;
  const fragments = rulesOf(level).fragments;
  const portalOpen = isPortalOpen(session);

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
      releaseAll(gameInput);
    };
  }, [dispatch]);

  // A key held when a question or a pause begins must not keep the character walking after it.
  useEffect(() => {
    if (!isPlaying) releaseAll(gameInput);
  }, [isPlaying]);

  // The question's clock: one tick a second, only while the question waits for an answer.
  useEffect(() => {
    if (!isAsking) return;
    const timer = setInterval(() => {
      dispatch({ type: "tick" });
    }, 1000);

    return () => {
      clearInterval(timer);
    };
  }, [isAsking, dispatch]);

  const quit = () => {
    dispatch({ type: "quit" });
  };

  return (
    <section aria-labelledby="quest-stage-title" className="flex flex-col gap-3">
      <h2 id="quest-stage-title" className="sr-only">
        Игра
      </h2>
      <div
        className={cn(
          cardVariants({ padding: "none" }),
          "relative h-[70svh] min-h-[26rem] overflow-hidden",
        )}
      >
        {outcome === "failed" ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
            <p role="alert">Не получилось запустить игру на этом устройстве.</p>
            <Button variant="outline" size="touch" onClick={quit}>
              Вернуться в меню
            </Button>
          </div>
        ) : (
          <>
            <div
              role="img"
              aria-label="Игровое поле: персонаж на платформах, фрагменты кода и портал"
              className="absolute inset-0"
            >
              <SceneErrorBoundary
                onError={() => {
                  setOutcome("failed");
                }}
              >
                <QuestScene
                  level={level}
                  kept={session.kept}
                  isPortalOpen={portalOpen}
                  isRunning={isPlaying}
                  isMotionReduced={prefersReducedMotion}
                  onFragment={(fragment) => {
                    dispatch({ type: "touch-fragment", fragment });
                  }}
                  onPortal={() => {
                    dispatch({ type: "enter-portal" });
                  }}
                  onReady={() => {
                    setOutcome("ready");
                  }}
                />
              </SceneErrorBoundary>
            </div>
            {outcome === "loading" && (
              <p role="status" className="absolute inset-0 flex items-center justify-center">
                Загружаю игру…
              </p>
            )}
            <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
              <dl className="flex flex-wrap gap-x-4 gap-y-1 rounded-lg bg-background px-3 py-2 text-sm font-medium tabular-nums">
                <div className="flex gap-1">
                  <dt>Уровень:</dt>
                  <dd>
                    {level} из {GAME_LEVELS}
                  </dd>
                </div>
                <div className="flex gap-1">
                  <dt>Фрагменты:</dt>
                  <dd>
                    {session.kept.length} из {fragments}
                  </dd>
                </div>
                <div className="flex gap-1">
                  <dt>Очки:</dt>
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
                Пауза
              </Button>
            </div>
            {hasTouch && <TouchControls />}
          </>
        )}
      </div>
      <p role="status" className="min-h-6 text-sm font-medium">
        {portalOpen
          ? "Все фрагменты собраны. Портал открыт — идите в него!"
          : "Соберите все фрагменты, чтобы открыть портал."}
      </p>

      {phase === "question" && session.question && (
        <QuestionDialog
          question={session.question}
          secondsLeft={session.secondsLeft}
          feedback={session.feedback}
          onAnswer={(option) => {
            dispatch({ type: "answer", option });
          }}
          onContinue={() => {
            dispatch({ type: "continue" });
          }}
        />
      )}
      {phase === "paused" && (
        <GameDialog labelledBy="quest-pause-title">
          <h2 id="quest-pause-title" className="text-xl font-bold">
            Пауза
          </h2>
          <p className="text-muted-foreground">
            Игра и таймер вопроса остановлены. Клавиша Escape тоже продолжает игру.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              size="touch"
              onClick={() => {
                dispatch({ type: "resume" });
              }}
            >
              Продолжить
            </Button>
            <Button variant="outline" size="touch" onClick={quit}>
              Выйти в меню
            </Button>
          </div>
        </GameDialog>
      )}
      {(phase === "level-won" || phase === "finished") && (
        <GameDialog labelledBy="quest-won-title">
          <h2 id="quest-won-title" className="text-xl font-bold">
            {phase === "finished" ? "Игра пройдена!" : `Уровень ${level} пройден!`}
          </h2>
          <p>
            {wonXp
              ? `Вы получили +${GAME_LEVEL_XP} XP за первое прохождение уровня.`
              : "XP за этот уровень вы уже получали: он даётся один раз."}{" "}
            Очки за игру: {session.score}.
          </p>
          <div className="flex flex-wrap gap-3">
            {phase === "level-won" && (
              <Button
                size="touch"
                onClick={() => {
                  dispatch({ type: "next-level" });
                }}
              >
                Следующий уровень
              </Button>
            )}
            <Button variant="outline" size="touch" onClick={quit}>
              Выйти в меню
            </Button>
          </div>
        </GameDialog>
      )}
    </section>
  );
}
