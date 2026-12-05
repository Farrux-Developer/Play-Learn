import type { Lesson } from "@/content/schema";

// A stage for the picking tests: a camera at z = 10 looking at the origin, and a box factory.
const pickSetup = `const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100); camera.position.set(0, 0, 10); camera.lookAt(0, 0, 0); const makeBox = (x, z) => { const box = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial()); box.position.set(x, 0, z); return box; }; const refresh = () => { scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); };`;

export const animationRaycasting: Lesson = {
  id: "game-animation-raycasting",
  slug: "animation-raycasting",
  title: "Animation and picking objects with the mouse",
  summary:
    "How to bring a scene to life whatever the frame rate, and find out which thing the player clicked.",
  minutes: 55,
  tasks: [
    {
      id: "game-animation-raycasting-1",
      type: "code",
      language: "javascript",
      title: "Spinning at a speed",
      prompt: `Write \`spin(mesh, speed, delta)\`. It turns an object about the Y axis at a speed of \`speed\` **radians a second**:
\`delta\` is the time (in seconds) that has passed since the last frame, so the turn in one frame is \`speed * delta\`. Change only \`rotation.y\`.`,
      hints: [
        "Add to the current rotation: `mesh.rotation.y += speed * delta;`.",
        "It is the multiplication by `delta` that makes the speed the same on monitors with different frame rates.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction spin(mesh, speed, delta) {\n  // Turn the object\n}\n',
      solution: `import * as THREE from "three";

function spin(mesh, speed, delta) {
  mesh.rotation.y += speed * delta;
}
`,
      tests: [
        {
          name: "Half a second at a speed of 2 is one radian",
          code: "const mesh = new THREE.Object3D(); spin(mesh, 2, 0.5); expect(mesh.rotation.y).toBeCloseTo(1, 10);",
        },
        {
          name: "The other axes do not change",
          code: "const mesh = new THREE.Object3D(); mesh.rotation.set(0.1, 0, 0.3); spin(mesh, 1, 1); expect(mesh.rotation.x).toBe(0.1); expect(mesh.rotation.z).toBe(0.3); expect(mesh.rotation.y).toBeCloseTo(1, 10);",
        },
        {
          name: "The result does not depend on the frame rate",
          code: "const slow = new THREE.Object3D(); const fast = new THREE.Object3D(); for (let i = 0; i < 30; i++) spin(slow, 3, 1 / 30); for (let i = 0; i < 144; i++) spin(fast, 3, 1 / 144); expect(slow.rotation.y).toBeCloseTo(3, 8); expect(fast.rotation.y).toBeCloseTo(3, 8);",
        },
      ],
    },
    {
      id: "game-animation-raycasting-2",
      type: "number",
      title: "A fast monitor",
      prompt: `A programmer spins a cube like this: in every frame \`0.05\` of a radian is added to the rotation, **without multiplying by delta**.
How many radians a second does the cube turn for a player with a monitor of 144 frames a second? (For a player with a 60 Hz monitor it would be 3 radians a second.)`,
      answer: 7.2,
      tolerance: 0.01,
      explanation:
        "0.05 × 144 = 7.2 radians a second, more than twice as fast as at 60 Hz. The game would run faster on a powerful computer than on a weak one. Multiplying by delta fixes this: the speed is set per second, not “per frame”.",
    },
    {
      id: "game-animation-raycasting-3",
      type: "code",
      language: "javascript",
      title: "Following smoothly",
      prompt: `A camera that jumps after the hero instantly is annoying. A smooth one catches the hero up gradually. Write \`follow(mesh, targetX, speed, delta)\`:
in every frame it brings \`mesh.position.x\` closer to \`targetX\`, not in a jump but by a part of the way that is left. Such a function has already been written for you:
\`THREE.MathUtils.damp(current, target, stiffness, delta)\` returns the new value. Pass \`speed\` as the stiffness. Change only \`position.x\`.`,
      hints: [
        "`mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, speed, delta);`.",
        "The greater `speed` is, the faster we catch the target up; the result does not depend on the frame rate.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction follow(mesh, targetX, speed, delta) {\n  // Bring mesh.position.x closer to targetX\n}\n',
      solution: `import * as THREE from "three";

function follow(mesh, targetX, speed, delta) {
  mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, speed, delta);
}
`,
      tests: [
        {
          name: "In 0.1 of a second with a stiffness of 5 we cover about 39% of the way",
          code: "const mesh = new THREE.Object3D(); follow(mesh, 10, 5, 0.1); expect(mesh.position.x).toBeCloseTo(3.9347, 3);",
        },
        {
          name: "Two frames of 0.05 s give the same as one of 0.1 s",
          code: "const one = new THREE.Object3D(); const two = new THREE.Object3D(); follow(one, 10, 5, 0.1); follow(two, 10, 5, 0.05); follow(two, 10, 5, 0.05); expect(two.position.x).toBeCloseTo(one.position.x, 8);",
        },
        {
          name: "The target is not overshot but is almost reached",
          code: "const mesh = new THREE.Object3D(); for (let i = 0; i < 100; i++) follow(mesh, 10, 5, 1 / 60); expect(mesh.position.x).toBeLessThanOrEqual(10); expect(mesh.position.x).toBeGreaterThan(9.99);",
        },
        {
          name: "The other coordinates do not change",
          code: "const mesh = new THREE.Object3D(); mesh.position.set(0, 4, 7); follow(mesh, 10, 5, 0.1); expect(mesh.position.y).toBe(4); expect(mesh.position.z).toBe(7);",
        },
      ],
    },
    {
      id: "game-animation-raycasting-4",
      type: "code",
      language: "javascript",
      title: "From pixels to a ray",
      prompt: `The mouse reports its position in **pixels** (the origin is the top left corner, and \`y\` grows downwards), and Three.js expects **normalised device coordinates** (NDC):
\`x\` from \`-1\` (left) to \`1\` (right), \`y\` from \`-1\` (bottom) to \`1\` (top). Write \`ndcFromPixels(x, y, width, height)\`: it returns an object \`{ x, y }\`
with these coordinates for the point \`(x, y)\` on a canvas of \`width × height\` pixels.
The formulas: \`ndcX = x / width * 2 - 1\`, \`ndcY = -(y / height) * 2 + 1\`. Notice that the \`y\` axis is flipped.`,
      hints: [
        "Return an object: `return { x: ..., y: ... };`. `new THREE.Vector2(x, y)` will do as well.",
        "The centre of the canvas (400, 300 for 800 × 600) should give (0, 0), the top left corner (−1, 1), and the bottom right corner (1, −1).",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction ndcFromPixels(x, y, width, height) {\n  // Return { x, y }\n}\n',
      solution: `import * as THREE from "three";

function ndcFromPixels(x, y, width, height) {
  return new THREE.Vector2((x / width) * 2 - 1, -(y / height) * 2 + 1);
}
`,
      tests: [
        {
          name: "The centre of the canvas is (0, 0)",
          code: "const p = ndcFromPixels(400, 300, 800, 600); expect(p.x).toBeCloseTo(0, 10); expect(p.y).toBeCloseTo(0, 10);",
        },
        {
          name: "The top left corner is (−1, 1)",
          code: "const p = ndcFromPixels(0, 0, 800, 600); expect(p.x).toBeCloseTo(-1, 10); expect(p.y).toBeCloseTo(1, 10);",
        },
        {
          name: "The bottom right corner is (1, −1)",
          code: "const p = ndcFromPixels(800, 600, 800, 600); expect(p.x).toBeCloseTo(1, 10); expect(p.y).toBeCloseTo(-1, 10);",
        },
        {
          name: "A point a quarter of the width and of the height in is (−0.5, 0.5)",
          code: "const p = ndcFromPixels(200, 150, 800, 600); expect(p.x).toBeCloseTo(-0.5, 10); expect(p.y).toBeCloseTo(0.5, 10);",
        },
      ],
    },
    {
      id: "game-animation-raycasting-5",
      type: "code",
      language: "javascript",
      title: "What is under the cursor",
      prompt: `Write \`pickObject(scene, camera, ndc)\`. Cast a ray from the camera through the point \`ndc\` (an object \`{ x, y }\` in normalised coordinates) and return the **nearest** object of the scene
that the ray crossed, or \`null\` if the ray touched nothing.
The steps: create a \`new THREE.Raycaster()\`, call \`raycaster.setFromCamera(ndc, camera)\`, then \`raycaster.intersectObjects(scene.children, true)\`.
The method returns an array of hits sorted from the near ones to the far ones; each has a field \`object\`.`,
      hints: [
        "If the array of hits is empty, return `null`; otherwise `hits[0].object`.",
        "The second argument `true` in `intersectObjects` makes it look among nested objects too (inside groups, for example).",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction pickObject(scene, camera, ndc) {\n  // Return the nearest object or null\n}\n',
      solution: `import * as THREE from "three";

function pickObject(scene, camera, ndc) {
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(scene.children, true);

  return hits.length > 0 ? hits[0].object : null;
}
`,
      tests: [
        {
          name: "A ray into the centre hits the cube",
          code: `${pickSetup} const box = makeBox(0, 0); scene.add(box); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBe(box);`,
        },
        {
          name: "If two cubes are in the way, the nearest is taken",
          code: `${pickSetup} const near = makeBox(0, 0); const far = makeBox(0, -5); scene.add(far, near); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBe(near);`,
        },
        {
          name: "Past all the objects null is returned",
          code: `${pickSetup} scene.add(makeBox(0, 0)); refresh(); expect(pickObject(scene, camera, { x: 0.95, y: 0.95 })).toBeNull();`,
        },
        {
          name: "The ray hits a cube standing to the side",
          code: `${pickSetup} const side = makeBox(3, 0); scene.add(side); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBeNull(); expect(pickObject(scene, camera, { x: 0.52, y: 0 })).toBe(side);`,
        },
        {
          name: "Objects inside a group are found too",
          code: `${pickSetup} const group = new THREE.Group(); const box = makeBox(0, 0); group.add(box); scene.add(group); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBe(box);`,
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What does `requestAnimationFrame(callback)` do?",
      options: [
        "It asks the browser to call your function before the next frame is drawn",
        "It draws a frame at once",
        "It stops the animation",
        "It speeds up the graphics card",
      ],
      correct: 0,
      explanation:
        "This is the basis of any animation loop: the function itself asks to be called again. The browser adjusts to the monitor's frequency and spends no effort when the tab is hidden.",
    },
    {
      prompt: "Why multiply a speed by `delta` (the time since the last frame)?",
      options: [
        "So that the speed per second does not depend on the computer's frame rate",
        "So that the animation runs slower",
        "To save memory",
        "It is needed only for rotation",
      ],
      correct: 0,
      explanation:
        "If you move by a fixed step each frame, the game runs faster on a fast monitor. A step of `speed × delta` gives the same distance in a second at any frequency.",
    },
    {
      prompt: "In what units does `timer.getDelta()` return time?",
      options: ["In seconds", "In milliseconds", "In frames", "In pixels"],
      correct: 0,
      explanation:
        "A value such as `0.0166` means 16.6 ms at 60 frames a second. That is why speeds in games are conveniently set in “units a second”.",
    },
    {
      prompt: "What does a `Raycaster` do?",
      options: [
        "It casts a ray into the scene and reports which objects it crossed and at what distance",
        "It draws rays of light",
        "It speeds up rendering",
        "It makes shadows",
      ],
      correct: 0,
      explanation:
        "This is the main way of “touching” a three-dimensional world: picking an object with the mouse, a shot, checking the line of sight between an enemy and the player. The hits are sorted from the nearest to the furthest.",
    },
    {
      prompt:
        "How do normalised coordinates (NDC) differ from the mouse's pixels along the Y axis?",
      options: [
        "In NDC the Y axis points up: +1 at the top, −1 at the bottom; in pixels Y grows downwards",
        "They do not differ at all",
        "In NDC Y is always zero",
        "In NDC Y is measured in radians",
      ],
      correct: 0,
      explanation:
        "That is why there is a minus in the formula `-(y / height) * 2 + 1`. If you forget it, you get a mirrored result: a click at the top of the screen hits a thing lying at the bottom.",
    },
  ],
};
