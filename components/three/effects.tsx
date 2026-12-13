"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  BloomEffect,
  type Effect,
  EffectComposer,
  EffectPass,
  RenderPass,
  TiltShiftEffect,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { useEffect, useMemo } from "react";
import { HalfFloatType, NoToneMapping } from "three";
import { assign } from "@/components/three/code-islands/mutate";
import { BLOOM_THRESHOLD } from "@/lib/scene-kit/look";

export type SceneEffectsProps = {
  // The bloom's luminance threshold: only what is brighter blooms. Never below BLOOM_THRESHOLD
  // (0.9), so that only the lanterns' hearts glow, never a lit wall.
  threshold?: number;
  // How strongly what passes the threshold spills light.
  intensity?: number;
  // Coder City's tilt-shift: the top and the bottom of the picture blur, so the city reads as a
  // model. The other games leave it off, and look different for it.
  tiltShift?: boolean;
};

// The games' effects, in one pass: the bloom of the diegetic lanterns (windows, lamps, nodes, the
// portal), Coder City's tilt-shift, and the tone mapping, which moves from the renderer into the
// chain. A chunk of its own (components/three/kit/lazy-effects.tsx loads it), fetched only when a
// game's effects are on: a fine pointer, the effects switch, and no decline of the frame rate
// (docs/superpowers/specs/2026-12-11-redesign-design.md, section 5, "Effects").
export function SceneEffects({
  threshold = BLOOM_THRESHOLD,
  intensity = 1.2,
  tiltShift = false,
}: SceneEffectsProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const composer = useMemo(() => {
    const effects: Effect[] = [
      new BloomEffect({
        mipmapBlur: true,
        luminanceThreshold: Math.max(BLOOM_THRESHOLD, threshold),
        luminanceSmoothing: 0.2,
        intensity,
        radius: 0.65,
      }),
    ];
    if (tiltShift)
      effects.push(new TiltShiftEffect({ offset: 0.05, focusArea: 0.55, feather: 0.35 }));
    effects.push(new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }));

    const chain = new EffectComposer(gl, { frameBufferType: HalfFloatType });
    chain.addPass(new RenderPass(scene, camera));
    chain.addPass(new EffectPass(camera, ...effects));

    return chain;
  }, [gl, scene, camera, threshold, intensity, tiltShift]);

  useEffect(() => {
    const before = gl.toneMapping;
    assign(gl, { toneMapping: NoToneMapping });

    return () => {
      assign(gl, { toneMapping: before });
      composer.dispose();
    };
  }, [gl, composer]);

  useEffect(() => {
    composer.setSize(size.width, size.height);
  }, [composer, size, dpr]);

  // A priority above zero: the canvas leaves the drawing to this.
  useFrame((_, delta) => {
    composer.render(delta);
  }, 1);

  return null;
}
