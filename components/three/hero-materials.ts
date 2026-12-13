// The hero's materials. The landmarks, the rete and the moving parts are toon-shaded with the scene
// kit's three-step ramp and day tint (components/three/kit/), on vertex colours; a few lines added
// to three's own toon shader brighten wood trim on hover, light the lamps at night and light the
// lanterns as their motion says. The girih disc
// and the shadow discs are small shaders of their own: a pattern and a radial fall-off, with no
// texture and no blur.
import {
  Color,
  DoubleSide,
  MeshToonMaterial,
  ShaderMaterial,
  type WebGLProgramParametersWithUniforms,
} from "three";
import type { Kit } from "@/components/three/kit/scene-kit";
import { palette } from "@/lib/design-tokens";
import { HERO_LANTERN } from "@/lib/hero/view";
import { RETE, SHADOW_INK } from "@/lib/hero/rete";

export type Uniform = { value: number };

type LandmarkMaterialOptions = {
  // How much the wood trim (the geometry's `trim` attribute) brightens: 0 at rest. With it, the
  // geometry carries its marks (landmarkGeometry's `marks`), and its lamps (`lamp`) glow too.
  trim?: Uniform;
  // The part is a lantern: its copies glow by their `glowLevel` attribute.
  lantern?: boolean;
};

export function createLandmarkMaterial(
  kit: Kit,
  { trim, lantern = false }: LandmarkMaterialOptions = {},
): MeshToonMaterial {
  const material = new MeshToonMaterial({ gradientMap: kit.ramp, vertexColors: true });
  const defines: Record<string, string> = {};
  if (trim) defines.HERO_MARKS = "";
  if (lantern) defines.HERO_LANTERN = "";
  material.defines = defines;
  const strength: Uniform = { value: HERO_LANTERN.strength };
  const unlit: Uniform = { value: HERO_LANTERN.unlit };

  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.kitTint = kit.tint;
    shader.uniforms.kitGlow = kit.glow;
    shader.uniforms.heroTrim = trim ?? { value: 0 };
    shader.uniforms.heroLanternStrength = strength;
    shader.uniforms.heroLanternUnlit = unlit;
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        [
          "#include <common>",
          "#ifdef HERO_MARKS",
          "attribute float trim;",
          "attribute float lamp;",
          "varying float vHeroTrim;",
          "varying float vHeroLamp;",
          "#endif",
          "#ifdef HERO_LANTERN",
          "attribute float glowLevel;",
          "varying float vHeroGlow;",
          "#endif",
        ].join("\n"),
      )
      .replace(
        "#include <color_vertex>",
        [
          "#include <color_vertex>",
          "#ifdef HERO_MARKS",
          "vHeroTrim = trim;",
          "vHeroLamp = lamp;",
          "#endif",
          "#ifdef HERO_LANTERN",
          "vHeroGlow = glowLevel;",
          "#endif",
        ].join("\n"),
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        [
          "#include <common>",
          "uniform float kitTint;",
          "uniform float kitGlow;",
          "uniform float heroTrim;",
          "uniform float heroLanternStrength;",
          "uniform float heroLanternUnlit;",
          "#ifdef HERO_MARKS",
          "varying float vHeroTrim;",
          "varying float vHeroLamp;",
          "#endif",
          "#ifdef HERO_LANTERN",
          "varying float vHeroGlow;",
          "#endif",
        ].join("\n"),
      )
      .replace(
        "#include <color_fragment>",
        [
          "#include <color_fragment>",
          // The day's tint toward white, as the kit's toon has it.
          "diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 1.0 ), kitTint );",
          "#ifdef HERO_LANTERN",
          "diffuseColor.rgb *= mix( heroLanternUnlit, 1.0, vHeroGlow );",
          "#endif",
        ].join("\n"),
      )
      .replace(
        "#include <emissivemap_fragment>",
        [
          "#include <emissivemap_fragment>",
          "#ifdef HERO_MARKS",
          "totalEmissiveRadiance += diffuseColor.rgb * vHeroTrim * heroTrim;",
          // A lamp is a lantern that never goes out: at full glow, whatever the time.
          "totalEmissiveRadiance += diffuseColor.rgb * vHeroLamp * heroLanternStrength * kitGlow;",
          "#endif",
          "#ifdef HERO_LANTERN",
          "totalEmissiveRadiance += diffuseColor.rgb * vHeroGlow * heroLanternStrength * kitGlow;",
          "#endif",
        ].join("\n"),
      );
  };
  material.customProgramCacheKey = () =>
    `hero-toon${trim ? "-marks" : ""}${lantern ? "-lantern" : ""}`;

  return material;
}

const girihVertex = /* glsl */ `
  varying vec2 vPlan;
  void main() {
    vPlan = position.xz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
  }
`;

// A khatam lattice: in each cell an eight-pointed star, two squares turned 45° apart, its points
// joined to the next cell's by short bars. Lines are a constant width on screen (fwidth), so the
// pattern stays crisp at every size; it fades out toward the disc's rim.
const girihFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uRadius;
  uniform float uCell;
  uniform float uFloor;
  uniform float uFade;
  varying vec2 vPlan;
  float stroke( float distance ) {
    float width = fwidth( distance ) * 1.2;
    return 1.0 - smoothstep( width * 0.5, width * 1.5, abs( distance ) );
  }
  void main() {
    vec2 cell = fract( vPlan / uCell ) - 0.5;
    vec2 a = abs( cell );
    float square = max( a.x, a.y );
    float diamond = ( a.x + a.y ) * 0.70710678;
    float star = stroke( min( square, diamond ) - 0.27 );
    float tip = 0.27 * 1.41421356;
    float bars = max(
      stroke( a.y ) * step( tip, a.x ),
      stroke( a.x ) * step( tip, a.y )
    );
    float line = max( star, bars );
    float rim = 1.0 - smoothstep( uRadius * uFade, uRadius, length( vPlan ) );
    gl_FragColor = vec4( uColor, uOpacity * ( uFloor + ( 1.0 - uFloor ) * line ) * rim );
    #include <colorspace_fragment>
  }
`;

export function createGirihMaterial(radius: number): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color(palette.wood) },
      uOpacity: { value: RETE.discOpacity },
      uRadius: { value: radius * RETE.disc },
      uCell: { value: (radius * 2) / RETE.discCells },
      uFloor: { value: RETE.discFloor },
      uFade: { value: RETE.discFade },
    },
    vertexShader: girihVertex,
    fragmentShader: girihFragment,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
  });
}

const shadowVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec4 local = vec4( position, 1.0 );
    #ifdef USE_INSTANCING
      local = instanceMatrix * local;
    #endif
    gl_Position = projectionMatrix * modelViewMatrix * local;
  }
`;

// Dark in the middle, nothing at the edge: (1 - r²)², as a radial gradient, never a blur.
const shadowFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float r = length( vUv - 0.5 ) * 2.0;
    float fall = max( 0.0, 1.0 - r * r );
    gl_FragColor = vec4( uColor, uOpacity * fall * fall );
    #include <colorspace_fragment>
  }
`;

export function createShadowMaterial(opacity: number): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uColor: { value: new Color(SHADOW_INK.night) },
      uOpacity: { value: opacity },
    },
    vertexShader: shadowVertex,
    fragmentShader: shadowFragment,
    transparent: true,
    depthWrite: false,
  });
}
