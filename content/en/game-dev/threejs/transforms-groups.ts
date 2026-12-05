import type { Lesson } from "@/content/schema";

export const transformsGroups: Lesson = {
  id: "game-transforms-groups",
  slug: "transforms-groups",
  title: "Positions, rotations and hierarchy",
  summary:
    "How to move, turn and scale objects, and how nested objects move together with their parent.",
  minutes: 50,
  tasks: [
    {
      id: "game-transforms-groups-1",
      type: "code",
      language: "javascript",
      title: "A ring dance",
      prompt: `Place objects in a circle in the horizontal plane (the XZ plane, height 0). Write \`placeOnCircle(meshes, radius)\`:
for the object number \`i\` of \`n\` the angle is \`i / n · 2π\` radians, and the position is \`x = cos(angle) · radius\`, \`y = 0\`, \`z = sin(angle) · radius\`.`,
      hints: [
        "A full circle is `Math.PI * 2` radians. The angle: `(i / meshes.length) * Math.PI * 2`.",
        "The position is set with the method `mesh.position.set(x, y, z)`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction placeOnCircle(meshes, radius) {\n  // Place the objects in a circle\n}\n',
      solution: `import * as THREE from "three";

function placeOnCircle(meshes, radius) {
  meshes.forEach((mesh, i) => {
    const angle = (i / meshes.length) * Math.PI * 2;
    mesh.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  });
}
`,
      tests: [
        {
          name: "Four objects at the ends of a cross",
          code: "const meshes = [0, 1, 2, 3].map(() => new THREE.Object3D()); placeOnCircle(meshes, 5); const [a, b, c, d] = meshes.map((m) => m.position.toArray()); expect(a[0]).toBeCloseTo(5, 5); expect(a[2]).toBeCloseTo(0, 5); expect(b[0]).toBeCloseTo(0, 5); expect(b[2]).toBeCloseTo(5, 5); expect(c[0]).toBeCloseTo(-5, 5); expect(d[2]).toBeCloseTo(-5, 5);",
        },
        {
          name: "All the objects are at the same distance from the centre and at zero height",
          code: "const meshes = Array.from({ length: 7 }, () => new THREE.Object3D()); placeOnCircle(meshes, 3); for (const mesh of meshes) { expect(mesh.position.y).toBe(0); expect(Math.hypot(mesh.position.x, mesh.position.z)).toBeCloseTo(3, 8); }",
        },
        { name: "An empty list causes no errors", code: "placeOnCircle([], 5);" },
      ],
    },
    {
      id: "game-transforms-groups-2",
      type: "code",
      language: "javascript",
      title: "Rotations in degrees",
      prompt: `Three.js keeps angles in **radians** (a full turn is \`2π\`), and people are more used to degrees (a full turn is 360°). Write
\`rotateByDegrees(object, x, y, z)\`: set the rotations of the object about the X, Y and Z axes (\`object.rotation.x\`, \`.y\`, \`.z\`) from values in degrees.
The ready-made function \`THREE.MathUtils.degToRad(degrees)\` does the conversion.`,
      hints: [
        "For every axis: `object.rotation.x = THREE.MathUtils.degToRad(x);`.",
        "Or by hand: `degrees * Math.PI / 180`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction rotateByDegrees(object, x, y, z) {\n  // Set the rotation in degrees\n}\n',
      solution: `import * as THREE from "three";

function rotateByDegrees(object, x, y, z) {
  object.rotation.x = THREE.MathUtils.degToRad(x);
  object.rotation.y = THREE.MathUtils.degToRad(y);
  object.rotation.z = THREE.MathUtils.degToRad(z);
}
`,
      tests: [
        {
          name: "90, 180 and 45 degrees",
          code: "const object = new THREE.Object3D(); rotateByDegrees(object, 90, 180, 45); expect(object.rotation.x).toBeCloseTo(Math.PI / 2, 10); expect(object.rotation.y).toBeCloseTo(Math.PI, 10); expect(object.rotation.z).toBeCloseTo(Math.PI / 4, 10);",
        },
        {
          name: "Zero angles mean no rotation",
          code: "const object = new THREE.Object3D(); object.rotation.set(1, 2, 3); rotateByDegrees(object, 0, 0, 0); expect(object.rotation.toArray().slice(0, 3)).toEqual([0, 0, 0]);",
        },
      ],
    },
    {
      id: "game-transforms-groups-3",
      type: "code",
      language: "javascript",
      title: "A planet in orbit",
      prompt: `Nested objects move together with their parent. This makes an orbit possible without trigonometry: the planet is a **child** of a “pointer” group,
which only has to be turned. Write \`planetWorldPosition(angleDegrees)\`:
1. create \`pivot\`, a \`new THREE.Group()\` (the pointer at the origin);
2. create \`planet\`, any mesh, and put it at \`(5, 0, 0)\` **inside** \`pivot\` (\`pivot.add(planet)\`);
3. turn \`pivot\` about the Y axis by \`angleDegrees\` degrees (\`THREE.MathUtils.degToRad\`);
4. update the matrices: \`pivot.updateMatrixWorld(true)\`;
5. return the **world** position of the planet: \`planet.getWorldPosition(new THREE.Vector3())\`.`,
      hints: [
        "`pivot.rotation.y = THREE.MathUtils.degToRad(angleDegrees);`.",
        "The world position (in the coordinates of the scene) differs from the local one (in the coordinates of the parent): `getWorldPosition` gives it.",
        "A turn of +90° about the Y axis takes the point (5, 0, 0) to (0, 0, −5).",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction planetWorldPosition(angleDegrees) {\n  // Return THREE.Vector3\n}\n',
      solution: `import * as THREE from "three";

function planetWorldPosition(angleDegrees) {
  const pivot = new THREE.Group();
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0x10b981 }),
  );
  planet.position.set(5, 0, 0);
  pivot.add(planet);

  pivot.rotation.y = THREE.MathUtils.degToRad(angleDegrees);
  pivot.updateMatrixWorld(true);

  return planet.getWorldPosition(new THREE.Vector3());
}
`,
      tests: [
        {
          name: "With no turn the planet is at (5, 0, 0)",
          code: "const p = planetWorldPosition(0); expect([p.x, p.y, p.z].map((n) => Math.round(n * 1e6) / 1e6)).toEqual([5, 0, 0]);",
        },
        {
          name: "A turn of 90° puts the planet at (0, 0, −5)",
          code: "const p = planetWorldPosition(90); expect(p.x).toBeCloseTo(0, 5); expect(p.y).toBeCloseTo(0, 5); expect(p.z).toBeCloseTo(-5, 5);",
        },
        {
          name: "A turn of 180° puts the planet on the other side",
          code: "const p = planetWorldPosition(180); expect(p.x).toBeCloseTo(-5, 5); expect(p.z).toBeCloseTo(0, 5);",
        },
        {
          name: "The distance to the centre does not change",
          code: "for (const angle of [30, 77, 200, 311]) { const p = planetWorldPosition(angle); expect(Math.hypot(p.x, p.z), String(angle)).toBeCloseTo(5, 8); }",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "In what units does Three.js keep angles of rotation?",
      options: [
        "In radians: a full turn equals `2π`",
        "In degrees: a full turn equals 360",
        "In fractions of a turn from 0 to 1",
        "In pixels",
      ],
      correct: 0,
      explanation:
        "`THREE.MathUtils.degToRad(degrees)` and `radToDeg` do the conversion. A full turn is `Math.PI * 2`, and a quarter is `Math.PI / 2`.",
    },
    {
      prompt: "What happens with `mesh.scale.set(2, 2, 2)`?",
      options: [
        "The mesh becomes twice as large along every axis, without the geometry changing",
        "The mesh moves two steps",
        "The mesh turns by two radians",
        "There are twice as many meshes",
      ],
      correct: 0,
      explanation:
        "Scale is a multiplier of the sizes: `1` is as it is, `2` is twice as large, `0.5` is half the size. The size of the geometry does not have to be changed for this.",
    },
    {
      prompt: "What is a group (`Group`) in Three.js?",
      options: [
        "An invisible container for other objects: by moving it you move everything in it",
        "A set of colours",
        "A kind of lighting",
        "A list of all the meshes in the scene",
      ],
      correct: 0,
      explanation:
        "A group gathers objects into one whole: the body and wheels of a car, a star with its planets. You move the parent once, and the children follow it.",
    },
    {
      prompt: "How does the local position of an object differ from the world one?",
      options: [
        "The local one is in the parent's coordinate system, and the world one is in the scene's coordinate system",
        "They are the same thing",
        "The local one is only for the camera",
        "The world one is always zero",
      ],
      correct: 0,
      explanation:
        "If a planet is at (5, 0, 0) inside a turned group, its local position stays (5, 0, 0), and the world one depends on the parent's rotation. `getWorldPosition` gives the world one.",
    },
    {
      prompt:
        "How do you make an object turn about a point and not about its own centre?",
      options: [
        "Put it into a “pointer” group at that point and turn the group",
        "Increase the object's scale",
        "Change the material",
        "Increase the number of segments",
      ],
      correct: 0,
      explanation:
        "This is the technique of the pivot. Planets round a star, arms round the shoulders, a door on its hinges: a nested group solves them all.",
    },
  ],
};
