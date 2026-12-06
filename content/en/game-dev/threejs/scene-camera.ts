import type { Lesson } from "@/content/schema";

export const sceneCamera: Lesson = {
  id: "game-scene-camera",
  slug: "scene-camera",
  title: "The scene, the camera and the renderer",
  summary: "The three main things of any 3D scene, and the coordinate system.",
  minutes: 40,
  tasks: [
    {
      id: "game-scene-camera-1",
      type: "code",
      language: "javascript",
      title: "A scene and a camera",
      prompt: `Write a function \`createStage(width, height)\`. It returns an object
\`{ scene, camera }\`:
- \`scene\` is a new \`THREE.Scene\`;
- \`camera\` is a \`THREE.PerspectiveCamera\` with a field of view of 60, an aspect ratio of
\`width / height\`, a near plane at 0.1 and a far plane at 100.`,
      hints: [
        "A camera is created like this: `new THREE.PerspectiveCamera(fov, aspect, near, far)`.",
        "An object with two fields can be returned briefly: `return { scene, camera };`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createStage(width, height) {\n  // Your code\n}\n',
      solution:
        'import * as THREE from "three";\n\nfunction createStage(width, height) {\n  const scene = new THREE.Scene();\n  const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);\n\n  return { scene, camera };\n}\n',
      tests: [
        {
          name: "It returns a scene",
          code: "expect(createStage(800, 600).scene).toBeInstanceOf(THREE.Scene);",
        },
        {
          name: "The camera is set up as the task says",
          code: "const { camera } = createStage(800, 400); expect(camera).toBeInstanceOf(THREE.PerspectiveCamera); expect([camera.fov, camera.aspect, camera.near, camera.far]).toEqual([60, 2, 0.1, 100]);",
        },
      ],
    },
    {
      id: "game-scene-camera-2",
      type: "code",
      language: "javascript",
      title: "Move the camera back",
      prompt: `Write a function \`placeCamera(camera)\`. It puts the camera at the point
x = 0, y = 3, z = 8 and turns it to look at the origin (0, 0, 0).`,
      hints: [
        "The position is set with the method `camera.position.set(x, y, z)`.",
        "`camera.lookAt(0, 0, 0)` turns the camera towards a point.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction placeCamera(camera) {\n  // Your code\n}\n',
      solution:
        'import * as THREE from "three";\n\nfunction placeCamera(camera) {\n  camera.position.set(0, 3, 8);\n  camera.lookAt(0, 0, 0);\n}\n',
      tests: [
        {
          name: "The camera is at the point (0, 3, 8)",
          code: "const camera = new THREE.PerspectiveCamera(); placeCamera(camera); expect(camera.position.toArray()).toEqual([0, 3, 8]);",
        },
        {
          name: "The camera looks at the origin",
          code: "const camera = new THREE.PerspectiveCamera(); placeCamera(camera); const forward = camera.getWorldDirection(new THREE.Vector3()); const wanted = new THREE.Vector3(0, -3, -8).normalize(); expect(forward.distanceTo(wanted)).toBeLessThan(0.001);",
        },
      ],
    },
    {
      id: "game-scene-camera-3",
      type: "number",
      title: "The distance to the target",
      prompt:
        "The camera is at the point (0, 3, 4), and a cube is at the origin (0, 0, 0). What is the distance between them?",
      hints: [
        "This is Pythagoras' theorem: the root of the sum of the squares of the differences of the coordinates.",
        "Work out √(0² + 3² + 4²).",
      ],
      answer: 5,
      explanation:
        "√(0 + 9 + 16) = √25 = 5. In Three.js `camera.position.distanceTo(cube.position)` calculates the same thing.",
    },
  ],
  quiz: [
    {
      prompt: "What do you need without fail to see a 3D picture in Three.js?",
      options: [
        "A scene, a camera and a renderer",
        "Only a file with a 3D model",
        "Only a camera",
        "A scene and a soundtrack",
      ],
      correct: 0,
      explanation:
        "The scene holds the objects, the camera sets the point of view, and the renderer draws the picture.",
    },
    {
      prompt: "Which axis points up by default in Three.js?",
      options: ["X", "Y", "Z", "None"],
      correct: 1,
      explanation: "X goes to the right, Y up, and Z towards the viewer.",
    },
    {
      prompt: "What is the `fov` of a perspective camera?",
      options: [
        "The speed of the camera",
        "The distance to the nearest object",
        "The vertical field of view in degrees",
        "The number of frames a second",
      ],
      correct: 2,
      explanation:
        "The greater the field of view, the more the camera takes in and the smaller the objects seem.",
    },
    {
      prompt:
        "A cube was put at the origin, and the camera was not moved. What will be on the screen?",
      options: [
        "The cube in close-up, as it should be",
        "The camera will be inside the cube, and the cube will not be seen",
        "An error at start-up",
        "The cube will be in the top left corner",
      ],
      correct: 1,
      explanation:
        "Both the camera and new objects appear at the point (0, 0, 0). The camera is moved back, for example along the Z axis.",
    },
    {
      prompt: "An object is further away than the camera's `far` value. What happens?",
      options: [
        "It becomes half transparent",
        "It is not drawn",
        "The camera moves closer by itself",
        "It is drawn on top of the others",
      ],
      correct: 1,
      explanation: "A camera draws only what lies between `near` and `far`.",
    },
  ],
};
