"use client";

import { useFrame, useThree } from "@react-three/fiber";
import {
  BlendFunction,
  DepthOfFieldEffect,
  EffectComposer,
  EffectPass,
  NoiseEffect,
  type Pass,
  RenderPass,
  ToneMappingEffect,
  ToneMappingMode,
} from "postprocessing";
import { useEffect, useMemo, useState } from "react";
import { HalfFloatType, NoToneMapping, Vector3 } from "three";
import { assign } from "@/components/three/code-islands/mutate";
import { useEngine } from "@/components/three/play/engine";
import type { RenderPlan } from "@/lib/play/settings";

const GRAIN = 0.05;
const SAMPLES = 4;

type PlayEffectsProps = {
  plan: Pick<RenderPlan, "occlusion" | "lens" | "antialias">;
};

// The engine's picture: the scene in linear light, then ambient occlusion, a slight depth of field
// round the character, the filmic curve (ACES) and a little grain, in that order. No bloom. What a
// quality leaves out is not in the chain at all.
export function PlayEffects({ plan: { occlusion, lens, antialias } }: PlayEffectsProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const dpr = useThree((state) => state.viewport.dpr);
  const invalidate = useThree((state) => state.invalidate);
  const { actor } = useEngine();
  const [shade, setShade] = useState<{ kind: string; pass: Pass }>();

  useEffect(() => {
    if (occlusion === "none") return;
    let isGone = false;
    let pass: Pass | undefined;
    import("@/components/three/play/occlusion").then(
      (module) => {
        if (isGone) return;
        pass = module.occlusionPass(scene, camera, occlusion === "half");
        setShade({ kind: occlusion, pass });
        invalidate();
      },
      () => {
        // The picture is whole without it.
      },
    );

    return () => {
      isGone = true;
      pass?.dispose();
    };
  }, [occlusion, scene, camera, invalidate]);

  const shadePass = shade?.kind === occlusion ? shade.pass : undefined;
  const composer = useMemo(() => {
    const chain = new EffectComposer(gl, {
      frameBufferType: HalfFloatType,
      multisampling: antialias ? SAMPLES : 0,
    });
    chain.addPass(new RenderPass(scene, camera));
    if (shadePass) chain.addPass(shadePass);
    const filmic = new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC });
    if (lens) {
      const depth = new DepthOfFieldEffect(camera, {
        // World units: sharp for some metres round the character, then a slight softness.
        focusDistance: 7,
        focusRange: 12,
        bokehScale: 1.6,
        resolutionScale: 0.5,
      });
      depth.target = new Vector3();
      const grain = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false });
      grain.blendMode.opacity.value = GRAIN;
      chain.addPass(new EffectPass(camera, depth, filmic, grain));

      return { chain, focus: depth.target };
    }
    chain.addPass(new EffectPass(camera, filmic));

    return { chain, focus: undefined };
  }, [gl, scene, camera, lens, antialias, shadePass]);

  useEffect(() => {
    const before = gl.toneMapping;
    assign(gl, { toneMapping: NoToneMapping });
    invalidate();

    return () => {
      assign(gl, { toneMapping: before });
      // The occlusion pass is made and freed by its own effect.
      if (shadePass) composer.chain.removePass(shadePass);
      composer.chain.dispose();
    };
  }, [gl, composer, shadePass, invalidate]);

  useEffect(() => {
    composer.chain.setSize(size.width, size.height);
  }, [composer, size, dpr]);

  // A priority above zero: the canvas leaves the drawing to this.
  useFrame((_, delta) => {
    composer.focus?.copy(actor.position);
    composer.chain.render(delta);
  }, 1);

  return null;
}
