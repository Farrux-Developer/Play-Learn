"use client";

import { SceneExpand } from "@/components/games/mission/scene-expand";
import dynamic from "next/dynamic";
import { type ReactNode, useMemo, useRef, useState } from "react";
import { CityPicture } from "@/components/games/city/city-picture";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useMediaQuery } from "@/hooks/use-media-query";
import type { CityModel } from "@/lib/games/city/model";
import { labelsOf } from "@/lib/games/city/view";
import { supportsWebGL2 } from "@/lib/webgl";

// Nothing stands in while the chunk loads: the picture underneath is still showing.
const CoderCityScene = dynamic(
  () => import("@/components/three/coder-city-scene").then((mod) => mod.CoderCityScene),
  { ssr: false },
);

type CityViewProps = {
  // Unknown until the plot has been measured once: the empty island shows.
  model: CityModel | undefined;
  hasEffects: boolean;
  orbit: number;
  targets: readonly string[];
  onTarget: (index: number) => void;
  troll?: number;
  // What the live region says the city holds.
  status: string;
  children?: ReactNode;
};

// The city in its box: the picture first, and the 3D scene once the visitor shows interest, if the
// browser can draw it and motion is welcome. The box never changes size; the mission is judged on
// the measured page, never on the scene.
export function CityView({
  model,
  hasEffects,
  orbit,
  targets,
  onTarget,
  troll,
  status,
  children,
}: CityViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { hasStarted, isActive } = useDeferredScene(ref);
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const showScene = canRender && !reducedMotion && outcome !== "failed";
  const isReady = showScene && outcome === "ready";
  const layer = useRef<HTMLDivElement>(null);
  const labels = useMemo(() => (model ? labelsOf(model) : []), [model]);
  const points = useMemo(() => labels.map(({ at }) => at), [labels]);

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={ref}
        data-testid="city"
        data-scene={isReady ? "ready" : "static"}
        data-buildings={model?.buildings.filter((building) => !building.falls).length ?? 0}
        className="relative mx-auto aspect-[16/10] w-full max-w-[calc(160svh-8.8rem)] overflow-hidden rounded-tile border bg-linear-to-b from-sky-top to-sky-horizon"
      >
        {!isReady && <CityPicture model={model} />}
        {showScene && model && (
          <SceneErrorBoundary
            onError={() => {
              setOutcome("failed");
            }}
          >
            <div className="absolute inset-0" aria-hidden="true">
              <CoderCityScene
                model={model}
                frameloop={isActive ? "always" : "demand"}
                hasEffects={hasEffects}
                still={reducedMotion}
                orbit={orbit}
                targets={targets}
                onTarget={onTarget}
                troll={troll}
                labels={{ layer, points }}
                onReady={() => {
                  setOutcome("ready");
                }}
                onFail={() => {
                  setOutcome("failed");
                }}
              />
            </div>
          </SceneErrorBoundary>
        )}
        {isReady && <SceneExpand scene={ref} />}
        <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0">
          {labels.map(({ key, name, left, top }) => (
            <span
              key={key}
              style={{ left: `${String(left)}%`, top: `${String(top)}%` }}
              className="absolute max-w-28 -translate-x-1/2 -translate-y-full truncate rounded-xs border bg-background px-1.5 py-0.5 font-mono text-[0.6875rem] leading-4"
            >
              {name}
            </span>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status" data-testid="city-status">
        {status}
      </p>
      {children}
    </div>
  );
}
