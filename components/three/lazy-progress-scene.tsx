"use client";

import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useMemo, useRef, useState } from "react";
import { cardVariants } from "@/components/card";
import { CrystalIllustration } from "@/components/crystal-illustration";
import { SceneErrorBoundary } from "@/components/three/scene-error-boundary";
import { useDeferredScene } from "@/hooks/use-deferred-scene";
import { useCrystalGrowth } from "@/hooks/use-learner";
import { cn } from "@/lib/utils";
import { supportsWebGL2 } from "@/lib/webgl";

// Nothing stands in while the chunk loads: the picture underneath is still showing.
const ProgressScene = dynamic(
  () => import("@/components/three/progress-scene").then((mod) => mod.ProgressScene),
  { ssr: false },
);

// The crystal of the learner's experience. `courseXp` is all the XP the course can give.
export function LazyProgressScene({ courseXp }: { courseXp: number }) {
  const t = useTranslations("Progress");
  const ref = useRef<HTMLDivElement>(null);
  const { hasStarted, isActive } = useDeferredScene(ref);
  const growth = useCrystalGrowth(courseXp);
  const [outcome, setOutcome] = useState<"pending" | "ready" | "failed">("pending");
  const canRender = useMemo(() => hasStarted && supportsWebGL2(), [hasStarted]);
  const showScene = canRender && outcome !== "failed";

  return (
    // Neither the picture nor the scene is in the flow, so the card keeps its height when one
    // gives way to the other, and beside the progress summary it can be as tall as that card.
    <div
      ref={ref}
      className={cn(cardVariants({ padding: "none" }), "relative min-h-80 overflow-hidden")}
      role="img"
      aria-label={t("crystal")}
    >
      {!(showScene && outcome === "ready") && (
        <div className="absolute inset-0">
          <CrystalIllustration progress={growth} />
        </div>
      )}
      {showScene && (
        <SceneErrorBoundary
          onError={() => {
            setOutcome("failed");
          }}
        >
          <div className="absolute inset-0">
            <ProgressScene
              progress={growth}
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
