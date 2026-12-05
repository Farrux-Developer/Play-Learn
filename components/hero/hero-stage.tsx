"use client";

import { type ReactNode, useCallback, useMemo, useRef, useState } from "react";
import { heroGrid } from "@/components/hero/hero-grid";
import { LazyIslandsScene } from "@/components/three/lazy-islands-scene";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { DirectionId } from "@/lib/content";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

export type HeroLabel = {
  id: DirectionId;
  title: string;
  // The resting position, as fractions of the stage.
  x: number;
  y: number;
};

const dotColor: Record<DirectionId, string> = {
  web: "bg-primary",
  ai: "bg-secondary",
  backend: "bg-success",
  "game-dev": "bg-warning",
};

type HeroStageProps = {
  // The flat picture of the islands, drawn on the server.
  illustration: ReactNode;
  labels: readonly HeroLabel[];
  // What the picture shows, for people who cannot see it.
  description: string;
  // The title, text and call to action.
  children: ReactNode;
};

// Shows the flat picture at once, and lets the 3D scene take over from it when the visitor shows
// interest, if the browser can render it and the visitor has not asked for less motion.
export function HeroStage({ illustration, labels, description, children }: HeroStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { hasStarted, isActive } = useDeferredScene(rootRef);
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  // Asked only once the scene is about to start: the question itself costs a WebGL context.
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const showScene = canRender && !prefersStillness && outcome !== "failed";
  const isSceneVisible = showScene && outcome === "ready";

  const handleReady = useCallback(() => {
    setOutcome("ready");
  }, []);
  const handleFail = useCallback(() => {
    setOutcome("failed");
  }, []);

  return (
    <div
      ref={rootRef}
      data-testid="hero"
      data-scene={isSceneVisible ? "ready" : "static"}
      className={heroGrid.root}
    >
      {showScene && (
        <SceneErrorBoundary onError={handleFail}>
          <LazyIslandsScene
            stageRef={stageRef}
            isActive={isActive}
            isVisible={isSceneVisible}
            onReady={handleReady}
            onFail={handleFail}
          />
        </SceneErrorBoundary>
      )}
      <div className={heroGrid.copy}>{children}</div>
      <div ref={stageRef} className={heroGrid.stage} role="img" aria-label={description}>
        <div
          data-testid="hero-illustration"
          className={cn(
            "absolute inset-0",
            isSceneVisible && "opacity-0 transition-opacity duration-700",
          )}
        >
          {illustration}
        </div>
        {labels.map(({ id, title, x, y }) => (
          // A box of no size at the label's point; the label is centred on it.
          <div
            key={id}
            data-direction={id}
            className="absolute flex size-0 items-center justify-center"
            style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
          >
            <span className="flex shrink-0 items-center gap-1.5 rounded-full border bg-card/80 px-2.5 py-1 text-xs font-medium whitespace-nowrap sm:text-sm">
              <span className={cn("size-2 rounded-full", dotColor[id])} />
              {title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
