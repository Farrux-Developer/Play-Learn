"use client";

import dynamic from "next/dynamic";
import {
  type PointerEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Spin } from "@/components/three/play/shared-island";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { usePlaySettingsReady } from "@/hooks/use-play-settings";
import type { IslandSlug } from "@/lib/game/islands";
import type { HallParts } from "@/lib/play/hall";
import type { HallShares } from "@/lib/play/town";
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
  enabled?: boolean;
  // The still picture, which stays without WebGL 2 and after a lost context.
  picture: ReactNode;
  children: (state: SceneState) => ReactNode;
};

// A small 3D scene of the hall over its still picture. Card previews run only while engaged.
function HallScene({ name, className, enabled, picture, children }: HallSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { hasStarted, isActive } = useDeferredScene(ref, enabled);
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
  isEngaged: boolean;
  hoveredRef: RefObject<IslandSlug | null>;
  picture: ReactNode;
};

export function PreviewScene({ island, isEngaged, hoveredRef, picture }: PreviewProps) {
  return (
    <HallScene
      name={`preview-${island}`}
      className="aspect-4/3 w-full"
      enabled={isEngaged}
      picture={picture}
    >
      {(state) => <GamePreview island={island} hoveredRef={hoveredRef} {...state} />}
    </HallScene>
  );
}

// Radians the island turns for a pixel of drag.
const DRAG = 0.008;

type SharedIslandSceneProps = {
  parts: HallParts;
  shares: HallShares;
  hasTree: boolean;
  picture: ReactNode;
};

// The shared island, which turns by itself and follows a drag; a page still scrolls under a finger
// that moves up or down.
export function SharedIslandScene({ parts, shares, hasTree, picture }: SharedIslandSceneProps) {
  const spinRef = useRef<Spin>({ angle: -0.35, speed: 0, isHeld: false });
  const held = useRef({ x: 0, at: 0 });
  const release = () => {
    spinRef.current.isHeld = false;
  };

  return (
    <div
      data-cursor-object
      className="cursor-grab touch-pan-y active:cursor-grabbing"
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        held.current = { x: event.clientX, at: event.timeStamp };
        spinRef.current.isHeld = true;
        spinRef.current.speed = 0;
      }}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        const spin = spinRef.current;
        if (!spin.isHeld) return;
        const turn = (event.clientX - held.current.x) * DRAG;
        const seconds = Math.max(0.008, (event.timeStamp - held.current.at) / 1000);
        spin.angle += turn;
        spin.speed = Math.max(-4, Math.min(4, turn / seconds));
        held.current = { x: event.clientX, at: event.timeStamp };
      }}
      onPointerUp={release}
      onPointerCancel={release}
    >
      <HallScene name="shared-island" className="aspect-4/3 w-full" picture={picture}>
        {(state) => (
          <SharedIsland
            parts={parts}
            shares={shares}
            hasTree={hasTree}
            spinRef={spinRef}
            {...state}
          />
        )}
      </HallScene>
    </div>
  );
}
