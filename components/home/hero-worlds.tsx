"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { LazyHomeWorldsScene } from "@/components/three/lazy-home-worlds-scene";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

// The hero's stage: the four worlds as 3D islands, turning on the gilt ring among dust and stars
// (components/three/home-worlds-scene.tsx). Nothing of Three.js loads with the page: the scene
// starts by the scene start rule (hooks/use-deferred-scene.ts), and fades in once its four islands
// are built. Until then, and for good without WebGL 2, under reduced motion or after a failure,
// the panorama behind the hero is the picture, and the four glowing orbs hold the islands' places.
export function HeroWorlds({ description }: { description: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersStillness = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { hasStarted, isActive } = useDeferredScene(stageRef);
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
      ref={stageRef}
      role="img"
      aria-label={description}
      data-scene={isSceneVisible ? "ready" : "static"}
      className="hero-stage relative aspect-[4/5] w-full max-w-xl justify-self-center sm:aspect-square lg:aspect-[5/6]"
    >
      {/* Four orbs in the worlds' colours where the islands will stand: the stage is never empty. */}
      <div
        aria-hidden="true"
        className={cn(
          "absolute inset-0",
          isSceneVisible && "opacity-0 motion-safe:transition-opacity motion-safe:duration-700",
        )}
      >
        <span className="hero-orb top-[22%] left-[26%] dir-web" />
        <span className="hero-orb top-[22%] left-[74%] dir-ai" />
        <span className="hero-orb top-[62%] left-[24%] dir-backend" />
        <span className="hero-orb top-[62%] left-[76%] dir-game-dev" />
      </div>
      {showScene && (
        <SceneErrorBoundary onError={handleFail}>
          <LazyHomeWorldsScene
            stageRef={stageRef}
            isActive={isActive}
            isVisible={isSceneVisible}
            onReady={handleReady}
            onFail={handleFail}
          />
        </SceneErrorBoundary>
      )}
    </div>
  );
}
