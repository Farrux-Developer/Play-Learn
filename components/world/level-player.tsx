"use client";

import { useTranslations } from "next-intl";
import { type ReactNode, useEffect, useRef } from "react";
import { cardVariants } from "@/components/card";
import type { Level } from "@/content/world-schema";
import { type Onward, ChallengePanel } from "@/components/world/challenge-panel";
import { useLastHintIsFree } from "@/components/world/hints";
import { LazyLevelScene } from "@/components/world/lazy-level-scene";
import { MentorPanel } from "@/components/world/mentor-panel";
import { SceneStatus } from "@/components/world/scene-status";
import { WorldHud } from "@/components/world/world-hud";
import { HINT_PENALTY } from "@/lib/progress/xp";
import { initialScene } from "@/lib/world/scene-state";
import { useWorldStore } from "@/store/world-store";

type LevelPlayerProps = {
  level: Level;
  onward: Onward;
  // The level as text, from the server: what the panel shows until the player has started, and
  // all there is without JavaScript.
  children: ReactNode;
};

// A level in play: the scene with its HUD, and beside it the panel of the current step, the
// mentor's beats and then the challenges.
export function LevelPlayer({ level, onward, children }: LevelPlayerProps) {
  const t = useTranslations("World");
  const startLevel = useWorldStore((state) => state.startLevel);
  const isStarted = useWorldStore((state) => state.levelId === level.id);
  const step = useWorldStore((state) => (isStarted ? state.step : 0));
  const hintsOpen = useWorldStore((state) => state.hintsOpen);
  const storedScene = useWorldStore((state) => state.scene);
  const scene = isStarted ? storedScene : initialScene(level.scene);
  const beats = level.mentor.length;
  const total = beats + level.challenges.length;
  const challenge = step >= beats ? level.challenges.at(step - beats) : undefined;
  const isFree = useLastHintIsFree(level.id, challenge?.id ?? "");
  const nextHintCosts = challenge !== undefined && hintsOpen[challenge.id] === 2 && !isFree;

  // The same level in another language keeps its place: only the words change.
  useEffect(() => {
    if (useWorldStore.getState().levelId !== level.id) startLevel(level);
  }, [level, startLevel]);

  // A step replaces the panel, and the button that was pressed with it: focus goes to the new
  // panel's start, which a screen reader then reads. Not on the first step, which nobody chose.
  const region = useRef<HTMLElement>(null);
  const shownStep = useRef<number | null>(null);
  useEffect(() => {
    if (!isStarted) return;
    const previous = shownStep.current;
    shownStep.current = step;
    if (previous === null || previous === step) return;
    region.current?.querySelector<HTMLElement>("[data-panel-start]")?.focus();
  }, [isStarted, step]);

  let panel: ReactNode = children;
  if (isStarted) {
    const beat = level.mentor.at(step);
    if (beat) panel = <MentorPanel key={step} beat={beat} isLast={step === beats - 1} />;
    else if (challenge) {
      panel = (
        <ChallengePanel
          key={challenge.id}
          level={level}
          challenge={challenge}
          number={step - beats + 1}
          onward={onward}
        />
      );
    }
  }

  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      {/* The scene keeps its place from the first paint, so nothing below it moves. */}
      <div className="relative md:sticky md:top-4">
        <LazyLevelScene layout={level.scene} state={scene} />
        <div className="absolute inset-x-2 top-2">
          <WorldHud
            step={step + 1}
            total={total}
            hintCost={nextHintCosts ? HINT_PENALTY : undefined}
          />
        </div>
        <SceneStatus />
      </div>
      <section ref={region} aria-label={t("player.region")} className={cardVariants()}>
        {panel}
      </section>
    </div>
  );
}
