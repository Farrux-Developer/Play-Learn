"use client";

import dynamic from "next/dynamic";

// Pulses faintly over the still while the scene is on its way, without moving anything. Like the
// canvas, it covers the hero, whose root is positioned.
function SceneSkeleton() {
  return (
    <div
      data-testid="scene-skeleton"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-1 bg-foreground/5 motion-safe:animate-pulse"
    />
  );
}

// Three.js and the hero scene live in chunks of their own, fetched when the scene starts.
export const LazyIslandsScene = dynamic(
  () => import("@/components/three/islands-scene").then((mod) => mod.IslandsScene),
  { ssr: false, loading: SceneSkeleton },
);
