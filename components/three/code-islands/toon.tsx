"use client";

import { type RefObject, createContext, use, useEffect, useMemo } from "react";
import {
  Color,
  DataTexture,
  MeshToonMaterial,
  NearestFilter,
  RedFormat,
  type Texture,
  type WebGLProgramParametersWithUniforms,
} from "three";
import { useLook } from "@/components/three/atmosphere";
import { glowAt } from "@/lib/theme/atmosphere";

// The ramp of the toon shading: four flat steps from shade to light, made in code, so there is no
// texture to download or compress.
const RAMP = new Uint8Array([70, 140, 205, 255]);
// By day the course's colours are mixed this far toward white: under the low golden sun the
// biomes' night colours would read as mud against the pale sky.
const DAY_TINT = 0.3;
const WHITE = new Color("#ffffff");

export function useToonRamp(): Texture {
  const ramp = useMemo(() => {
    const texture = new DataTexture(RAMP, RAMP.length, 1, RedFormat);
    texture.minFilter = NearestFilter;
    texture.magFilter = NearestFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;

    return texture;
  }, []);

  useEffect(
    () => () => {
      ramp.dispose();
    },
    [ramp],
  );

  return ramp;
}

// The ramp and the day reach every toon material of the scene through this.
type ToonWorld = { ramp: Texture; dayRef: RefObject<number> };

export const ToonContext = createContext<ToonWorld | null>(null);

function useToonWorld(): ToonWorld {
  const world = use(ToonContext);
  if (!world) throw new Error("A toon material needs a ToonContext above it.");

  return world;
}

type Rim = { color: Color; strength: { value: number } };

// A toon material with a rim of light along its silhouette: a few lines added to three's own
// toon shader, so lights, fog and the ramp work as usual.
// `dim` multiplies the light the surface sends out: the lobby's carousel darkens the islands at
// its sides with it, all of an island's materials sharing one uniform.
function createToon(
  ramp: Texture,
  rimStrength: number,
  flatShading: boolean,
  dim: { value: number },
): { material: MeshToonMaterial; rim: Rim } {
  const material = new MeshToonMaterial({ gradientMap: ramp });
  // MeshToonMaterial has no `flatShading`, but its shaders honour the define that sets.
  if (flatShading) material.defines = { FLAT_SHADED: "" };
  const rim: Rim = { color: new Color("#ffffff"), strength: { value: rimStrength } };
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.rimColor = { value: rim.color };
    shader.uniforms.rimStrength = rim.strength;
    shader.uniforms.toonDim = dim;
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform vec3 rimColor;\nuniform float rimStrength;\nuniform float toonDim;",
      )
      .replace(
        "#include <opaque_fragment>",
        [
          "float rimFacing = 1.0 - saturate(dot(normalize(vViewPosition), normal));",
          "outgoingLight += rimColor * rimStrength * smoothstep(0.55, 1.0, rimFacing);",
          "outgoingLight *= toonDim;",
          "#include <opaque_fragment>",
        ].join("\n"),
      );
  };
  material.customProgramCacheKey = () => (flatShading ? "toon-rim-flat" : "toon-rim");

  return { material, rim };
}

// Three.js objects change in place, each frame; this is where a toon material takes the day.
function shade(
  material: MeshToonMaterial,
  pair: { night: Color; day: Color },
  day: number,
  glow: number,
) {
  material.color.lerpColors(pair.night, pair.day, day);
  material.emissiveIntensity = glow;
}

type ToonProps = {
  color: string;
  // A colour it gives off, and how strongly at night (by day the scene's glow is softer).
  emissive?: string;
  glow?: number;
  rim?: number;
  flatShading?: boolean;
  // Shared by the materials of one carousel island; 1, full light, when not given.
  dim?: { value: number };
};

// A toon material whose colour follows the day in place. A part that animates its glow takes the
// material from here and sets `emissiveIntensity` itself, after the day's look is applied.
export function useToon({
  color,
  emissive,
  glow = 0,
  rim = 0.35,
  flatShading = false,
  dim,
}: ToonProps): MeshToonMaterial {
  const { ramp, dayRef } = useToonWorld();
  const { material, rim: rimLight } = useMemo(
    () => createToon(ramp, rim, flatShading, dim ?? { value: 1 }),
    [ramp, rim, flatShading, dim],
  );
  const pair = useMemo(
    () => ({ night: new Color(color), day: new Color(color).lerp(WHITE, DAY_TINT) }),
    [color],
  );

  useEffect(() => {
    material.emissive.set(emissive ?? "#000000");
  }, [material, emissive]);

  // A new colour or glow shows at once, not at the next change of the day.
  useEffect(() => {
    shade(material, pair, dayRef.current, glow * glowAt(dayRef.current));
  }, [material, pair, glow, dayRef]);

  useEffect(
    () => () => {
      material.dispose();
    },
    [material],
  );

  useLook(dayRef, (look, day) => {
    shade(material, pair, day, glow * look.glow);
    rimLight.color.set(look.sun.color);
  });

  return material;
}
