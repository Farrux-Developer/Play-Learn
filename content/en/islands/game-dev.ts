import type { Island } from "@/content/island-schema";

export const gameDevIsland: Island = {
  track: "game-dev",
  name: "Game Dev Island",
  boss: {
    name: "Wall Walker Bug",
    phases: [
      {
        kind: "debug",
        id: "island-game-dev-boss-1",
        title: "Missing the target",
        prompt:
          "Balls pass through each other, and distant ones count as colliding. Find the mistake and choose its fix.",
        code: [
          "function hits(a, b) {",
          "  const dx = a.x - b.x;",
          "  const dy = a.y - b.y;",
          "  return Math.hypot(dx, dy) > a.r + b.r;",
          "}",
        ],
        bug: 3,
        fixes: [
          "  return Math.hypot(dx, dy) < a.r + b.r;",
          "  return Math.hypot(dx, dy) > a.r - b.r;",
          "  return dx + dy < a.r + b.r;",
        ],
        fix: 0,
        explanation:
          "Two circles touch when the distance between their centres is less than the sum of their radii. The > sign checked the opposite.",
      },
      {
        kind: "order",
        id: "island-game-dev-boss-2",
        title: "The menu state",
        prompt: "Build the code: a key press takes the game from the menu into play.",
        lines: [
          "switch (state) {",
          '  case "menu":',
          '    if (pressed) state = "play";',
          "    break;",
          "}",
        ],
        explanation:
          "switch picks a branch by the state. Inside the case comes the check, and break ends the branch, so that the code does not fall into the next one.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "scheme",
        id: "island-game-dev-1-1",
        title: "The game loop",
        prompt: "Put in order what a game does in every frame.",
        slots: [
          { label: "Step 1", part: "Read the player's input" },
          { label: "Step 2", part: "Update the world" },
          { label: "Step 3", part: "Draw the frame" },
        ],
        extras: ["Restart the game"],
        explanation:
          "First find out what the player pressed, then move the world with that in mind, and only then draw the result. That way every frame shows a fresh world.",
      },
      {
        kind: "order",
        id: "island-game-dev-1-2",
        title: "The time step",
        prompt: "Build the game loop: work out the time step, update the world, draw.",
        lines: [
          "function loop(time) {",
          "  const dt = (time - last) / 1000;",
          "  last = time;",
          "  update(dt);",
          "  render();",
          "}",
        ],
        explanation:
          "The time step is counted from the last frame, so last is updated only after that. The world is updated before drawing, so that the frame does not lag behind.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-game-dev-2-1",
        title: "A fast fall",
        prompt:
          "On a fast computer the hero falls faster than on a slow one. Find the mistake and choose its fix.",
        code: [
          "velocity.y -= gravity * dt;",
          "position.y += velocity.y;",
          "if (position.y < 0) position.y = 0;",
        ],
        bug: 1,
        fixes: [
          "position.y += velocity.y * dt;",
          "position.y = velocity.y;",
          "position.y -= velocity.y * dt;",
        ],
        fix: 0,
        explanation:
          "Velocity is metres per second. To know how far it went in a frame, multiply it by the time step dt; otherwise more frames mean a longer way.",
      },
      {
        kind: "scheme",
        id: "island-game-dev-2-2",
        title: "The three pillars of Three.js",
        prompt: "Match each role with its Three.js object.",
        slots: [
          { label: "What we show", part: "Scene" },
          { label: "Where we look from", part: "Camera" },
          { label: "Who draws", part: "Renderer" },
        ],
        extras: ["Timer"],
        explanation:
          "The scene holds the objects, the camera decides which part of them is seen, and the renderer draws the scene through the camera's eyes. A timer only counts time.",
      },
    ],
    [
      {
        kind: "order",
        id: "island-game-dev-3-1",
        title: "Spinning by the timer",
        prompt: "Build the frame function that spins a cube at one speed on any screen.",
        lines: [
          "const timer = new THREE.Timer();",
          "function animate() {",
          "  timer.update();",
          "  cube.rotation.y += timer.getDelta();",
          "  renderer.render(scene, camera);",
          "}",
        ],
        explanation:
          "The timer is created once. In every frame it is updated first, then the seconds passed are read, the cube is turned, and the frame is drawn.",
      },
    ],
  ],
};
