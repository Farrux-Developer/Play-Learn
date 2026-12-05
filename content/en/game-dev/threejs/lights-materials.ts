import type { Lesson } from "@/content/schema";

export const lightsMaterials: Lesson = {
  id: "game-lights-materials",
  slug: "lights-materials",
  title: "Light, materials and shadows",
  summary: "How to light a scene, make metal and glass, and get things to cast shadows.",
  minutes: 50,
  tasks: [
    {
      id: "game-lights-materials-1",
      type: "code",
      language: "javascript",
      title: "The sun and ambient light",
      prompt: `Write \`createLights()\`. It returns an object \`{ ambient, sun }\`:
- \`ambient\` is an ambient light, \`THREE.AmbientLight\`, white (\`0xffffff\`) with an intensity of \`0.4\`;
- \`sun\` is a directional light, \`THREE.DirectionalLight\`, white with an intensity of \`2\`, standing at the point \`(5, 10, 5)\`.`,
      hints: [
        "Both constructors take a colour and an intensity: `new THREE.AmbientLight(0xffffff, 0.4)`.",
        "The position of the sun: `sun.position.set(5, 10, 5)`. It sets where the rays come from.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createLights() {\n  // Return { ambient, sun }\n}\n',
      solution: `import * as THREE from "three";

function createLights() {
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(5, 10, 5);

  return { ambient, sun };
}
`,
      tests: [
        {
          name: "An ambient light with an intensity of 0.4",
          code: "const { ambient } = createLights(); expect(ambient).toBeInstanceOf(THREE.AmbientLight); expect(ambient.intensity).toBe(0.4);",
        },
        {
          name: "The sun is a directional light with an intensity of 2",
          code: "const { sun } = createLights(); expect(sun).toBeInstanceOf(THREE.DirectionalLight); expect(sun.intensity).toBe(2);",
        },
        {
          name: "The sun is at the point (5, 10, 5)",
          code: "expect(createLights().sun.position.toArray()).toEqual([5, 10, 5]);",
        },
        {
          name: "The light is white",
          code: "const { ambient, sun } = createLights(); expect(ambient.color.getHex()).toBe(0xffffff); expect(sun.color.getHex()).toBe(0xffffff);",
        },
      ],
    },
    {
      id: "game-lights-materials-2",
      type: "code",
      language: "javascript",
      title: "Metal",
      prompt: `A standard material has two “knobs” for tuning a surface: \`metalness\` (from 0 to 1) and \`roughness\` (from 0 to 1).
Write \`createMetal(color)\`: it returns a \`THREE.MeshStandardMaterial\` of the colour \`color\` with a metalness of \`1\` (pure metal) and a roughness of \`0.2\` (a polished surface).`,
      hints: [
        "All the parameters can be passed to the constructor in one object: `{ color, metalness: 1, roughness: 0.2 }`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createMetal(color) {\n  // Return the material\n}\n',
      solution: `import * as THREE from "three";

function createMetal(color) {
  return new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0.2 });
}
`,
      tests: [
        {
          name: "A standard material of the right colour",
          code: "const material = createMetal(0xb0b0b0); expect(material).toBeInstanceOf(THREE.MeshStandardMaterial); expect(material.color.getHex()).toBe(0xb0b0b0);",
        },
        { name: "A metalness of 1", code: "expect(createMetal(0xffffff).metalness).toBe(1);" },
        { name: "A roughness of 0.2", code: "expect(createMetal(0xffffff).roughness).toBe(0.2);" },
      ],
    },
    {
      id: "game-lights-materials-3",
      type: "code",
      language: "javascript",
      title: "Glass",
      prompt: `For a material to become translucent it is not enough to set \`opacity\`: transparency also has to be allowed with the flag \`transparent: true\`.
Write \`createGlass(color)\`: it returns a \`THREE.MeshStandardMaterial\` of the colour \`color\` that is half transparent (\`opacity\` equals \`0.5\`).`,
      hints: [
        "Two parameters are needed: `transparent: true` and `opacity: 0.5`.",
        "Without `transparent: true` the value of `opacity` is ignored, and the thing stays opaque.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createGlass(color) {\n  // Return the material\n}\n',
      solution: `import * as THREE from "three";

function createGlass(color) {
  return new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.5 });
}
`,
      tests: [
        {
          name: "A standard material of the right colour",
          code: "const material = createGlass(0x88ccff); expect(material).toBeInstanceOf(THREE.MeshStandardMaterial); expect(material.color.getHex()).toBe(0x88ccff);",
        },
        {
          name: "Transparency is turned on",
          code: "expect(createGlass(0xffffff).transparent).toBe(true);",
        },
        { name: "An opacity of 0.5", code: "expect(createGlass(0xffffff).opacity).toBe(0.5);" },
      ],
    },
    {
      id: "game-lights-materials-4",
      type: "code",
      language: "javascript",
      title: "Turning shadows on",
      prompt: `For shadows to appear, **four** participants have to agree. Write \`setupShadows(renderer, light, caster, floor)\`:
1. the renderer allows shadows: \`renderer.shadowMap.enabled = true\`;
2. the type of shadows is \`THREE.PCFShadowMap\`: \`renderer.shadowMap.type = THREE.PCFShadowMap\`;
3. the light casts shadows: \`light.castShadow = true\`;
4. the thing \`caster\` casts a shadow (\`castShadow = true\`), and \`floor\` receives it (\`receiveShadow = true\`).`,
      hints: [
        "The renderer has the properties `shadowMap.enabled` and `shadowMap.type`; the light, the thing and the floor have `castShadow` / `receiveShadow`.",
        "Remember: the light and the thing cast the shadow, and the surface it falls on receives it.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction setupShadows(renderer, light, caster, floor) {\n  // Turn shadows on for all the participants\n}\n',
      solution: `import * as THREE from "three";

function setupShadows(renderer, light, caster, floor) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  light.castShadow = true;
  caster.castShadow = true;
  floor.receiveShadow = true;
}
`,
      tests: [
        {
          name: "The renderer allows shadows of the type PCFShadowMap",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; setupShadows(renderer, new THREE.DirectionalLight(), new THREE.Mesh(), new THREE.Mesh()); expect(renderer.shadowMap.enabled).toBe(true); expect(renderer.shadowMap.type).toBe(THREE.PCFShadowMap);",
        },
        {
          name: "The light casts shadows",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; const light = new THREE.DirectionalLight(); setupShadows(renderer, light, new THREE.Mesh(), new THREE.Mesh()); expect(light.castShadow).toBe(true);",
        },
        {
          name: "The thing casts a shadow, and the floor receives it",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; const caster = new THREE.Mesh(); const floor = new THREE.Mesh(); setupShadows(renderer, new THREE.DirectionalLight(), caster, floor); expect(caster.castShadow).toBe(true); expect(floor.receiveShadow).toBe(true);",
        },
        {
          name: "The thing must not receive a shadow, nor the floor cast one",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; const caster = new THREE.Mesh(); const floor = new THREE.Mesh(); setupShadows(renderer, new THREE.DirectionalLight(), caster, floor); expect(caster.receiveShadow).toBe(false); expect(floor.castShadow).toBe(false);",
        },
      ],
    },
    {
      id: "game-lights-materials-5",
      type: "choice",
      title: "A dark room",
      prompt: `There is not a single source of light in the scene. Cubes with which materials will still be seen in their own colour and not black?`,
      options: [
        "MeshBasicMaterial",
        "MeshStandardMaterial",
        "MeshPhongMaterial",
        "MeshLambertMaterial",
      ],
      correct: [0],
      explanation:
        "Only `MeshBasicMaterial` does not depend on light: it simply paints the thing in its colour. The other three calculate lighting, and without lamps they have nothing to reflect.",
    },
  ],
  quiz: [
    {
      prompt:
        "Which source of light lights all things equally from every side and makes no shadows?",
      options: [
        "AmbientLight (ambient)",
        "DirectionalLight (directional)",
        "PointLight (a point light)",
        "SpotLight (a spotlight)",
      ],
      correct: 0,
      explanation:
        "Ambient light is the “background”: it adds a little light everywhere, so that the dark sides of things are not completely black. It has no position or direction, and so no shadows.",
    },
    {
      prompt:
        "How does a directional light (DirectionalLight) differ from a point light (PointLight)?",
      options: [
        "A directional light gives parallel rays, like the Sun, and a point light spreads in all directions from a bulb",
        "A directional light shines only downwards",
        "A point light casts no shadows under any conditions",
        "There is no difference",
      ],
      correct: 0,
      explanation:
        "The Sun is so far away that its rays count as parallel, and only the direction matters. For a bulb it matters where it stands: the further a thing is from it, the dimmer its lighting.",
    },
    {
      prompt: "What has to be done for a thing to cast a shadow on the floor?",
      options: [
        "Turn shadows on for the renderer, the light and the thing (`castShadow`), and receiving shadows for the floor (`receiveShadow`)",
        "Only put a light above the thing",
        "Increase the intensity of the light",
        "Use MeshBasicMaterial",
      ],
      correct: 0,
      explanation:
        "Shadows are costly, so they are off by default: every participant has to agree explicitly. If even one of the conditions is not met, there will be no shadow.",
    },
    {
      prompt: "What does `roughness: 0` mean for a standard material?",
      options: [
        "A perfectly smooth surface with a sharp shine, like a mirror",
        "A completely matt surface",
        "A completely transparent surface",
        "A black surface",
      ],
      correct: 0,
      explanation:
        "Roughness goes from 0 (smooth and shiny) to 1 (matt). Metalness goes from 0 (plastic, wood, stone) to 1 (metal). By combining the two numbers you get hundreds of different surfaces.",
    },
    {
      prompt: "Which properties are needed for a material to become translucent?",
      options: [
        "`transparent: true` and a value of `opacity` less than 1",
        "Only `opacity` less than 1",
        "Only `transparent: true`",
        "`visible: false`",
      ],
      correct: 0,
      explanation:
        "The flag `transparent` turns the transparency mode on, and `opacity` sets its degree: 1 is fully visible, 0 is fully transparent. Without the flag the value of `opacity` does not work.",
    },
  ],
};
