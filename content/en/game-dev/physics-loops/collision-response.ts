import type { Lesson } from "@/content/schema";

// A ball in a 100 × 80 box, with any of its fields overridden.
const makeBall = `const makeBall = (props) => ({ x: 50, y: 40, vx: 0, vy: 0, radius: 2, ...props });`;

// The wall every push-out test starts from: it covers x 10..20 and y 10..20.
const wallAndOverlaps = `const wall = { x: 10, y: 10, width: 10, height: 10 }; const overlaps = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;`;

export const collisionResponse: Lesson = {
  id: "game-collision-response",
  slug: "collision-response",
  title: "Collision response",
  summary:
    "What to do once a collision has been found: a bounce, pushing out of a wall and passing motion between bodies.",
  minutes: 60,
  tasks: [
    {
      id: "game-collision-response-1",
      type: "code",
      language: "javascript",
      title: "A ball in a box",
      prompt: `A ball \`{ x, y, vx, vy, radius }\` flies inside a rectangular box from \`(0, 0)\` to \`(width, height)\` (the Y axis points down, as on a screen). Write
\`bounceOffWalls(ball, width, height, restitution)\`. If the ball goes beyond a wall, do two things:
1. **put it back**: the centre is moved so that the ball touches the wall from inside (at the left wall, for example, \`x = radius\`);
2. **reverse the velocity**, multiplying it by \`-restitution\` (the coefficient of restitution), **but only if the ball is flying towards the wall**. If it is already flying away from it, the velocity does not change.

Check four walls: the left, the right, the top and the bottom. The function changes the ball in place.`,
      hints: [
        "The left wall: `if (ball.x - ball.radius < 0) { ball.x = ball.radius; if (ball.vx < 0) ball.vx = -ball.vx * restitution; }`.",
        "The right one: `ball.x + ball.radius > width`, the position is `width - ball.radius`, and we reverse the velocity when `ball.vx > 0`. For the Y axis everything is the same, only with `height`.",
      ],
      starter: "function bounceOffWalls(ball, width, height, restitution) {\n  // Your code\n}\n",
      solution: `function bounceOffWalls(ball, width, height, restitution) {
  if (ball.x - ball.radius < 0) {
    ball.x = ball.radius;
    if (ball.vx < 0) ball.vx = -ball.vx * restitution;
  } else if (ball.x + ball.radius > width) {
    ball.x = width - ball.radius;
    if (ball.vx > 0) ball.vx = -ball.vx * restitution;
  }

  if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    if (ball.vy < 0) ball.vy = -ball.vy * restitution;
  } else if (ball.y + ball.radius > height) {
    ball.y = height - ball.radius;
    if (ball.vy > 0) ball.vy = -ball.vy * restitution;
  }
}
`,
      tests: [
        {
          name: "A bounce off the left wall",
          code: `${makeBall} const ball = makeBall({ x: 1, vx: -10 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.x).toBe(2); expect(ball.vx).toBe(5);`,
        },
        {
          name: "A bounce off the right wall",
          code: `${makeBall} const ball = makeBall({ x: 99, vx: 10 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.x).toBe(98); expect(ball.vx).toBe(-5);`,
        },
        {
          name: "A bounce off the top wall with no loss",
          code: `${makeBall} const ball = makeBall({ y: 1, vy: -20 }); bounceOffWalls(ball, 100, 80, 1); expect(ball.y).toBe(2); expect(ball.vy).toBe(20);`,
        },
        {
          name: "A bounce off the bottom wall (the floor)",
          code: `${makeBall} const ball = makeBall({ y: 79, vy: 20 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.y).toBe(78); expect(ball.vy).toBe(-10);`,
        },
        {
          name: "In a corner both axes work",
          code: `${makeBall} const ball = makeBall({ x: 1, y: 79, vx: -10, vy: 20 }); bounceOffWalls(ball, 100, 80, 0.5); expect([ball.x, ball.y, ball.vx, ball.vy]).toEqual([2, 78, 5, -10]);`,
        },
        {
          name: "In the middle of the box nothing changes",
          code: `${makeBall} const ball = makeBall({ vx: 3, vy: -4 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball).toEqual({ x: 50, y: 40, vx: 3, vy: -4, radius: 2 });`,
        },
        {
          name: "A ball already flying away from a wall is not reversed a second time",
          code: `${makeBall} const ball = makeBall({ x: 1, vx: 10 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.x).toBe(2); expect(ball.vx).toBe(10);`,
        },
        {
          name: "Zero restitution: the ball stops at the wall",
          code: `${makeBall} const ball = makeBall({ x: 1, vx: -10 }); bounceOffWalls(ball, 100, 80, 0); expect(ball.vx).toBeCloseTo(0, 10);`,
        },
      ],
    },
    {
      id: "game-collision-response-2",
      type: "code",
      language: "javascript",
      title: "Pushing out of a wall",
      prompt: `A rectangular hero \`mover\` has “sunk” into a fixed wall \`wall\` (both are \`{ x, y, width, height }\`, and the Y axis points down). Write \`resolveRectOverlap(mover, wall)\`:
push the hero out **by the shortest way**. The algorithm:
1. Find the depth of the overlap along each axis: \`overlapX = Math.min(mover.x + mover.width, wall.x + wall.width) - Math.max(mover.x, wall.x)\`; \`overlapY\` is the same for \`y\` and \`height\`.
2. If \`overlapX <= 0\` or \`overlapY <= 0\`, there is no overlap: change nothing.
3. Otherwise move the hero along the axis where the overlap is **smaller**, by the size of that overlap. The direction: away from the centre of the wall (if the hero's centre is to the left of the wall's centre, we move left, otherwise right; for the Y axis: above means up, otherwise down).

Change only \`mover\`; the wall does not move.`,
      hints: [
        "The hero's centre along X: `mover.x + mover.width / 2`, and the wall's centre: `wall.x + wall.width / 2`. If the first is smaller, the shift is negative.",
        "First compare `overlapX < overlapY`: if so, change `mover.x`, otherwise `mover.y`.",
      ],
      starter: "function resolveRectOverlap(mover, wall) {\n  // Your code\n}\n",
      solution: `function resolveRectOverlap(mover, wall) {
  const overlapX =
    Math.min(mover.x + mover.width, wall.x + wall.width) - Math.max(mover.x, wall.x);
  const overlapY =
    Math.min(mover.y + mover.height, wall.y + wall.height) - Math.max(mover.y, wall.y);

  if (overlapX <= 0 || overlapY <= 0) return;

  if (overlapX < overlapY) {
    const fromLeft = mover.x + mover.width / 2 < wall.x + wall.width / 2;
    mover.x += fromLeft ? -overlapX : overlapX;
  } else {
    const fromTop = mover.y + mover.height / 2 < wall.y + wall.height / 2;
    mover.y += fromTop ? -overlapY : overlapY;
  }
}
`,
      tests: [
        {
          name: "The hero went into the wall from the left: pushed out to the left",
          code: `${wallAndOverlaps} const mover = { x: 2, y: 12, width: 10, height: 4 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 0, y: 12, width: 10, height: 4 });`,
        },
        {
          name: "The hero went in from the right: pushed out to the right",
          code: `${wallAndOverlaps} const mover = { x: 18, y: 12, width: 6, height: 4 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 20, y: 12, width: 6, height: 4 });`,
        },
        {
          name: "The hero fell onto the wall from above: pushed out upwards",
          code: `${wallAndOverlaps} const mover = { x: 12, y: 2, width: 4, height: 10 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 12, y: 0, width: 4, height: 10 });`,
        },
        {
          name: "The hero went in from below: pushed out downwards",
          code: `${wallAndOverlaps} const mover = { x: 12, y: 18, width: 4, height: 6 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 12, y: 20, width: 4, height: 6 });`,
        },
        {
          name: "After the push there is no overlap, and the wall has not moved",
          code: `${wallAndOverlaps} const movers = [{ x: 2, y: 12, width: 10, height: 4 }, { x: 18, y: 12, width: 6, height: 4 }, { x: 12, y: 2, width: 4, height: 10 }, { x: 12, y: 18, width: 4, height: 6 }]; for (const mover of movers) { resolveRectOverlap(mover, wall); expect(overlaps(mover, wall)).toBe(false); } expect(wall).toEqual({ x: 10, y: 10, width: 10, height: 10 });`,
        },
        {
          name: "With no overlap (and when touching) nothing changes",
          code: `${wallAndOverlaps} const far = { x: 0, y: 0, width: 5, height: 5 }; const touching = { x: 0, y: 10, width: 10, height: 10 }; resolveRectOverlap(far, wall); resolveRectOverlap(touching, wall); expect(far).toEqual({ x: 0, y: 0, width: 5, height: 5 }); expect(touching).toEqual({ x: 0, y: 10, width: 10, height: 10 });`,
        },
      ],
    },
    {
      id: "game-collision-response-3",
      type: "order",
      title: "The order of handling a collision",
      prompt:
        "Put the steps of handling a collision in the order in which a game carries them out in one step of physics.",
      items: [
        "Find the things that overlap (detection)",
        "Push the things out of the overlap by the shortest way",
        "Change the velocities: stop, bounce or pass the motion on",
        "Tell the game about the event: a sound, damage, points",
      ],
      explanation:
        "First you have to learn that there is a collision. Then the position is corrected, so that the things do not get stuck in each other. After that the velocities change (otherwise a thing will go on “pressing” on the wall). Last come the consequences for the game: the sound of the blow, damage, points.",
    },
    {
      id: "game-collision-response-4",
      type: "code",
      language: "javascript",
      title: "Billiards on one line",
      prompt: `Two balls roll along one straight line and collide elastically. The masses \`m1\`, \`m2\` and the velocities before the blow \`v1\`, \`v2\` are known (the sign shows the direction).
Write \`elasticCollision1D(m1, v1, m2, v2)\`: it returns an array \`[new v1, new v2]\` by the formulas that follow from the conservation of momentum and of energy:
\`\`\`
new v1 = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2)
new v2 = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2)
\`\`\``,
      hints: [
        "First save `total = m1 + m2`, then work out the two formulas and return them in an array.",
        "A check: with equal masses the balls simply swap velocities.",
      ],
      starter:
        "function elasticCollision1D(m1, v1, m2, v2) {\n  // Return [new v1, new v2]\n}\n",
      solution: `function elasticCollision1D(m1, v1, m2, v2) {
  const total = m1 + m2;
  const newV1 = ((m1 - m2) * v1 + 2 * m2 * v2) / total;
  const newV2 = ((m2 - m1) * v2 + 2 * m1 * v1) / total;

  return [newV1, newV2];
}
`,
      tests: [
        {
          name: "Equal masses swap velocities",
          code: "expect(elasticCollision1D(1, 5, 1, -3)).toEqual([-3, 5]);",
        },
        {
          name: "A heavy ball (3) hits a light one (1) at rest",
          code: "expect(elasticCollision1D(3, 4, 1, 0)).toEqual([2, 6]);",
        },
        {
          name: "A light ball bounces off a heavy one",
          code: "expect(elasticCollision1D(1, 4, 3, 0)).toEqual([-2, 2]);",
        },
        {
          name: "Momentum and energy are conserved",
          code: "const [a, b] = elasticCollision1D(2, 3, 5, -1); expect(2 * a + 5 * b).toBeCloseTo(2 * 3 + 5 * -1, 10); expect(0.5 * 2 * a * a + 0.5 * 5 * b * b).toBeCloseTo(0.5 * 2 * 9 + 0.5 * 5 * 1, 10);",
        },
        {
          name: "The relative velocity changes sign (an elastic blow)",
          code: "const [a, b] = elasticCollision1D(2, 3, 5, -1); expect(b - a).toBeCloseTo(-(-1 - 3), 10);",
        },
        {
          name: "A huge mass works like a wall",
          code: "const [a, b] = elasticCollision1D(1, 10, 1e9, 0); expect(a).toBeCloseTo(-10, 4); expect(b).toBeCloseTo(0, 4);",
        },
      ],
    },
    {
      id: "game-collision-response-5",
      type: "number",
      title: "Restitution from a height",
      prompt: `A ball was dropped from a height of 10 metres, and after hitting the floor it bounced up 2.5 metres. What is the coefficient of restitution (\`restitution\`) of this blow?
A hint: the height of the rise is proportional to the **square** of the velocity, and the coefficient of restitution is the ratio of the velocities after and before the blow.`,
      answer: 0.5,
      tolerance: 0.01,
      explanation:
        "The height is proportional to the square of the velocity, so the ratio of the heights equals the square of the coefficient: 2.5 ÷ 10 = 0.25 = e². So e = √0.25 = 0.5. The velocity after the blow is half as great, and the bounce is a quarter as high.",
    },
  ],
  quiz: [
    {
      prompt: "What do the values 0 and 1 of the coefficient of restitution mean?",
      options: [
        "0: the thing does not bounce at all (like clay); 1: a perfectly elastic bounce with no loss",
        "0 is the heaviest thing, 1 is the lightest",
        "0: the thing is invisible; 1: it is visible",
        "There is no difference: they are the same",
      ],
      correct: 0,
      explanation:
        "The velocity after the blow equals the velocity before it multiplied by the coefficient. In games it is chosen by eye: 0.3 is a limp ball, 0.6 a lively one, 0.9 a very bouncy one.",
    },
    {
      prompt:
        "Why, in a bounce off a wall, is the velocity reversed only when the thing is flying TOWARDS the wall?",
      options: [
        "Otherwise, while the ball is “inside” the wall, the velocity would be reversed every frame, and the ball would tremble and stick",
        "To save memory",
        "Because otherwise the ball would speed up",
        "It is only for looks",
      ],
      correct: 0,
      explanation:
        "We have already corrected the position, so a second reversal is needless: it would send the ball back into the wall. A simple condition on the sign of the velocity solves the problem.",
    },
    {
      prompt: "Along which axis is a rectangle pushed out of a wall?",
      options: [
        "Along the axis where the overlap is smaller: that is the shortest way out",
        "Always horizontally",
        "Always vertically",
        "Along the axis with the greater overlap",
      ],
      correct: 0,
      explanation:
        "If the hero went into the wall by 2 units sideways and 8 units down, it is simpler to push the hero 2 to the side than 8 up: otherwise the hero “teleports” an unexpected distance.",
    },
    {
      prompt: "What is conserved in an elastic collision of two balls?",
      options: [
        "The total momentum (mass × velocity) and the total energy of motion",
        "Only the colour of the balls",
        "The velocity of each ball",
        "Nothing: they always stop",
      ],
      correct: 0,
      explanation:
        "From these two “conservation laws” come the formulas for the new velocities. If part of the energy goes into heat and deformation (an inelastic blow), a coefficient of restitution less than 1 is used.",
    },
    {
      prompt: "What happens if a light ball hits a very heavy one at rest?",
      options: [
        "The light one bounces back at almost the same speed, and the heavy one hardly moves",
        "The heavy one flies off, and the light one stays where it was",
        "Both stop",
        "Both fly forward at the same speed",
      ],
      correct: 0,
      explanation:
        "So heavy a thing is in effect a wall. That is why the simple formula `−v × e` can be used for a bounce off fixed walls: a wall with infinite mass does not move.",
    },
  ],
};
