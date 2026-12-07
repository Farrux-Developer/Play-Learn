"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  BloomEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { useEffect, useMemo } from "react";
import { HalfFloatType, NoToneMapping } from "three";
import { assign } from "@/components/three/code-islands/mutate";

// Bloom: what is brighter than white (the eyes, the crystals, the modules, the open portal, the
// fireflies) spills soft light around it. While it is mounted it draws the frame in place of the
// canvas, and tone mapping moves from the renderer into the chain, so the colours match the frame
// without it.
export function Bloom() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);

  const composer = useMemo(() => {
    const chain = new EffectComposer(gl, { frameBufferType: HalfFloatType });
    chain.addPass(new RenderPass(scene, camera));
    chain.addPass(
      new EffectPass(
        camera,
        new BloomEffect({
          mipmapBlur: true,
          luminanceThreshold: 0.9,
          luminanceSmoothing: 0.2,
          intensity: 1.1,
          radius: 0.7,
        }),
        new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
      ),
    );

    return chain;
  }, [gl, scene, camera]);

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
