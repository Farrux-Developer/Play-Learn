"use client";

import dynamic from "next/dynamic";
import { heroGrid } from "@/components/hero/hero-grid";
import { cn } from "@/lib/utils";

// Pulses over the illustration while the scene is on its way, without moving anything.
function SceneSkeleton() {
  return (
    <div
      data-testid="scene-skeleton"
      aria-hidden="true"
      className={cn(
        heroGrid.stage,
        "pointer-events-none z-1 animate-pulse rounded-3xl bg-foreground/5",
      )}
    />
  );
}

// Three.js and the hero scene live in chunks of their own, fetched when the scene starts.
export const LazyIslandsScene = dynamic(
  () => import("@/components/three/islands-scene").then((mod) => mod.IslandsScene),
  { ssr: false, loading: SceneSkeleton },
);
