"use client";

import dynamic from "next/dynamic";

// Pulses over the CSS carousel while the scene is on its way, without moving anything.
function SceneSkeleton() {
  return (
    <div
      data-testid="scene-skeleton"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-1 animate-pulse bg-foreground/5"
    />
  );
}

// Three.js, the postprocessing and the carousel scene live in chunks of their own, fetched when
// the scene starts.
export const LazyCarouselScene = dynamic(
  () => import("@/components/three/carousel-scene").then((mod) => mod.CarouselScene),
  { ssr: false, loading: SceneSkeleton },
);
