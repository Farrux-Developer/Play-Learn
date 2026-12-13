"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { Lab, type LabProps } from "@/components/games/game-dev/lab";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import { supportsWebGL2 } from "@/lib/webgl";

// Nothing stands in while the chunk loads: the picture underneath is still showing.
const PhysicsLabScene = dynamic(
  () => import("@/components/three/physics-lab-scene").then((mod) => mod.PhysicsLabScene),
  { ssr: false },
);

// The lab in its box: the picture first, and the 3D scene once the visitor shows interest, if the
// browser can draw it and motion is welcome. The box never changes size, and the game is played
// the same either way: the check reads the run, never the scene.
export function LabView({ course, runs, time }: LabProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { hasStarted, isActive } = useDeferredScene(ref);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const showScene = canRender && !reducedMotion && outcome !== "failed";
  const isReady = showScene && outcome === "ready";

  return (
    <div
      ref={ref}
      data-testid="lab"
      data-scene={isReady ? "ready" : "static"}
      data-ending={runs.map((run) => run.ending).join(" ") || undefined}
      className="relative aspect-[16/9] w-full overflow-hidden rounded-tile border bg-muted"
    >
      {!isReady && <Lab course={course} runs={runs} time={time} />}
      {showScene && (
        <SceneErrorBoundary
          onError={() => {
            setOutcome("failed");
          }}
        >
          <div className="absolute inset-0" aria-hidden="true">
            <PhysicsLabScene
              course={course}
              runs={runs}
              time={time}
              frameloop={isActive ? "always" : "demand"}
              onReady={() => {
                setOutcome("ready");
              }}
            />
          </div>
        </SceneErrorBoundary>
      )}
    </div>
  );
}
