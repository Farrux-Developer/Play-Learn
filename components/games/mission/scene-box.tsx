"use client";

import { SceneExpand } from "@/components/games/mission/scene-expand";
import { type ReactNode, useMemo, useRef, useState } from "react";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";
import { useGameSettings } from "@/store/game-settings-store";

// What every game's scene is given by its box.
export type SceneProps = {
  frameloop: "always" | "demand";
  // The lanterns' bloom: the learner's effects switch, with a fine pointer.
  hasEffects: boolean;
  onReady: () => void;
  onFail: () => void;
};

type SceneBoxProps = {
  // The still picture that stands until the scene is ready, and for good without WebGL 2 or under
  // reduced motion.
  picture: ReactNode;
  scene: (props: SceneProps) => ReactNode;
  // What the live region says the world shows.
  status: string;
  className?: string;
  // Laid over the picture and the scene.
  children?: ReactNode;
};

// A game's world in its box: the picture first, and the 3D scene once the visitor shows interest,
// if the browser can draw it and motion is welcome. The box never changes size, and a mission is
// judged on what the learner set, never on the scene.
export function SceneBox({ picture, scene, status, className, children }: SceneBoxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { hasStarted, isActive } = useDeferredScene(ref);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const hasFinePointer = useMediaQuery("(pointer: fine)");
  const effects = useGameSettings((state) => state.effects);
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const showScene = canRender && !reducedMotion && outcome !== "failed";
  const isReady = showScene && outcome === "ready";
  const fail = () => {
    setOutcome("failed");
  };

  return (
    <>
      <div
        ref={ref}
        data-testid="world"
        data-scene={isReady ? "ready" : "static"}
        className={cn(
          "relative mx-auto aspect-[4/3] w-full max-w-[calc(160svh-8.8rem)] overflow-hidden rounded-tile border bg-linear-to-b from-sky-top to-sky-horizon sm:aspect-[16/10]",
          className,
        )}
      >
        {!isReady && (
          <div data-decoration="" className="absolute inset-0">
            {picture}
          </div>
        )}
        {showScene && (
          <SceneErrorBoundary onError={fail}>
            <div
              aria-hidden="true"
              className={cn(
                "absolute inset-0",
                isReady ? "motion-safe:transition-opacity motion-safe:duration-300" : "opacity-0",
              )}
            >
              {scene({
                frameloop: isActive ? "always" : "demand",
                hasEffects: hasFinePointer && (effects ?? true),
                onReady: () => {
                  setOutcome("ready");
                },
                onFail: fail,
              })}
            </div>
          </SceneErrorBoundary>
        )}
        {isReady && <SceneExpand scene={ref} />}
        {children}
      </div>
      <p className="sr-only" role="status" data-testid="world-status">
        {status}
      </p>
    </>
  );
}
