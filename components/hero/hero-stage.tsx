"use client";

import { type ReactNode, type RefObject, useCallback, useMemo, useRef, useState } from "react";
import { HeroNames, type HeroNamesFrame } from "@/components/hero/hero-names";
import { arrangementList } from "@/components/hero/hero-frame";
import { LazyIslandsScene } from "@/components/three/lazy-islands-scene";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { Arrangement } from "@/lib/hero/layout";
import type { LandmarkId } from "@/lib/landmarks/tones";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

type HeroStageProps = {
  // The page's <h1> and the line under it.
  title: ReactNode;
  // The flat picture of both arrangements, drawn on the server.
  illustration: ReactNode;
  // Each arrangement's frame and the names placed in it.
  frames: Record<Arrangement, HeroNamesFrame>;
  // What the stage shows, for people who cannot see it: the four names.
  description: string;
  // The one button.
  children: ReactNode;
};

// The island a fine pointer rests on, for the scene (which reads it every frame) and, as
// `data-hovered` on the hero, for the browser tests. Nothing renders again.
function useHovered(rootRef: RefObject<HTMLElement | null>) {
  const hoveredRef = useRef<LandmarkId | null>(null);
  const setHovered = useCallback(
    (id: LandmarkId | null) => {
      hoveredRef.current = id;
      const root = rootRef.current;
      if (!root) return;
      if (id === null) root.removeAttribute("data-hovered");
      else root.setAttribute("data-hovered", id);
    },
    [rootRef],
  );

  return { hoveredRef, setHovered };
}

// The hero (docs/superpowers/specs/2026-12-11-redesign-design.md, section 3): the stage, its names
// and the button. The still shows at once; the 3D scene takes over from it when the visitor shows
// interest, if the browser can render it and the visitor has not asked for less motion, and the
// still fades out under it over 600 ms, in the same pose.
export function HeroStage({ title, illustration, frames, description, children }: HeroStageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { hasStarted, isActive } = useDeferredScene(rootRef);
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  // Asked only once the scene is about to start: the question itself costs a WebGL context.
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const showScene = canRender && !prefersStillness && outcome !== "failed";
  const isSceneVisible = showScene && outcome === "ready";
  const { hoveredRef, setHovered } = useHovered(rootRef);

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
      // As tall as the first screen under the header (65 px: the bar and its hairline), up to 64rem on a very tall one.
      className="flex min-h-[min(calc(100svh-4.25rem),64rem)] flex-col items-center gap-3 pt-3 pb-8 sm:gap-6 sm:pt-6 sm:pb-12"
    >
      {title}
      {children}
      {/* The stage is a size container: each arrangement's frame stands whole and centred in it
          (components/hero/hero-frame.ts), and the scene's camera frames the same box. It cuts
          what reaches past it, in the still and in the scene alike. */}
      <div
        ref={stageRef}
        role="img"
        aria-label={description}
        className="[container-type:size] relative min-h-72 w-full flex-1 overflow-clip"
      >
        <div
          data-testid="hero-illustration"
          className={cn(
            "absolute inset-0",
            // It fades out under the scene; it comes back at once if the scene is lost.
            isSceneVisible && "opacity-0 motion-safe:transition-opacity motion-safe:duration-600",
          )}
        >
          {illustration}
        </div>
        {showScene && (
          <SceneErrorBoundary onError={handleFail}>
            <LazyIslandsScene
              stageRef={stageRef}
              isActive={isActive}
              isVisible={isSceneVisible}
              onReady={handleReady}
              onFail={handleFail}
              hoveredRef={hoveredRef}
            />
          </SceneErrorBoundary>
        )}
        {/* The names' frames are sized in the units of this box. It is absolutely placed, so its
            height is definite: asked of the stage, a stretched flex item, `cqh` came out as 0. */}
        <div className="[container-type:size] pointer-events-none absolute inset-0">
          {arrangementList.map((arrangement) => (
            <HeroNames
              key={arrangement}
              arrangement={arrangement}
              frame={frames[arrangement]}
              onHover={setHovered}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
