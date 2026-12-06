import type { Lesson } from "@/content/schema";

const rectsOverlapCode = `function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
`;

export const collisionDetection: Lesson = {
  id: "game-collision-detection",
  slug: "collision-detection",
  title: "Collision detection",
  summary:
    "How a game learns that two things have touched: boxes, circles and going through the pairs.",
  minutes: 55,
  tasks: [
    {
      id: "game-collision-detection-1",
      type: "code",
      language: "javascript",
      title: "Do the rectangles overlap",
      prompt: `A rectangle is given by an object \`{ x, y, width, height }\`, where \`(x, y)\` is the corner with the **smallest** coordinates. Write \`rectsOverlap(a, b)\`:
it returns \`true\` if the rectangles lie over one another, and \`false\` otherwise. Rectangles overlap when their segments overlap
**both along the X axis and along the Y axis**. If they only touch at the edges, that does not count as overlapping.`,
      hints: [
        "Along the X axis the segments overlap when `a.x < b.x + b.width` **and** `a.x + a.width > b.x`.",
        "The same for the Y axis with `y` and `height`. Join the four conditions with `&&`.",
      ],
      starter: "function rectsOverlap(a, b) {\n  // Return true or false\n}\n",
      solution: rectsOverlapCode,
      tests: [
        {
          name: "Rectangles that overlap",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 2, y: 2, width: 4, height: 4 })).toBe(true);",
        },
        {
          name: "Apart along the X axis",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 10, y: 0, width: 4, height: 4 })).toBe(false);",
        },
        {
          name: "Apart along the Y axis (they overlap along X)",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 1, y: 10, width: 4, height: 4 })).toBe(false);",
        },
        {
          name: "Touching at an edge is not overlapping",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 4, y: 0, width: 4, height: 4 })).toBe(false); expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 0, y: 4, width: 4, height: 4 })).toBe(false);",
        },
        {
          name: "One inside the other, in either order",
          code: "const big = { x: 0, y: 0, width: 10, height: 10 }; const small = { x: 3, y: 3, width: 2, height: 2 }; expect(rectsOverlap(big, small)).toBe(true); expect(rectsOverlap(small, big)).toBe(true);",
        },
      ],
    },
    {
      id: "game-collision-detection-2",
      type: "code",
      language: "javascript",
      title: "Do the circles overlap",
      prompt: `A circle is given by an object \`{ x, y, radius }\`, where \`(x, y)\` is the centre. Two circles overlap when the distance between the centres is **less than the sum of the radii**.
Write \`circlesOverlap(a, b)\`. There is no need to take the root of the sum of the squares: compare the **squares** of the quantities. The squared distance is \`dx * dx + dy * dy\`,
where \`dx\` and \`dy\` are the differences of the centres' coordinates. Circles that only touch do not overlap.`,
      hints: [
        "`const dx = a.x - b.x; const dy = a.y - b.y; const sum = a.radius + b.radius;`.",
        "The result: `dx * dx + dy * dy < sum * sum`.",
      ],
      starter: "function circlesOverlap(a, b) {\n  // Return true or false\n}\n",
      solution: `function circlesOverlap(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const radii = a.radius + b.radius;

  return dx * dx + dy * dy < radii * radii;
}
`,
      tests: [
        {
          name: "The circles overlap",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 3 }, { x: 4, y: 0, radius: 3 })).toBe(true);",
        },
        {
          name: "The circles are far apart",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 3 }, { x: 10, y: 0, radius: 3 })).toBe(false);",
        },
        {
          name: "Touching is not overlapping (a distance of 5 = 2 + 3)",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 2 }, { x: 3, y: 4, radius: 3 })).toBe(false);",
        },
        {
          name: "Circles on a diagonal",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 2 }, { x: 2, y: 2, radius: 1.5 })).toBe(true); expect(circlesOverlap({ x: 0, y: 0, radius: 1 }, { x: 2, y: 2, radius: 1 })).toBe(false);",
        },
        {
          name: "The same centre",
          code: "expect(circlesOverlap({ x: 5, y: 5, radius: 1 }, { x: 5, y: 5, radius: 4 })).toBe(true);",
        },
      ],
    },
    {
      id: "game-collision-detection-3",
      type: "code",
      language: "javascript",
      title: "A circle against a rectangle",
      prompt: `A round hero (a circle) has come up to a wall (a rectangle). Write \`circleHitsRect(circle, rect)\`. The algorithm:
1. Find **the point of the rectangle nearest to the centre of the circle**: \`nearestX\` is \`circle.x\` “clamped” between \`rect.x\` and \`rect.x + rect.width\`; \`nearestY\` is the same along the Y axis.
2. Work out the distance from the centre of the circle to that point (squared).
3. If it is **less** than \`radius * radius\`, the circle overlaps the rectangle.

\`Math.max(min, Math.min(value, max))\` helps to “clamp” a value between limits.`,
      hints: [
        "`const nearestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));` and the same for Y.",
        "If the centre of the circle is inside the rectangle, the nearest point is the centre itself, the distance is 0, and the result is `true`.",
      ],
      starter: "function circleHitsRect(circle, rect) {\n  // Return true or false\n}\n",
      solution: `function circleHitsRect(circle, rect) {
  const nearestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - nearestX;
  const dy = circle.y - nearestY;

  return dx * dx + dy * dy < circle.radius * circle.radius;
}
`,
      tests: [
        {
          name: "The centre of the circle is inside the rectangle",
          code: "expect(circleHitsRect({ x: 5, y: 5, radius: 1 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(true);",
        },
        {
          name: "The circle reaches over a side",
          code: "expect(circleHitsRect({ x: -2, y: 5, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(true);",
        },
        {
          name: "The circle stands beside it and does not reach",
          code: "expect(circleHitsRect({ x: -4, y: 5, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(false);",
        },
        {
          name: "Near a corner: the box round the circle touches, and the circle itself does not",
          code: "expect(circleHitsRect({ x: -2, y: -2, radius: 2.5 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(false); expect(circleHitsRect({ x: -2, y: -2, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(true);",
        },
        {
          name: "Touching is not overlapping",
          code: "expect(circleHitsRect({ x: -3, y: 5, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(false);",
        },
        {
          name: "A large circle covers a small rectangle",
          code: "expect(circleHitsRect({ x: 5, y: 5, radius: 20 }, { x: 4, y: 4, width: 1, height: 1 })).toBe(true);",
        },
      ],
    },
    {
      id: "game-collision-detection-4",
      type: "code",
      language: "javascript",
      title: "All the pairs",
      prompt: `There are many things in the scene. Write \`findCollisions(objects)\`. Every thing is a rectangle with a field \`id\`: \`{ id, x, y, width, height }\`.
The function returns a list of pairs \`[idA, idB]\` for all the things that overlap. Every pair has to be returned **once**, in the order of the things in the input list
(\`[idA, idB]\`, where \`A\` comes earlier in the list than \`B\`), and a thing need not be checked against itself. The function \`rectsOverlap\` is already written.`,
      hints: [
        "Two nested loops: the outer `i` from 0, and the inner `j` starting at `i + 1`. Then every pair is met once, and there are no pairs of “a thing with itself”.",
        "If `rectsOverlap(objects[i], objects[j])`, add `[objects[i].id, objects[j].id]` to the result.",
      ],
      starter: `${rectsOverlapCode}
function findCollisions(objects) {
  // Return a list of pairs [idA, idB]
}
`,
      solution: `${rectsOverlapCode}
function findCollisions(objects) {
  const pairs = [];
  for (let i = 0; i < objects.length; i++) {
    for (let j = i + 1; j < objects.length; j++) {
      if (rectsOverlap(objects[i], objects[j])) {
        pairs.push([objects[i].id, objects[j].id]);
      }
    }
  }

  return pairs;
}
`,
      tests: [
        {
          name: "One overlapping pair out of three things",
          code: "const objects = [{ id: 'a', x: 0, y: 0, width: 4, height: 4 }, { id: 'b', x: 3, y: 3, width: 4, height: 4 }, { id: 'c', x: 20, y: 20, width: 2, height: 2 }]; expect(findCollisions(objects)).toEqual([['a', 'b']]);",
        },
        {
          name: "A chain: a with b and b with c, but not a with c",
          code: "const objects = [{ id: 'a', x: 0, y: 0, width: 4, height: 4 }, { id: 'b', x: 3, y: 0, width: 4, height: 4 }, { id: 'c', x: 6, y: 0, width: 4, height: 4 }]; expect(findCollisions(objects)).toEqual([['a', 'b'], ['b', 'c']]);",
        },
        {
          name: "All three overlap: three pairs, each once",
          code: "const objects = [{ id: 'a', x: 0, y: 0, width: 5, height: 5 }, { id: 'b', x: 1, y: 1, width: 5, height: 5 }, { id: 'c', x: 2, y: 2, width: 5, height: 5 }]; expect(findCollisions(objects)).toEqual([['a', 'b'], ['a', 'c'], ['b', 'c']]);",
        },
        {
          name: "An empty list and a single thing",
          code: "expect(findCollisions([])).toEqual([]); expect(findCollisions([{ id: 'a', x: 0, y: 0, width: 1, height: 1 }])).toEqual([]);",
        },
      ],
    },
    {
      id: "game-collision-detection-5",
      type: "number",
      title: "How many checks",
      prompt: `There are 100 things in the scene, and each has to be checked for a collision with every other. Every pair is checked once.
How many pairs have to be checked in one step of physics? (A hint: the first thing has 99 “partners”, the second has 98 new ones left, the third 97, and so on.)`,
      answer: 4950,
      explanation:
        "The sum 99 + 98 + … + 1 equals 100 × 99 ÷ 2 = 4950. The general formula: n × (n − 1) ÷ 2. For 1000 things that is already 499,500 pairs on every step, 60 times a second. So for large scenes ways are devised of sifting out things known to be far apart (in the last lesson of the module).",
    },
  ],
  quiz: [
    {
      prompt:
        "Why are simple shapes (boxes, circles) used to check collisions, and not the exact shape of the model?",
      options: [
        "Simple shapes are calculated hundreds of times faster, and their accuracy is usually enough for a game",
        "The exact shape cannot be drawn",
        "The browser requires it",
        "Because real collisions are never exact",
      ],
      correct: 0,
      explanation:
        "A model of thousands of triangles cannot be compared pair by pair 60 times a second. So a simpler “invisible box” is built round a thing, and the boxes are collided. Sometimes an exact check is added only for the pairs whose boxes overlapped.",
    },
    {
      prompt: "When do two rectangles with sides along the axes overlap?",
      options: [
        "When their segments overlap both along the X axis and along the Y axis",
        "When they overlap along the X axis or along the Y axis (one is enough)",
        "When they have the same area",
        "When they share a corner",
      ],
      correct: 0,
      explanation:
        "If they are “apart” along even one axis (one is wholly to the left of the other, or above it), there is no overlap. So the condition requires both axes at once: `&&`, not `||`.",
    },
    {
      prompt:
        "Why are the squares of distances compared in the check for circles, and not the distances themselves?",
      options: [
        "So as not to take a square root: it is slower, and the result of the comparison is the same",
        "Because a distance cannot be calculated",
        "Because squares are always greater",
        "For the beauty of the notation",
      ],
      correct: 0,
      explanation:
        "If one positive number is less than another, their squares are related in the same way. A root in a collision check is called thousands of times a frame, so the saving shows.",
    },
    {
      prompt: "What is “tunnelling” in game physics?",
      options: [
        "A fast small thing flies over a thin wall in one step and never overlaps it",
        "An underground level",
        "An error in loading textures",
        "A technique for speeding up drawing",
      ],
      correct: 0,
      explanation:
        "If a bullet covers 10 units in a step and the wall is 2 thick, on one step the bullet is in front of the wall and on the next already behind it. The cures are short steps, thick walls or checking the whole path covered with a ray.",
    },
    {
      prompt: "Why does going through all the pairs of things become slow in large scenes?",
      options: [
        "The number of pairs grows as the square of the number of things: 100 things give 4950 pairs, and 1000 almost 500 thousand",
        "Pairs cannot be counted on a computer",
        "The number of pairs grows by one with every thing",
        "Large scenes are not supported",
      ],
      correct: 0,
      explanation:
        "Doubling the number of things makes about four times as many checks. So large games divide space into cells and check only near neighbours.",
    },
  ],
};
