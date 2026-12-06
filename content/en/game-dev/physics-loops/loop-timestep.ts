import type { Lesson } from "@/content/schema";

export const loopTimestep: Lesson = {
  id: "game-loop-timestep",
  slug: "loop-timestep",
  title: "The game loop and the time step",
  summary:
    "How the “heart” of a game is built: a loop of input, update and drawing, and why physics is calculated with a fixed step.",
  minutes: 50,
  tasks: [
    {
      id: "game-loop-timestep-1",
      type: "code",
      language: "javascript",
      title: "Protection from a huge pause",
      prompt: `If the player switched to another tab, or the computer “stopped to think” for a second, the next \`delta\` (the time since the last frame) may turn out huge: 5 seconds, for example.
Physics that tries to “catch up” with such a time will break. Write \`clampDelta(delta, maxDelta)\`: it returns \`delta\`, but **no more** than \`maxDelta\` and **no less than zero**
(negative time happens if the timestamps came out of order).`,
      hints: [
        "The upper limit: `Math.min(delta, maxDelta)`. The lower one: `Math.max(0, ...)`.",
        "They can be joined: `Math.max(0, Math.min(delta, maxDelta))`.",
      ],
      starter: "function clampDelta(delta, maxDelta) {\n  // Your code\n}\n",
      solution: `function clampDelta(delta, maxDelta) {
  return Math.max(0, Math.min(delta, maxDelta));
}
`,
      tests: [
        {
          name: "An ordinary frame stays as it is",
          code: "expect(clampDelta(0.016, 0.25)).toBe(0.016);",
        },
        {
          name: "A huge pause is cut down to the maximum",
          code: "expect(clampDelta(5, 0.25)).toBe(0.25);",
        },
        {
          name: "Negative time turns into zero",
          code: "expect(clampDelta(-1, 0.25)).toBe(0);",
        },
        {
          name: "A value exactly on the limit is allowed",
          code: "expect(clampDelta(0.25, 0.25)).toBe(0.25); expect(clampDelta(0, 0.25)).toBe(0);",
        },
      ],
    },
    {
      id: "game-loop-timestep-2",
      type: "code",
      language: "javascript",
      title: "A money box of time",
      prompt: `Write \`createFixedLoop(step, update)\`. It returns a function \`tick(delta)\`, which is called in every frame.
\`delta\` is added to the “money box” of time (the variable \`accumulator\`). While it holds **at least one step** (\`accumulator >= step\`),
call \`update(step)\` and take \`step\` out of the box. The function \`tick\` returns **the fraction of a step left in the box**: \`accumulator / step\`
(a number from 0 to 1; it is used to draw smoothly).`,
      hints: [
        "The loop: `while (accumulator >= step) { update(step); accumulator -= step; }`.",
        "Do not forget `accumulator += delta;` before the loop and `return accumulator / step;` after it.",
      ],
      starter: `function createFixedLoop(step, update) {
  let accumulator = 0;

  return function tick(delta) {
    // Your code
  };
}
`,
      solution: `function createFixedLoop(step, update) {
  let accumulator = 0;

  return function tick(delta) {
    accumulator += delta;
    while (accumulator >= step) {
      update(step);
      accumulator -= step;
    }

    return accumulator / step;
  };
}
`,
      tests: [
        {
          name: "The time saved up is divided into whole steps",
          code: "const calls = []; const tick = createFixedLoop(0.125, (dt) => calls.push(dt)); tick(0.3125); expect(calls).toEqual([0.125, 0.125]);",
        },
        {
          name: "The remainder goes over to the next frame",
          code: "const calls = []; const tick = createFixedLoop(0.125, (dt) => calls.push(dt)); tick(0.3125); tick(0.0625); expect(calls).toHaveLength(3);",
        },
        {
          name: "A short frame causes no update",
          code: "const calls = []; const tick = createFixedLoop(0.125, (dt) => calls.push(dt)); tick(0.0625); expect(calls).toEqual([]);",
        },
        {
          name: "The fraction of a step left in the box is returned",
          code: "const tick = createFixedLoop(0.125, () => {}); expect(tick(0.1875)).toBeCloseTo(0.5, 10); expect(tick(0.0625)).toBeCloseTo(0, 10);",
        },
        {
          name: "A second of time gives eight steps of 0.125",
          code: "let count = 0; const tick = createFixedLoop(0.125, () => { count += 1; }); tick(1); expect(count).toBe(8);",
        },
      ],
    },
    {
      id: "game-loop-timestep-3",
      type: "number",
      title: "How many steps to catch up",
      prompt: `The game froze for a whole 0.5 of a second. The physics step is 1/60 of a second, and the value of \`delta\` is limited from above by \`maxDelta = 0.25\` of a second.
How many times will the game loop call \`update\` in this frame?`,
      answer: 15,
      explanation:
        "Of the frozen 0.5 of a second the loop counts only 0.25: 0.25 ÷ (1/60) = 15 steps. Without the limit there would be 30 steps in a row, and if each takes a long time, the game would freeze even more. That is the “spiral of death”.",
    },
    {
      id: "game-loop-timestep-4",
      type: "code",
      language: "javascript",
      title: "Drawing between the steps",
      prompt: `Physics is updated in steps, and frames are drawn at other moments. For movement to be smooth, what is drawn is not the last state but a point **between** the previous one and the current one.
Write \`interpolatePosition(previous, current, alpha)\`. It takes two positions \`{ x, y }\` and a number \`alpha\` from 0 to 1 and returns a **new** object \`{ x, y }\`:
with \`alpha = 0\` it is \`previous\`, with \`alpha = 1\` it is \`current\`, and for values in between it is a point on the way between them.
The formula for each coordinate: \`previous + (current - previous) * alpha\`. The original objects must not be changed.`,
      hints: [
        "You have to return an object: `return { x: ..., y: ... };`.",
        "For x: `previous.x + (current.x - previous.x) * alpha`; the same for y.",
      ],
      starter:
        "function interpolatePosition(previous, current, alpha) {\n  // Return a new object { x, y }\n}\n",
      solution: `function interpolatePosition(previous, current, alpha) {
  return {
    x: previous.x + (current.x - previous.x) * alpha,
    y: previous.y + (current.y - previous.y) * alpha,
  };
}
`,
      tests: [
        {
          name: "alpha = 0 is the previous position",
          code: "expect(interpolatePosition({ x: 0, y: 10 }, { x: 8, y: 6 }, 0)).toEqual({ x: 0, y: 10 });",
        },
        {
          name: "alpha = 1 is the current position",
          code: "expect(interpolatePosition({ x: 0, y: 10 }, { x: 8, y: 6 }, 1)).toEqual({ x: 8, y: 6 });",
        },
        {
          name: "alpha = 0.25 is a quarter of the way",
          code: "expect(interpolatePosition({ x: 0, y: 10 }, { x: 8, y: 6 }, 0.25)).toEqual({ x: 2, y: 9 });",
        },
        {
          name: "The original objects do not change",
          code: "const previous = { x: 1, y: 2 }; const current = { x: 5, y: 6 }; const result = interpolatePosition(previous, current, 0.5); expect(previous).toEqual({ x: 1, y: 2 }); expect(current).toEqual({ x: 5, y: 6 }); expect(result).not.toBe(previous); expect(result).not.toBe(current);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What repeated steps does a game loop consist of?",
      options: [
        "Input (what the player pressed), update (changing the world) and drawing (showing it on the screen)",
        "Loading, saving and quitting",
        "Only drawing",
        "The menu, the settings and the credits",
      ],
      correct: 0,
      explanation:
        "The loop repeats tens of times a second. Thanks to it the world “lives” by itself: enemies move, timers tick, and the player can step in at any moment.",
    },
    {
      prompt: "What is the main advantage of physics with a fixed step?",
      options: [
        "The result of the calculations is the same on any computer and at any frame rate",
        "The game runs faster",
        "Frames do not have to be drawn",
        "No memory is needed",
      ],
      correct: 0,
      explanation:
        "If the steps are always the same length, the physics behaves in the same, predictable way: a recording of a game can be replayed, “falling” through walls after long pauses is ruled out, and players' results can be compared fairly.",
    },
    {
      prompt: "What is the “spiral of death” in a game loop?",
      options: [
        "Calculating one step takes longer than the step lasts: the box of time grows, the loop does more and more steps and slows down even more",
        "An enemy that chases the player in a circle",
        "A mistake in drawing",
        "The name of a difficulty mode",
      ],
      correct: 0,
      explanation:
        "The cure is limiting `delta`: the game will slow down but not freeze. It is the usual solution: better that the world goes slower for a moment than that the computer stops.",
    },
    {
      prompt: "What is the fraction of a step `alpha` from the box used for in drawing?",
      options: [
        "To draw a position between the previous and the current steps of physics, so that movement looks smooth",
        "To change the colours",
        "To save the game",
        "To slow time down",
      ],
      correct: 0,
      explanation:
        "The frequency of monitors (60, 144 Hz) seldom matches the frequency of the physics. Without interpolation objects would move in jerks: now two steps, now none in a frame.",
    },
    {
      prompt: "How do you pause a game with such a loop?",
      options: [
        "Stop calling the update (and filling the box), and go on drawing frames",
        "Stop the browser",
        "Reset all the objects",
        "Delete the scene",
      ],
      correct: 0,
      explanation:
        "Drawing stays: the pause menu has to be shown. And the world freezes, because `update` is not called. Slowing time down is done by multiplying `delta` by a number less than one.",
    },
  ],
};
