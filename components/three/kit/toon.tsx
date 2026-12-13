"use client";

import { useThree } from "@react-three/fiber";
import { useEffect, useMemo } from "react";
import { MeshToonMaterial, type Texture, type WebGLProgramParametersWithUniforms } from "three";
import { useKit } from "@/components/three/kit/scene-kit";

type ToonOptions = {
  // The material's colour; with vertex colours it multiplies them, so leave it white.
  color?: string;
  // Paint from the geometry's `color` attribute: the islands' strata and the ambient occlusion
  // baked into them. An InstancedMesh's instance colours tint the material either way.
  vertexColors?: boolean;
  // One normal per face, for the low-poly facets.
  flatShading?: boolean;
};

// MeshToonMaterial with the kit's ramp, and a few lines added to its shader that mix the colour
// toward white by the kit's day tint, after the vertex colours, so lights, fog, instancing and the
// ramp work as usual.
function createToon(
  ramp: Texture,
  tint: { value: number },
  vertexColors: boolean,
  flatShading: boolean,
): MeshToonMaterial {
  const material = new MeshToonMaterial({ gradientMap: ramp, vertexColors });
  // MeshToonMaterial has no `flatShading`, but its shaders honour the define that sets.
  if (flatShading) material.defines = { FLAT_SHADED: "" };
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.kitTint = tint;
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform float kitTint;")
      .replace(
        "#include <color_fragment>",
        [
          "#include <color_fragment>",
          "diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0 ), kitTint );",
        ].join("\n"),
      );
  };
  material.customProgramCacheKey = () => "kit-toon";

  return material;
}

// A toon material of the lantern-lit miniature (docs/superpowers/specs/2026-12-11-redesign-
// design.md, section 5): the shared three-step ramp, a palette colour or vertex colours, and the
// day's tint, which follows the theme with no work per material. Needs a <SceneKit> above it.
// Pass it as a mesh's `material`, or as an InstancedMesh's second argument.
export function useToon({
  color = "#ffffff",
  vertexColors = false,
  flatShading = false,
}: ToonOptions = {}): MeshToonMaterial {
  const { ramp, tint } = useKit();
  const invalidate = useThree((state) => state.invalidate);
  const material = useMemo(
    () => createToon(ramp, tint, vertexColors, flatShading),
    [ramp, tint, vertexColors, flatShading],
  );

  useEffect(() => {
    material.color.set(color);
    invalidate();
  }, [material, color, invalidate]);

  useEffect(
    () => () => {
      material.dispose();
    },
    [material],
  );

  return material;
}
