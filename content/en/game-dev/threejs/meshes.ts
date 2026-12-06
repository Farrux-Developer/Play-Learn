import type { Lesson } from "@/content/schema";

const cubeCode = `function createCube(size, color) {
  const geometry = new THREE.BoxGeometry(size, size, size);
  const material = new THREE.MeshStandardMaterial({ color });

  return new THREE.Mesh(geometry, material);
}
`;

export const meshes: Lesson = {
  id: "game-meshes",
  slug: "meshes",
  title: "Geometries, materials and meshes",
  summary:
    "What any thing in 3D is put together from: a shape, a look, and the mesh that joins them.",
  minutes: 45,
  tasks: [
    {
      id: "game-meshes-1",
      type: "code",
      language: "javascript",
      title: "A coloured cube",
      prompt: `A thing in Three.js is a **mesh** (\`Mesh\`): it joins a **geometry** (the shape) and a **material** (the look).
Write \`createCube(size, color)\`: it returns a mesh with a \`BoxGeometry\` (with the edge \`size\`; a cube, so the width, height and depth all equal \`size\`)
and a \`MeshStandardMaterial\` of the colour \`color\` (a number such as \`0xff0000\`).`,
      hints: [
        "The geometry: `new THREE.BoxGeometry(size, size, size)`; the three numbers are the width, the height and the depth.",
        "The material: `new THREE.MeshStandardMaterial({ color })`. The mesh: `new THREE.Mesh(geometry, material)`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createCube(size, color) {\n  // Return the mesh\n}\n',
      solution: `import * as THREE from "three";

${cubeCode}`,
      tests: [
        {
          name: "It returns a mesh",
          code: "expect(createCube(2, 0xff0000)).toBeInstanceOf(THREE.Mesh);",
        },
        {
          name: "The geometry is a cube of the right size",
          code: "const cube = createCube(3, 0x00ff00); expect(cube.geometry).toBeInstanceOf(THREE.BoxGeometry); expect([cube.geometry.parameters.width, cube.geometry.parameters.height, cube.geometry.parameters.depth]).toEqual([3, 3, 3]);",
        },
        {
          name: "The material is a standard one of the right colour",
          code: "const cube = createCube(1, 0x336699); expect(cube.material).toBeInstanceOf(THREE.MeshStandardMaterial); expect(cube.material.color.getHex()).toBe(0x336699);",
        },
      ],
    },
    {
      id: "game-meshes-2",
      type: "code",
      language: "javascript",
      title: "A smooth ball",
      prompt: `Now a ball. Write \`createBall(radius, color)\`: a mesh with a \`SphereGeometry\` of the radius \`radius\` that has **32 segments across and 16 up**
(the more segments, the rounder the ball and the more triangles), and a \`MeshStandardMaterial\` of the colour \`color\`.`,
      hints: [
        "`new THREE.SphereGeometry(radius, widthSegments, heightSegments)`: the segments are the second and third arguments.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createBall(radius, color) {\n  // Return the mesh\n}\n',
      solution: `import * as THREE from "three";

function createBall(radius, color) {
  const geometry = new THREE.SphereGeometry(radius, 32, 16);
  const material = new THREE.MeshStandardMaterial({ color });

  return new THREE.Mesh(geometry, material);
}
`,
      tests: [
        {
          name: "The geometry is a sphere of the right radius",
          code: "const ball = createBall(2.5, 0xffffff); expect(ball.geometry).toBeInstanceOf(THREE.SphereGeometry); expect(ball.geometry.parameters.radius).toBe(2.5);",
        },
        {
          name: "The segments: 32 across and 16 up",
          code: "const ball = createBall(1, 0xffffff); expect(ball.geometry.parameters.widthSegments).toBe(32); expect(ball.geometry.parameters.heightSegments).toBe(16);",
        },
        {
          name: "The colour of the material",
          code: "expect(createBall(1, 0xf59e0b).material.color.getHex()).toBe(0xf59e0b);",
        },
      ],
    },
    {
      id: "game-meshes-3",
      type: "code",
      language: "javascript",
      title: "A row of cubes",
      prompt: `The function \`createCube\` is already written. Write \`fillScene(scene, count)\`: create \`count\` cubes with an edge of 1 (any colour) and add them to the scene
\`scene\` with \`scene.add(...)\` in a row along the X axis: the first at \`x = 0\`, and every next one 2 units further to the right.
The function returns an array of the meshes it created, in the same order.`,
      hints: [
        "In a loop from 0 to `count - 1`: create a cube, set `cube.position.x = i * 2`, and add it to the scene and to the array.",
      ],
      starter: `import * as THREE from "three";

${cubeCode}
function fillScene(scene, count) {
  // Return an array of meshes
}
`,
      solution: `import * as THREE from "three";

${cubeCode}
function fillScene(scene, count) {
  const cubes = [];
  for (let i = 0; i < count; i++) {
    const cube = createCube(1, 0x2563eb);
    cube.position.x = i * 2;
    scene.add(cube);
    cubes.push(cube);
  }

  return cubes;
}
`,
      tests: [
        {
          name: "All the cubes appear in the scene",
          code: "const scene = new THREE.Scene(); fillScene(scene, 4); expect(scene.children).toHaveLength(4);",
        },
        {
          name: "The cubes stand side by side, two units apart",
          code: "const scene = new THREE.Scene(); const cubes = fillScene(scene, 3); expect(cubes.map((cube) => cube.position.x)).toEqual([0, 2, 4]);",
        },
        {
          name: "The meshes returned are the ones in the scene",
          code: "const scene = new THREE.Scene(); const cubes = fillScene(scene, 2); expect(scene.children).toEqual(cubes); expect(cubes[0]).toBeInstanceOf(THREE.Mesh);",
        },
        {
          name: "Zero cubes is an empty scene",
          code: "const scene = new THREE.Scene(); expect(fillScene(scene, 0)).toEqual([]); expect(scene.children).toHaveLength(0);",
        },
      ],
    },
    {
      id: "game-meshes-4",
      type: "code",
      language: "javascript",
      title: "Tidying up after ourselves",
      prompt: `Video memory is not endless: geometries and materials that were created and are no longer needed are not freed by themselves. Write \`removeMesh(scene, mesh)\`: take
the mesh out of the scene (\`scene.remove\`) and free its resources with the \`dispose()\` methods of the geometry and of the material.`,
      hints: [
        "`scene.remove(mesh)` takes the object out of the scene, but it still takes up memory.",
        "To free the resources: `mesh.geometry.dispose();` and `mesh.material.dispose();`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction removeMesh(scene, mesh) {\n  // Remove the mesh and free the memory\n}\n',
      solution: `import * as THREE from "three";

function removeMesh(scene, mesh) {
  scene.remove(mesh);
  mesh.geometry.dispose();
  mesh.material.dispose();
}
`,
      tests: [
        {
          name: "The mesh is out of the scene, and its resources are freed",
          code: "const scene = new THREE.Scene(); const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); scene.add(mesh); let geometryFreed = false; let materialFreed = false; mesh.geometry.addEventListener('dispose', () => { geometryFreed = true; }); mesh.material.addEventListener('dispose', () => { materialFreed = true; }); removeMesh(scene, mesh); expect(scene.children).toHaveLength(0); expect(geometryFreed).toBe(true); expect(materialFreed).toBe(true);",
        },
        {
          name: "Other objects stay where they were",
          code: "const scene = new THREE.Scene(); const first = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); const second = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); scene.add(first, second); removeMesh(scene, first); expect(scene.children).toEqual([second]);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What two parts does a mesh (Mesh) consist of?",
      options: [
        "A geometry (the shape) and a material (the look)",
        "A camera and a light",
        "A scene and a renderer",
        "Coordinates and a background colour",
      ],
      correct: 0,
      explanation:
        "The geometry answers the question “what shape is the thing”, and the material “what is it made of and how does it look”. A mesh joins them into one object of the scene.",
    },
    {
      prompt: "What are the “segments” of a sphere geometry?",
      options: [
        "The number of strips the surface is divided into: the more there are, the smoother the ball, but the more triangles",
        "The number of balls in the scene",
        "The diameter of the ball",
        "The colour of the ball",
      ],
      correct: 0,
      explanation:
        "A sphere in 3D is many flat triangles. With few segments the ball is faceted, and with many it is smooth but costs more to draw.",
    },
    {
      prompt: "Why may an object with a `MeshStandardMaterial` look black?",
      options: [
        "There are no sources of light in the scene: such a material needs light",
        "Because its colour is always black",
        "Because the scene is empty",
        "Because the object has no geometry",
      ],
      correct: 0,
      explanation:
        "A standard material reacts to light. Without light the object has nothing to reflect. A `MeshBasicMaterial` does not depend on light and simply looks coloured.",
    },
    {
      prompt: "What are `geometry.dispose()` and `material.dispose()` called for?",
      options: [
        "To free video memory when a mesh is no longer needed",
        "To change the colour",
        "To hide the object",
        "To move the object",
      ],
      correct: 0,
      explanation:
        "JavaScript's garbage collector does not free data on the graphics card. Without `dispose()`, in games where objects are created and destroyed all the time, memory will leak.",
    },
    {
      prompt: "How do you save memory if you need a hundred identical cubes?",
      options: [
        "Create one geometry and one material and use them in a hundred meshes",
        "Create a hundred different geometries",
        "Use no materials",
        "Make one huge cube",
      ],
      correct: 0,
      explanation:
        "Meshes can share one geometry and one material. For very large numbers there is also `InstancedMesh`, which draws thousands of copies in one call.",
    },
  ],
};
