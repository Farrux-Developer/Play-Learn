"use client";

import { Suspense, lazy } from "react";
import type { SceneEffectsProps } from "@/components/three/effects";

// The games' shared effects (components/three/effects.tsx) as a lazy chunk: postprocessing is
// fetched only when a scene renders this, never with the scene itself. Render it inside the
// Canvas, and only while the effects are on; until the chunk arrives the scene draws as usual.
const SceneEffects = lazy(() =>
  import("@/components/three/effects").then((mod) => ({ default: mod.SceneEffects })),
);

export function LazyEffects(props: SceneEffectsProps) {
  return (
    <Suspense fallback={null}>
      <SceneEffects {...props} />
    </Suspense>
  );
}
