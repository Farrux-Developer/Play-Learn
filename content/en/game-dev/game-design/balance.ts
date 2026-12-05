import type { Lesson } from "@/content/schema";

export const balance: Lesson = {
  id: "game-balance",
  slug: "balance",
  title: "Balance: numbers and difficulty curves",
  summary:
    "How to choose the numbers so that a game is fair: growing difficulty, the prices of upgrades and “rock, paper, scissors”.",
  minutes: 50,
  tasks: [
    {
      id: "game-balance-1",
      type: "code",
      language: "javascript",
      title: "Enemy health by level",
      prompt: `Difficulty in games usually grows not in a straight line but faster and faster: on every level the enemies are tougher by a fixed percentage.
Write \`enemyHealth(level, base = 50, growth = 1.15)\`: the health of an enemy on the level \`level\` (levels are counted from 1) is
\`base × growth^(level − 1)\`, **rounded** to a whole number (\`Math.round\`). On the first level the health equals \`base\`.`,
      hints: [
        "A power in JavaScript is the operator `**`: `growth ** (level - 1)`.",
        "Default values are written in the brackets: `function enemyHealth(level, base = 50, growth = 1.15)`.",
      ],
      starter: "function enemyHealth(level, base = 50, growth = 1.15) {\n  // Your code\n}\n",
      solution: `function enemyHealth(level, base = 50, growth = 1.15) {
  return Math.round(base * growth ** (level - 1));
}
`,
      tests: [
        { name: "The first level has the base health", code: "expect(enemyHealth(1)).toBe(50);" },
        {
          name: "Growth of 15% a level (66 = 50 × 1.15², 87 = 50 × 1.15⁴)",
          code: "expect(enemyHealth(3)).toBe(66); expect(enemyHealth(5)).toBe(87); expect(enemyHealth(10)).toBe(176);",
        },
        { name: "Growth settings of your own", code: "expect(enemyHealth(3, 100, 2)).toBe(400);" },
      ],
    },
    {
      id: "game-balance-2",
      type: "code",
      language: "javascript",
      title: "Fire, grass and water",
      prompt: `The game has three elements that beat one another in a circle: **fire** burns **grass**, **grass** soaks up
**water**, **water** puts out **fire**. The same elements are a draw. Write \`elementDuel(first, second)\`: it takes the names of the elements
(\`"fire"\`, \`"grass"\`, \`"water"\`) and returns \`"first"\` if the first one won, \`"second"\` if the second did, and \`"draw"\` for a draw.

A “closed” scheme like this, with no strongest element, is called **intransitive balance**.`,
      hints: [
        'It is handy to write down who beats whom in an object: `{ fire: "grass", grass: "water", water: "fire" }`.',
        "If `beats[first] === second`, the first wins; if `beats[second] === first`, the second does.",
      ],
      starter:
        'function elementDuel(first, second) {\n  // Return "first", "second" or "draw"\n}\n',
      solution: `function elementDuel(first, second) {
  const beats = { "fire": "grass", "grass": "water", "water": "fire" };
  if (first === second) return "draw";

  return beats[first] === second ? "first" : "second";
}
`,
      tests: [
        {
          name: "Fire beats grass",
          code: 'expect(elementDuel("fire", "grass")).toBe("first"); expect(elementDuel("grass", "fire")).toBe("second");',
        },
        {
          name: "Grass beats water",
          code: 'expect(elementDuel("grass", "water")).toBe("first"); expect(elementDuel("water", "grass")).toBe("second");',
        },
        {
          name: "Water beats fire",
          code: 'expect(elementDuel("water", "fire")).toBe("first"); expect(elementDuel("fire", "water")).toBe("second");',
        },
        {
          name: "The same elements are a draw",
          code: 'for (const element of ["fire", "grass", "water"]) { expect(elementDuel(element, element)).toBe("draw"); }',
        },
      ],
    },
    {
      id: "game-balance-3",
      type: "code",
      language: "javascript",
      title: "The prices of upgrades",
      prompt: `Upgrades in games cost more every time, so that the player does not buy everything at once. Write two functions:
- \`upgradeCost(level, base, growth)\`: the price of the upgrade number \`level\` (counting from **0**: the first upgrade costs \`base\`):
\`Math.round(base × growth^level)\`;
- \`upgradesAffordable(coins, base, growth)\`: how many upgrades **in a row** (from number zero) the player can buy for \`coins\` coins.
Buy them in order for as long as there is enough money.`,
      hints: [
        "`upgradeCost` is one line: `Math.round(base * growth ** level)`.",
        "In the second function declare `let level = 0;` and repeat a loop: while `coins >= upgradeCost(level, base, growth)`, take the price away and increase `level`.",
      ],
      starter:
        "function upgradeCost(level, base, growth) {\n  // Your code\n}\n\nfunction upgradesAffordable(coins, base, growth) {\n  // Your code\n}\n",
      solution: `function upgradeCost(level, base, growth) {
  return Math.round(base * growth ** level);
}

function upgradesAffordable(coins, base, growth) {
  let level = 0;
  let money = coins;
  while (money >= upgradeCost(level, base, growth)) {
    money -= upgradeCost(level, base, growth);
    level += 1;
  }

  return level;
}
`,
      tests: [
        {
          name: "The prices grow: 10, 15, 23, 34, 51",
          code: "expect([0, 1, 2, 3, 4].map((level) => upgradeCost(level, 10, 1.5))).toEqual([10, 15, 23, 34, 51]);",
        },
        {
          name: "Three upgrades can be bought for 60 coins",
          code: "expect(upgradesAffordable(60, 10, 1.5)).toBe(3);",
        },
        {
          name: "The edges: not enough money and exactly enough",
          code: "expect(upgradesAffordable(9, 10, 1.5)).toBe(0); expect(upgradesAffordable(25, 10, 1.5)).toBe(2); expect(upgradesAffordable(82, 10, 1.5)).toBe(4);",
        },
        { name: "No money, nothing", code: "expect(upgradesAffordable(0, 10, 1.5)).toBe(0);" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is game balance?",
      options: [
        "Choosing the rules and numbers so that the game is fair and interesting and feels just to the player",
        "An equal number of levels and heroes",
        "A way of making a game easy for everyone",
        "The number of frames a second",
      ],
      correct: 0,
      explanation:
        "Balance is not “everything is the same” but “nothing breaks the game and every choice has a point”. The player has to feel that winning depends on their decisions.",
    },
    {
      prompt:
        "Why does the health of enemies usually grow exponentially and not by a fixed number?",
      options: [
        "The player's abilities also grow faster and faster, with levelling up and equipment, and the enemies have to stay a worthy challenge",
        "It is easier to count",
        "Exponential numbers look nicer",
        "The engine requires it",
      ],
      correct: 0,
      explanation:
        "If the enemies get tougher slowly, the player soon overtakes them and gets bored. Growth by a percentage keeps the difficulty level with the hero's development.",
    },
    {
      prompt: "What are “sources and sinks” in a game economy?",
      options: [
        "Sources give the player resources (rewards), sinks take them away (purchases, repairs); their ratio decides whether the resources lose their value",
        "Rivers and lakes on the map",
        "Servers and clients",
        "Files and folders",
      ],
      correct: 0,
      explanation:
        "If there are more sources than sinks, coins pile up and lose their value (inflation). If there are more sinks, the player grows poor. The balance between them is the basis of a game's economy.",
    },
    {
      prompt: "What is intransitive balance (“rock, paper, scissors”) for?",
      options: [
        "So that there is no single best choice: every option is strong against one and weak against another",
        "To make the game shorter",
        "So that whoever moves first always wins",
        "To simplify the code",
      ],
      correct: 0,
      explanation:
        "If one option is stronger than all, everyone chooses only that, and the rest lose their point. A closed scheme keeps the variety.",
    },
    {
      prompt: "What helps most in choosing the numbers of the balance?",
      options: [
        "Calculations in a table and a test on real players (playtests), and then changes based on the results",
        "Choosing numbers at random and hoping for luck",
        "Copying the numbers from someone else's game without checking",
        "Only the developer's opinion",
      ],
      correct: 0,
      explanation:
        "A table shows how the numbers behave in theory, and players show how they feel in practice. The gap between the two is the material for tuning.",
    },
  ],
};
