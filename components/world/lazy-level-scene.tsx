"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { LevelPicture } from "@/components/world/level-picture";
import type { LevelScene as Layout } from "@/content/world-schema";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import type { IslandSlug } from "@/lib/game/islands";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";
import type { SceneState } from "@/lib/world/scene-state";

// Nothing stands in while the chunk loads: the picture underneath is still showing.
const LevelScene = dynamic(
  () => import("@/components/three/level-scene").then((mod) => mod.LevelScene),
  { ssr: false },
);

// The level's scene in its reserved box: the still picture first, and the diorama once the
// visitor shows interest, if the browser can draw it. The box never changes size. The picture takes
// the direction's colours from the `dir-*` class around it, the scene from `direction`.
export function LazyLevelScene({
  layout,
  state,
  direction,
}: {
  layout: Layout;
  state: SceneState;
  direction: IslandSlug;
}) {
  const t = useTranslations("World");
  const ref = useRef<HTMLDivElement>(null);
  const { hasStarted, isActive } = useDeferredScene(ref);
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const showScene = canRender && outcome !== "failed";
  const isReady = showScene && outcome === "ready";

  return (
    <div
      ref={ref}
      data-testid="level-scene"
      data-scene={isReady ? "ready" : "static"}
      role="img"
      aria-label={t("scene")}
      className={cn(
        cardVariants({ padding: "none" }),
        "relative aspect-[4/3] w-full overflow-hidden",
      )}
    >
      {!isReady && (
        <div className="absolute inset-0">
          <LevelPicture layout={layout} />
        </div>
      )}
      {showScene && (
        <SceneErrorBoundary
          onError={() => {
            setOutcome("failed");
          }}
        >
          <div className="absolute inset-0">
            <LevelScene
              layout={layout}
              state={state}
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
