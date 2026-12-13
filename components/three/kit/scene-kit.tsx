"use client";

import { type ReactNode, type RefObject, createContext, use, useEffect, useMemo } from "react";
import { DataTexture, NearestFilter, RedFormat, type Texture } from "three";
import { useLook } from "@/components/three/atmosphere";
import { assign } from "@/components/three/code-islands/mutate";
import { lanternGlowAt, toonRampPixels, toonTintAt } from "@/lib/scene-kit/look";

// What every material of the kit shares within one scene: the toon ramp, and two uniforms that
// follow the day, so the day changes one number per scene and not one per material.
export type Kit = {
  ramp: Texture;
  // How far the toon colours are mixed toward white (lib/scene-kit/look.ts, toonTintAt).
  tint: { value: number };
  // What the lanterns' light is multiplied by (lanternGlowAt).
  glow: { value: number };
};

const KitContext = createContext<Kit | null>(null);

export function useKit(): Kit {
  const kit = use(KitContext);
  if (!kit) throw new Error("A material of the scene kit needs a <SceneKit> above it.");

  return kit;
}

function createRamp(): DataTexture {
  const pixels = toonRampPixels();
  const texture = new DataTexture(pixels, pixels.length, 1, RedFormat);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.generateMipmaps = false;
  // A row of three bytes: the default alignment of four would read past it.
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;

  return texture;
}

// The games' shared look, inside a Canvas: every useToon and useLantern below it takes the one
// three-step ramp and follows the day that <DayEasing> moves in `dayRef`. Make it the parent of
// the scene's meshes, next to <DayEasing> and <SceneLights>.
export function SceneKit({ dayRef, children }: { dayRef: RefObject<number>; children: ReactNode }) {
  const ramp = useMemo(() => createRamp(), []);
  // Set from the day on the first frame (useLook), before anything is drawn.
  const tint = useMemo(() => ({ value: 0 }), []);
  const glow = useMemo(() => ({ value: 0 }), []);
  const kit = useMemo<Kit>(() => ({ ramp, tint, glow }), [ramp, tint, glow]);

  useEffect(
    () => () => {
      ramp.dispose();
    },
    [ramp],
  );

  useLook(dayRef, (_, day) => {
    assign(tint, { value: toonTintAt(day) });
    assign(glow, { value: lanternGlowAt(day) });
  });

  return <KitContext value={kit}>{children}</KitContext>;
}
