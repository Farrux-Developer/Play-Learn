"use client";

import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { WorldMapPicture } from "@/components/world/world-map-picture";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useWorldLevelStates } from "@/hooks/use-learner";
import type { IslandSlug } from "@/lib/game/islands";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

// Nothing stands in while the chunk loads: the picture underneath is still showing.
const WorldMapScene = dynamic(
  () => import("@/components/three/world-map-scene").then((mod) => mod.WorldMapScene),
  { ssr: false },
);

// The map's scene in its reserved box: the still picture first, and the islands once the visitor
// shows interest, if the browser can draw them. Decoration, hidden from assistive technology:
// the list of levels says the same in words. The box never changes size. The picture takes the
// direction's colours from the `dir-*` class around it, the scene from `direction`.
export function LazyWorldMap({
  levelIds,
  direction,
}: {
  levelIds: readonly string[];
  direction: IslandSlug;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { hasStarted, isActive } = useDeferredScene(ref);
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const states = useWorldLevelStates(levelIds) ?? levelIds.map(() => "open" as const);
  const showScene = canRender && outcome !== "failed";
  const isReady = showScene && outcome === "ready";

  return (
    <div
      ref={ref}
      data-testid="world-map"
      data-scene={isReady ? "ready" : "static"}
      aria-hidden="true"
      className={cn(
        cardVariants({ padding: "none" }),
        "relative aspect-[2/1] w-full overflow-hidden",
      )}
    >
      {!isReady && (
        <div className="absolute inset-0">
          <WorldMapPicture states={states} />
        </div>
      )}
      {showScene && (
        <SceneErrorBoundary
          onError={() => {
            setOutcome("failed");
          }}
        >
          <div className="absolute inset-0">
            <WorldMapScene
              states={states}
              direction={direction}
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
