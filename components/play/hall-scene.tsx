"use client";

import dynamic from "next/dynamic";
import { type ReactNode, type RefObject, useCallback, useMemo, useRef, useState } from "react";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { usePlaySettingsReady } from "@/hooks/use-play-settings";
import type { IslandSlug } from "@/lib/game/islands";
import type { HallParts } from "@/lib/play/hall";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

const GamePreview = dynamic(() => import("@/components/three/play/game-preview"), { ssr: false });
const SharedIsland = dynamic(() => import("@/components/three/play/shared-island"), {
  ssr: false,
});

type SceneState = {
  isActive: boolean;
  isStill: boolean;
  onReady: () => void;
  onFail: () => void;
};

type HallSceneProps = {
  name: string;
  className?: string;
  // The still picture, which stays without WebGL 2 and after a lost context.
  picture: ReactNode;
  children: (state: SceneState) => ReactNode;
};

// A small 3D scene of the hall over its still picture: it starts like every scene of the site, once
// it is on screen and the visitor has shown interest, and fades in when its first frame is drawn.
function HallScene({ name, className, picture, children }: HallSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { hasStarted, isActive } = useDeferredScene(ref);
  const { isStill } = usePlaySettingsReady();
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const isReady = outcome === "ready";
  const onReady = useCallback(() => {
    setOutcome("ready");
  }, []);
  const onFail = useCallback(() => {
    setOutcome("failed");
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-testid={name}
      data-scene={isReady ? "ready" : "static"}
      className={cn("relative", className)}
    >
      <div
        className={cn(
          "absolute inset-0 motion-safe:transition-opacity motion-safe:duration-300",
          isReady && "opacity-0",
        )}
      >
        {picture}
      </div>
      {canRender && outcome !== "failed" && (
        <div
          className={cn(
            "absolute inset-0 motion-safe:transition-opacity motion-safe:duration-300",
            !isReady && "opacity-0",
          )}
        >
          <SceneErrorBoundary onError={onFail}>
            {children({ isActive, isStill, onReady, onFail })}
          </SceneErrorBoundary>
        </div>
      )}
    </div>
  );
}

type PreviewProps = {
  island: IslandSlug;
  hoveredRef: RefObject<IslandSlug | null>;
  picture: ReactNode;
};

export function PreviewScene({ island, hoveredRef, picture }: PreviewProps) {
  return (
    <HallScene name={`preview-${island}`} className="aspect-4/3 w-full" picture={picture}>
      {(state) => <GamePreview island={island} hoveredRef={hoveredRef} {...state} />}
    </HallScene>
  );
}

export function SharedIslandScene({ parts, picture }: { parts: HallParts; picture: ReactNode }) {
  return (
    <HallScene name="shared-island" className="aspect-4/3 w-full" picture={picture}>
      {({ isStill, onReady, onFail }) => (
        <SharedIsland parts={parts} isStill={isStill} onReady={onReady} onFail={onFail} />
      )}
    </HallScene>
  );
}
