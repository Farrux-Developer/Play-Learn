import type { Lesson } from "@/content/schema";

export const randomness: Lesson = {
  id: "game-randomness",
  slug: "randomness",
  title: "Randomness and probabilities",
  summary: "How to roll dice in code, pick loot by weights and make luck fair.",
  minutes: 50,
  tasks: [
    {
      id: "game-randomness-1",
      type: "code",
      language: "javascript",
      title: "A roll of the die",
      prompt: `In code luck comes from a function \`random()\`, which returns a number from 0 (inclusive) to 1 (not included). Write
\`rollDie(sides, random)\`: it returns **a whole number from 1 to \`sides\`**, with every value equally likely. The function \`random\`
is passed as an argument (in the game it is \`Math.random\`, in the tests a stand-in).`,
      hints: [
        "Multiply the random number by the number of sides and drop the fraction: `Math.floor(random() * sides)` gives a number from 0 to `sides - 1`.",
        "Add one to get a number from 1 to `sides`.",
      ],
      starter: "function rollDie(sides, random) {\n  // Return a number from 1 to sides\n}\n",
      solution: `function rollDie(sides, random) {
  return Math.floor(random() * sides) + 1;
}
`,
      tests: [
        {
          name: "The smallest random number gives one",
          code: "expect(rollDie(6, () => 0)).toBe(1);",
        },
        {
          name: "Almost one gives the highest side",
          code: "expect(rollDie(6, () => 0.999)).toBe(6); expect(rollDie(20, () => 0.9999)).toBe(20);",
        },
        { name: "The middle of the range", code: "expect(rollDie(6, () => 0.5)).toBe(4);" },
        {
          name: "All the sides come up equally often",
          code: "const counts = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 600; i++) { counts[rollDie(6, () => (i + 0.5) / 600) - 1] += 1; } expect(counts).toEqual([100, 100, 100, 100, 100, 100]);",
        },
      ],
    },
    {
      id: "game-randomness-2",
      type: "code",
      language: "javascript",
      title: "A loot table",
      prompt: `Items of different rarity drop from a chest: common ones often, rare ones seldom. Every item is given a **weight**.
Write \`weightedPick(items, random)\`: \`items\` is an array of \`{ name, weight }\`, and the function returns the \`name\` of the chosen item.
The chance of an item is its weight divided by the sum of all the weights. The algorithm: find the sum of the weights, multiply it by \`random()\`, and then go through the items,
adding up the weight, and return the first one whose running total is **greater** than that number.`,
      hints: [
        "The total weight: `items.reduce((sum, item) => sum + item.weight, 0)`.",
        "The roll: `const roll = random() * total;`. Then `let passed = 0;` and for every item `passed += item.weight; if (roll < passed) return item.name;`.",
      ],
      starter: "function weightedPick(items, random) {\n  // Return the name of the item\n}\n",
      solution: `function weightedPick(items, random) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  const roll = random() * total;

  let passed = 0;
  for (const item of items) {
    passed += item.weight;
    if (roll < passed) return item.name;
  }

  return items[items.length - 1].name;
}
`,
      tests: [
        {
          name: "The borders between the items",
          code: 'const loot = [{ name: "common", weight: 70 }, { name: "rare", weight: 25 }, { name: "epic", weight: 5 }]; expect(weightedPick(loot, () => 0)).toBe("common"); expect(weightedPick(loot, () => 0.69)).toBe("common"); expect(weightedPick(loot, () => 0.7)).toBe("rare"); expect(weightedPick(loot, () => 0.94)).toBe("rare"); expect(weightedPick(loot, () => 0.95)).toBe("epic"); expect(weightedPick(loot, () => 0.999)).toBe("epic");',
        },
        {
          name: "The frequencies match the weights",
          code: 'const loot = [{ name: "a", weight: 3 }, { name: "b", weight: 1 }]; const counts = { a: 0, b: 0 }; for (let i = 0; i < 400; i++) { counts[weightedPick(loot, () => (i + 0.5) / 400)] += 1; } expect(counts).toEqual({ a: 300, b: 100 });',
        },
        {
          name: "A weight need not be whole, nor the weights add up to 100",
          code: 'expect(weightedPick([{ name: "x", weight: 0.5 }, { name: "y", weight: 0.5 }], () => 0.6)).toBe("y");',
        },
      ],
    },
    {
      id: "game-randomness-3",
      type: "code",
      language: "javascript",
      title: "Protection from bad luck",
      prompt: `Nothing angers a player like a long run of bad luck: a hundred attempts in a row and nothing. So designers add “protection from bad luck”:
after a certain number of failures the chance starts to grow. Write \`dropChance(failures, baseChance, pityStart, step)\`, the chance of success
after \`failures\` failures in a row:
- while \`failures < pityStart\` the chance equals \`baseChance\`;
- from \`pityStart\` on, the chance grows by \`step\` with every further failure: \`baseChance + (failures − pityStart + 1) × step\`;
- but it is never above 1 (that is, 100%).`,
      hints: [
        "First check `if (failures < pityStart) return baseChance;`.",
        "Otherwise work out the bonus `(failures - pityStart + 1) * step` and limit the result with `Math.min(1, …)`.",
      ],
      starter:
        "function dropChance(failures, baseChance, pityStart, step) {\n  // Return a chance from 0 to 1\n}\n",
      solution: `function dropChance(failures, baseChance, pityStart, step) {
  if (failures < pityStart) return baseChance;

  return Math.min(1, baseChance + (failures - pityStart + 1) * step);
}
`,
      tests: [
        {
          name: "Before the threshold the chance is the usual one",
          code: "expect(dropChance(0, 0.02, 50, 0.05)).toBeCloseTo(0.02, 10); expect(dropChance(49, 0.02, 50, 0.05)).toBeCloseTo(0.02, 10);",
        },
        {
          name: "From the threshold the chance starts to grow",
          code: "expect(dropChance(50, 0.02, 50, 0.05)).toBeCloseTo(0.07, 10); expect(dropChance(51, 0.02, 50, 0.05)).toBeCloseTo(0.12, 10); expect(dropChance(59, 0.02, 50, 0.05)).toBeCloseTo(0.52, 10);",
        },
        {
          name: "The chance does not go above 100%",
          code: "expect(dropChance(69, 0.02, 50, 0.05)).toBe(1); expect(dropChance(500, 0.02, 50, 0.05)).toBe(1);",
        },
      ],
    },
    {
      id: "game-randomness-4",
      type: "code",
      language: "javascript",
      title: "Randomness that can be repeated",
      prompt: `Sometimes you need “randomness” that can be repeated: the daily task is the same for all players, a recording of a game can be replayed, a bug
is easy to find. For this there are **seeded generators**: from the same seed number they give the same sequence.
Write \`createRng(seed)\`, a linear congruential generator: it keeps a state \`state = seed\`; on every call it
works out \`state = (state * 1664525 + 1013904223) % 4294967296\` and returns \`state / 4294967296\` (a number from 0 to 1).
It returns a function with no arguments.`,
      hints: [
        "The state is kept in a variable inside `createRng`, and the returned function updates it (a closure).",
        "The numbers here are small enough to be calculated exactly in a `number`: the product `state * 1664525` does not go above `2⁵³`.",
      ],
      starter: "function createRng(seed) {\n  // Return the generator function\n}\n",
      solution: `function createRng(seed) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;

    return state / 4294967296;
  };
}
`,
      tests: [
        {
          name: "The first number matches the formula",
          code: "const random = createRng(1); expect(random()).toBe(((1 * 1664525 + 1013904223) % 4294967296) / 4294967296);",
        },
        {
          name: "The same seed gives the same sequence",
          code: "const a = createRng(42); const b = createRng(42); const first = [a(), a(), a(), a()]; const second = [b(), b(), b(), b()]; expect(first).toEqual(second);",
        },
        {
          name: "Different seeds give different sequences",
          code: "expect(createRng(1)()).not.toBe(createRng(2)());",
        },
        {
          name: "The numbers lie in the range from 0 to 1 and do not repeat in a row",
          code: "const random = createRng(7); let previous = -1; for (let i = 0; i < 1000; i++) { const value = random(); expect(value >= 0 && value < 1).toBe(true); expect(value).not.toBe(previous); previous = value; }",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How do you get a random whole number from 1 to 6 out of `Math.random()`?",
      options: [
        "`Math.floor(Math.random() * 6) + 1`",
        "`Math.random() * 6`",
        "`Math.round(Math.random() + 6)`",
        "`Math.floor(Math.random() * 7)`",
      ],
      correct: 0,
      explanation:
        "`Math.random() * 6` gives a number from 0 to almost 6, `Math.floor` drops the fraction (0…5), and `+ 1` shifts the range to 1…6.",
    },
    {
      prompt:
        "A player rolled a die five times in a row and got a 6 every time. What is the chance of a six on the sixth roll?",
      options: [
        "The same as always: 1/6, a die has no memory",
        "Less: “it is time for another number”",
        "More: “sixes are on a run”",
        "Zero",
      ],
      correct: 0,
      explanation:
        "Independent events do not remember the past. The thought “now something else is bound to come up” is the gambler's fallacy, and many people believe it, so designers reckon with that perception.",
    },
    {
      prompt: "What is “protection from bad luck” (a pity timer)?",
      options: [
        "A mechanic that raises the chance of a reward after a run of failures, so that a long streak of bad luck does not upset the player",
        "A button that cancels a purchase",
        "A timer that stops the game",
        "A faster mode of the game",
      ],
      correct: 0,
      explanation:
        "Randomness is fair “on average”, but to one person a run of failures seems unjust. The protection guarantees a reward no later than a certain attempt.",
    },
    {
      prompt: "What is a random number generator with a seed for?",
      options: [
        "To get a “random” sequence that can be repeated: for daily tasks, recordings and finding bugs",
        "To make the numbers more random",
        "To speed the game up",
        "To store passwords",
      ],
      correct: 0,
      explanation:
        "A computer cannot be truly random: it calculates by a formula. That is not a flaw but a chance to repeat a draw, knowing the starting number.",
    },
    {
      prompt:
        "What counts as fair practice if a game has paid “boxes” with random loot?",
      options: [
        "Showing the drop chances openly and putting no pressure on the player, least of all on children",
        "Hiding the chances so that people buy more often",
        "Changing the chances without the player noticing",
        "Offering a purchase straight after a loss",
      ],
      correct: 0,
      explanation:
        "Paid random rewards are close to gambling. Many countries already restrict hidden chances or pressure on minors; an ethical designer stays a step ahead of the law.",
    },
  ],
};
