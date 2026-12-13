// The hero's landmark material (components/three/hero-materials.ts): the lines it adds to three's
// own toon shader find their places, so the trim brightens on hover, the lamps light at night and
// the lanterns follow their motion. The shaders compile only in a browser; this reads their text.
import { DataTexture, ShaderLib, type WebGLProgramParametersWithUniforms } from "three";
import { describe, expect, it } from "vitest";
import { createLandmarkMaterial, type Uniform } from "@/components/three/hero-materials";
import type { Kit } from "@/components/three/kit/scene-kit";
import { HERO_LANTERN } from "@/lib/hero/view";

const kit: Kit = { ramp: new DataTexture(), tint: { value: 0 }, glow: { value: 2.2 } };

function compiled(options: Parameters<typeof createLandmarkMaterial>[1]) {
  const material = createLandmarkMaterial(kit, options);
  const shader = {
    uniforms: {},
    vertexShader: ShaderLib.toon.vertexShader,
    fragmentShader: ShaderLib.toon.fragmentShader,
  } as unknown as WebGLProgramParametersWithUniforms;
  material.onBeforeCompile(shader, undefined as never);

  return { material, shader };
}

describe("the landmark material", () => {
  const trim: Uniform = { value: 0 };

  it("reads the marks and brightens the trim by the island's uniform", () => {
    const { material, shader } = compiled({ trim });

    expect(material.defines).toHaveProperty("HERO_MARKS");
    expect(material.defines).not.toHaveProperty("HERO_LANTERN");
    expect(shader.vertexShader).toContain("attribute float trim;");
    expect(shader.vertexShader).toContain("attribute float lamp;");
    expect(shader.vertexShader).toContain("vHeroLamp = lamp;");
    expect(shader.fragmentShader).toContain("vHeroTrim * heroTrim");
    expect(shader.uniforms.heroTrim).toBe(trim);
  });

  it("lights the lamps as a lantern at full glow, by the kit's lantern glow", () => {
    const { shader } = compiled({ trim });

    expect(shader.fragmentShader).toContain(
      "diffuseColor.rgb * vHeroLamp * heroLanternStrength * kitGlow",
    );
    expect(shader.uniforms.kitGlow).toBe(kit.glow);
    expect(shader.uniforms.heroLanternStrength).toEqual({ value: HERO_LANTERN.strength });
  });

  it("lights a lantern part by its copies' glow, and darkens it while unlit", () => {
    const { material, shader } = compiled({ trim, lantern: true });

    expect(material.defines).toHaveProperty("HERO_LANTERN");
    expect(shader.vertexShader).toContain("attribute float glowLevel;");
    expect(shader.fragmentShader).toContain("mix( heroLanternUnlit, 1.0, vHeroGlow )");
    expect(shader.uniforms.heroLanternUnlit).toEqual({ value: HERO_LANTERN.unlit });
  });

  it("puts every added line where three's toon shader has the chunk it follows", () => {
    for (const options of [{}, { trim }, { trim, lantern: true }]) {
      const { shader } = compiled(options);

      expect(shader.vertexShader).toContain("#include <color_vertex>\n#ifdef HERO_MARKS");
      expect(shader.fragmentShader).toContain("#include <color_fragment>\n");
      expect(shader.fragmentShader).toContain("#include <emissivemap_fragment>\n#ifdef HERO_MARKS");
      expect(shader.fragmentShader).toContain("uniform float kitTint;");
    }
  });

  it("keeps one program for each kind, so the four islands share them", () => {
    const keys = [{}, { trim }, { trim, lantern: true }].map((options) =>
      createLandmarkMaterial(kit, options).customProgramCacheKey(),
    );

    expect(new Set(keys).size).toBe(3);
    expect(createLandmarkMaterial(kit, { trim: { value: 1 } }).customProgramCacheKey()).toBe(
      keys[1],
    );
  });
});
