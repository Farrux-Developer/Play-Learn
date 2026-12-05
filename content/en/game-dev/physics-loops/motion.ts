import type { Lesson } from "@/content/schema";

export const motion: Lesson = {
  id: "game-motion",
  slug: "motion",
  title: "Motion: velocity, acceleration, gravity",
  summary:
    "How to make things move by the laws of physics: speeding up, friction, a jump and a fall.",
  minutes: 55,
  tasks: [
    {
      id: "game-motion-1",
      type: "code",
      language: "javascript",
      title: "One step of motion",
      prompt: `A body is described by an object \`{ x, y, vx, vy }\`: a position (\`x\`, \`y\`) and a velocity (\`vx\`, \`vy\`). Write \`stepBody(body, ax, ay, dt)\`:
one step of motion with the acceleration \`(ax, ay)\` over \`dt\` seconds. First update the **velocity** (\`vx += ax * dt\`, and the same for \`y\`),
and only then the **position**, already with the new velocity (\`x += vx * dt\`). The function changes the body it was given in place.`,
      hints: [
        "Four lines: `body.vx += ax * dt; body.vy += ay * dt; body.x += body.vx * dt; body.y += body.vy * dt;`.",
        "The order matters: the position is calculated from the velocity already updated.",
      ],
      starter: "function stepBody(body, ax, ay, dt) {\n  // Your code\n}\n",
      solution: `function stepBody(body, ax, ay, dt) {
  body.vx += ax * dt;
  body.vy += ay * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
`,
      tests: [
        {
          name: "Acceleration changes the velocity first, then the position",
          code: "const body = { x: 0, y: 0, vx: 0, vy: 0 }; stepBody(body, 2, -10, 0.5); expect(body).toEqual({ x: 0.5, y: -2.5, vx: 1, vy: -5 });",
        },
        {
          name: "Without acceleration the velocity is kept",
          code: "const body = { x: 1, y: 2, vx: 4, vy: -2 }; stepBody(body, 0, 0, 0.25); expect(body).toEqual({ x: 2, y: 1.5, vx: 4, vy: -2 });",
        },
        {
          name: "Free fall: the velocity grows on every step",
          code: "const body = { x: 0, y: 0, vx: 0, vy: 0 }; for (let i = 0; i < 4; i++) stepBody(body, 0, -8, 0.25); expect(body.vy).toBe(-8); expect(body.y).toBe(-5);",
        },
      ],
    },
    {
      id: "game-motion-2",
      type: "code",
      language: "javascript",
      title: "Speeding up, friction and a speed limit",
      prompt: `The hero should neither shoot off at once nor stop at once. Write \`updatePlayer(player, input, dt)\` for an object \`{ x, vx }\`,
where \`input\` is \`-1\` (left), \`0\` (the keys are released) or \`1\` (right). The constants \`ACCEL\`, \`FRICTION\` and \`MAX_SPEED\` are already declared. The steps:
1. If \`input\` is not zero: we accelerate, \`vx += input * ACCEL * dt\`.
2. If it is zero: friction. The speed decreases in magnitude by \`FRICTION * dt\`, **but does not cross zero** (if the speed is less than that amount, it becomes 0).
3. The velocity is limited to the range from \`-MAX_SPEED\` to \`MAX_SPEED\`.
4. The position changes: \`x += vx * dt\`.`,
      hints: [
        "For friction: `const drop = FRICTION * dt;`, then `Math.abs(vx) <= drop ? 0 : vx - Math.sign(vx) * drop`.",
        "The limit: `Math.max(-MAX_SPEED, Math.min(MAX_SPEED, vx))`.",
      ],
      starter: `const ACCEL = 40;
const FRICTION = 30;
const MAX_SPEED = 10;

function updatePlayer(player, input, dt) {
  // Your code
}
`,
      solution: `const ACCEL = 40;
const FRICTION = 30;
const MAX_SPEED = 10;

function updatePlayer(player, input, dt) {
  if (input !== 0) {
    player.vx += input * ACCEL * dt;
  } else {
    const drop = FRICTION * dt;
    player.vx = Math.abs(player.vx) <= drop ? 0 : player.vx - Math.sign(player.vx) * drop;
  }

  player.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, player.vx));
  player.x += player.vx * dt;
}
`,
      tests: [
        {
          name: "Speeding up to the right: the velocity grows gradually",
          code: "const player = { x: 0, vx: 0 }; updatePlayer(player, 1, 0.125); expect(player.vx).toBe(5); expect(player.x).toBe(0.625);",
        },
        {
          name: "Speeding up to the left",
          code: "const player = { x: 0, vx: 0 }; updatePlayer(player, -1, 0.125); expect(player.vx).toBe(-5); expect(player.x).toBe(-0.625);",
        },
        {
          name: "The speed does not go above the maximum",
          code: "const player = { x: 0, vx: 0 }; for (let i = 0; i < 3; i++) updatePlayer(player, 1, 0.125); expect(player.vx).toBe(10); expect(player.x).toBe(3.125);",
        },
        {
          name: "Friction slows and stops movement to the right",
          code: "const player = { x: 0, vx: 10 }; const speeds = []; for (let i = 0; i < 4; i++) { updatePlayer(player, 0, 0.125); speeds.push(player.vx); } expect(speeds).toEqual([6.25, 2.5, 0, 0]);",
        },
        {
          name: "Friction does not turn the hero round when moving left",
          code: "const player = { x: 0, vx: -10 }; const speeds = []; for (let i = 0; i < 4; i++) { updatePlayer(player, 0, 0.125); speeds.push(player.vx); } expect(speeds).toEqual([-6.25, -2.5, 0, 0]);",
        },
      ],
    },
    {
      id: "game-motion-3",
      type: "code",
      language: "javascript",
      title: "Air resistance",
      prompt: `Often a speed has to be damped in proportion: the faster the movement, the stronger the braking (air, water). The simplest way, \`speed *= 0.9\` in every frame,
**depends on the frame rate**: at 144 Hz an object slows down far faster than at 60 Hz. The right formula uses the exponential:
\`speed * Math.exp(-drag * dt)\`. Write \`applyDrag(speed, drag, dt)\`, which returns the new speed by this formula.`,
      hints: [
        "One line: `return speed * Math.exp(-drag * dt);`.",
        "Two steps of `dt / 2` give the same result as one step of `dt`: the exponential knows how to “add up” time.",
      ],
      starter: "function applyDrag(speed, drag, dt) {\n  // Return the new speed\n}\n",
      solution: `function applyDrag(speed, drag, dt) {
  return speed * Math.exp(-drag * dt);
}
`,
      tests: [
        {
          name: "A speed of 10, a drag of 2 and a step of 0.1 s give about 8.19",
          code: "expect(applyDrag(10, 2, 0.1)).toBeCloseTo(8.1873, 3);",
        },
        {
          name: "Two short steps equal one long one",
          code: "const twoSteps = applyDrag(applyDrag(10, 2, 0.05), 2, 0.05); expect(twoSteps).toBeCloseTo(applyDrag(10, 2, 0.1), 10);",
        },
        {
          name: "Without drag the speed does not change",
          code: "expect(applyDrag(7, 0, 0.5)).toBe(7);",
        },
        {
          name: "The sign of the speed is kept",
          code: "expect(applyDrag(-10, 2, 0.1)).toBeCloseTo(-8.1873, 3);",
        },
        {
          name: "Even with a huge drag the speed does not change sign",
          code: "const result = applyDrag(5, 100, 1); expect(result).toBeGreaterThanOrEqual(0); expect(result).toBeLessThan(5);",
        },
      ],
    },
    {
      id: "game-motion-4",
      type: "code",
      language: "javascript",
      title: "Calculating a jump in steps",
      prompt: `Let us check the formulas in practice. A body starts from the ground (\`y = 0\`) with the velocity \`v0\` upwards (the Y axis points up), and the gravity \`gravity\` (a positive number) pulls it down.
Write \`simulateJump(v0, gravity, dt)\`: model the motion in steps of \`dt\`. On every step: first \`vy -= gravity * dt\`, then \`y += vy * dt\`, then \`time += dt\`, and remember the greatest height \`peak\`.
The loop ends when \`y\` has become \`<= 0\`. Return \`{ peak, airtime }\`: the greatest height and the time in the air.`,
      hints: [
        "Use `do { ... } while (y > 0);`: at the very start `y` is 0, so the first step has to be taken before the check.",
        "Update the greatest height on every step: `peak = Math.max(peak, y);`.",
      ],
      starter: `function simulateJump(v0, gravity, dt) {
  let y = 0;
  let vy = v0;
  let time = 0;
  let peak = 0;

  // Your code: repeat the steps until the body is back on the ground

  return { peak, airtime: time };
}
`,
      solution: `function simulateJump(v0, gravity, dt) {
  let y = 0;
  let vy = v0;
  let time = 0;
  let peak = 0;

  do {
    vy -= gravity * dt;
    y += vy * dt;
    time += dt;
    peak = Math.max(peak, y);
  } while (y > 0);

  return { peak, airtime: time };
}
`,
      tests: [
        {
          name: "With v0 = 10 and g = 20 the height is about 2.5, and the flight about 1 s",
          code: "const result = simulateJump(10, 20, 0.001); expect(result.peak).toBeCloseTo(2.5, 1); expect(result.airtime).toBeCloseTo(1, 1);",
        },
        {
          name: "Twice the starting velocity gives four times the height",
          code: "const low = simulateJump(10, 20, 0.001).peak; const high = simulateJump(20, 20, 0.001).peak; expect(high / low).toBeCloseTo(4, 1);",
        },
        {
          name: "The stronger the gravity, the shorter the jump",
          code: "expect(simulateJump(10, 40, 0.001).airtime).toBeLessThan(simulateJump(10, 20, 0.001).airtime);",
        },
      ],
    },
    {
      id: "game-motion-5",
      type: "number",
      title: "The height of a ball thrown up",
      prompt: `A ball was thrown upwards with a starting velocity of 12 m/s. The acceleration of free fall in our model is 10 m/s². What is the greatest height (in metres) the ball will reach?
A hint: on the way up the velocity falls from 12 to 0, so the average velocity is 6 m/s, and the rise lasts 12 ÷ 10 of a second.`,
      answer: 7.2,
      tolerance: 0.05,
      explanation:
        "The rise lasts 12 ÷ 10 = 1.2 seconds. The average velocity on the way up is 6 m/s, so the height = 6 × 1.2 = 7.2 m. The general formula: v0² ÷ (2 × g) = 144 ÷ 20 = 7.2. The whole flight takes 2.4 seconds: the way down takes as long.",
    },
  ],
  quiz: [
    {
      prompt: "How does acceleration differ from velocity?",
      options: [
        "Velocity shows how fast the position changes, and acceleration how fast the velocity changes",
        "They are the same thing",
        "Acceleration is measured in metres, and velocity in seconds",
        "Velocity is only ever positive",
      ],
      correct: 0,
      explanation:
        "The accelerator pedal sets the acceleration, the speedometer shows the velocity, and the kilometre post beside you is the position. Each next quantity is the one before it, added up.",
    },
    {
      prompt: "Why is the velocity updated first in a step of motion, and the position after it?",
      options: [
        "The motion comes out steadier and closer to the real thing than with the old velocity",
        "It is simply shorter to write",
        "The browser requires it",
        "The order does not matter at all",
      ],
      correct: 0,
      explanation:
        "This way is called the semi-implicit Euler method. It is a little more accurate than the simple one and does not “rock” the system: most game physics engines are built on it.",
    },
    {
      prompt:
        "How will the greatest height of a jump change if the starting velocity is doubled (with the same gravity)?",
      options: [
        "It will be four times greater",
        "It will be twice as great",
        "It will not change",
        "It will be halved",
      ],
      correct: 0,
      explanation:
        "The height is v0² ÷ (2g): the velocity is squared. Jump off twice as fast, and you fly four times as high. The time in the air only doubles.",
    },
    {
      prompt: "What is wrong with the line `speed *= 0.9` in every frame for braking?",
      options: [
        "The braking in a second depends on the frame rate: at 144 Hz an object stops far sooner than at 60 Hz",
        "The speed becomes negative",
        "The line does not work in a browser",
        "Nothing is wrong: it is done everywhere",
      ],
      correct: 0,
      explanation:
        "In a second at 60 Hz the speed is multiplied by 0.9 sixty times, and at 144 Hz a hundred and forty-four times. The formula with the exponential and `dt` gives the same braking on any screen.",
    },
    {
      prompt: "Why is gravity in games often made stronger than the real one?",
      options: [
        "So that a jump feels quick and responsive: real gravity looks “floaty” at the scale of a game world",
        "Because games are on another planet",
        "Because computers cannot calculate small numbers",
        "It is the developers' mistake",
      ],
      correct: 0,
      explanation:
        "Game physics serves the feel. A designer first decides how high and how fast the hero should jump, and chooses the gravity and the starting velocity of the jump to match.",
    },
  ],
};
