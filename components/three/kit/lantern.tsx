"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { MeshBasicMaterial, type WebGLProgramParametersWithUniforms } from "three";
import { useKit } from "@/components/three/kit/scene-kit";
import { LANTERN } from "@/lib/scene-kit/look";

type LanternOptions = {
  // The paper's colour; marigold by default. With instance colours (status lamps) leave it white.
  color?: string;
  // A multiple of the kit's lantern light, for a lamp that should burn brighter or dimmer.
  brightness?: number;
  // The light at the silhouette, as a part of the heart's (LANTERN.edge).
  edge?: number;
};

// MeshBasicMaterial, unlit and outside the tone mapping, with a few lines added to its shaders: the
// light is the kit's lantern glow (bright at night, dim by day), and it is strongest where the
// surface faces the eye and falls to `edge` at the silhouette, as paper lit from inside does.
// Instancing, instance colours and fog work as usual. An orthographic camera looks along -z
// everywhere, as three's own shaders assume.
function createLantern(glow: { value: number }, edge: number): MeshBasicMaterial {
  const material = new MeshBasicMaterial({ toneMapped: false });
  const rim = { value: edge };
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.kitLanternGlow = glow;
    shader.uniforms.kitLanternEdge = rim;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vLanternNormal;\nvarying vec3 vLanternView;",
      )
      .replace(
        "#include <begin_vertex>",
        [
          // The basic material computes a normal only for an environment map or skinning.
          "#if !defined( USE_ENVMAP ) && !defined( USE_SKINNING )",
          "#include <beginnormal_vertex>",
          "#include <defaultnormal_vertex>",
          "#endif",
          "vLanternNormal = normalize( transformedNormal );",
          "#include <begin_vertex>",
        ].join("\n"),
      )
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvLanternView = - mvPosition.xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        [
          "#include <common>",
          "uniform float kitLanternGlow;",
          "uniform float kitLanternEdge;",
          "varying vec3 vLanternNormal;",
          "varying vec3 vLanternView;",
        ].join("\n"),
      )
      .replace(
        "#include <opaque_fragment>",
        [
          "vec3 lanternEye = isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vLanternView );",
          "float lanternFacing = abs( dot( normalize( vLanternNormal ), lanternEye ) );",
          "outgoingLight *= kitLanternGlow * mix( kitLanternEdge, 1.0, lanternFacing );",
          "#include <opaque_fragment>",
        ].join("\n"),
      );
  };
  material.customProgramCacheKey = () => "kit-lantern";

  return material;
}

// A diegetic light of the lantern-lit miniature (docs/superpowers/specs/2026-12-11-redesign-
// design.md, section 5): a paper lantern, a window, a status lamp, a node, never a neon tube. At
// night its heart is bright enough for the shared bloom (threshold 0.9) to catch; by day it dims
// below it. Needs a <SceneKit> above it. Pass it as a mesh's `material`, or as an InstancedMesh's
// second argument.
export function useLantern({
  color = LANTERN.paper,
  brightness = 1,
  edge = LANTERN.edge,
}: LanternOptions = {}): MeshBasicMaterial {
  const { glow } = useKit();
  const invalidate = useThree((state) => state.invalidate);
  const material = useMemo(() => createLantern(glow, edge), [glow, edge]);

  useEffect(() => {
    material.color.set(color).multiplyScalar(brightness);
    invalidate();
  }, [material, color, brightness, invalidate]);

  useEffect(
    () => () => {
      material.dispose();
    },
    [material],
  );

  return material;
}
