import type { Lesson } from "@/content/schema";

export const coreLoop: Lesson = {
  id: "game-core-loop",
  slug: "core-loop",
  title: "The core loop and motivation",
  summary:
    "Which repeated actions the interest in a game is built from, and why a player wants to come back.",
  minutes: 45,
  tasks: [
    {
      id: "game-core-loop-1",
      type: "code",
      language: "javascript",
      title: "The Garden of Moon Flowers",
      prompt: `In our game “The Garden of Moon Flowers” the core loop is this: **plant → wait → harvest → plant again**.
Write \`runLoop(actions, coins)\`: it plays through a list of actions and returns \`{ coins, planted, harvested }\`.
The rules:
- \`"plant"\`: planting costs 10 coins. If there are at least 10 coins, take them away and increase \`planted\` (the number of growing flowers). Otherwise nothing is planted;
- \`"harvest"\`: if there is a growing flower (\`planted > 0\`), decrease \`planted\`, add **15** coins and increase \`harvested\`. Otherwise nothing happens;
- \`"wait"\`: nothing happens.
At the start \`planted\` and \`harvested\` are 0.`,
      hints: [
        "Declare `let planted = 0; let harvested = 0;` and go through the actions with the loop `for (const action of actions)`.",
        'Every action has a branch of its own: `if (action === "plant" && coins >= 10) { … }`.',
      ],
      starter: "function runLoop(actions, coins) {\n  // Return { coins, planted, harvested }\n}\n",
      solution: `function runLoop(actions, coins) {
  let planted = 0;
  let harvested = 0;

  for (const action of actions) {
    if (action === "plant" && coins >= 10) {
      coins -= 10;
      planted += 1;
    } else if (action === "harvest" && planted > 0) {
      planted -= 1;
      coins += 15;
      harvested += 1;
    }
  }

  return { coins, planted, harvested };
}
`,
      tests: [
        {
          name: "A full loop makes a profit",
          code: 'expect(runLoop(["plant", "wait", "harvest"], 10)).toEqual({ coins: 15, planted: 0, harvested: 1 });',
        },
        {
          name: "Nothing can be planted without money",
          code: 'expect(runLoop(["plant", "harvest"], 9)).toEqual({ coins: 9, planted: 0, harvested: 0 });',
        },
        {
          name: "A harvest without planting gives nothing",
          code: 'expect(runLoop(["harvest", "harvest"], 5)).toEqual({ coins: 5, planted: 0, harvested: 0 });',
        },
        {
          name: "A growing flower waits to be picked",
          code: 'expect(runLoop(["plant", "plant", "harvest"], 20)).toEqual({ coins: 15, planted: 1, harvested: 1 });',
        },
        {
          name: "Several loops in a row",
          code: 'expect(runLoop(["plant", "harvest", "plant", "harvest", "plant", "harvest"], 10)).toEqual({ coins: 25, planted: 0, harvested: 3 });',
        },
      ],
    },
    {
      id: "game-core-loop-2",
      type: "code",
      language: "javascript",
      title: "The level from experience",
      prompt: `Progress is the main thing that holds a player: “just a little more and a new level”. Write \`levelFromXp(xp, thresholds)\`.
\`thresholds\` is an increasing array of the amounts of experience at which each level starts: \`[0, 100, 250, 500]\` means
that level 1 starts at 0 experience, level 2 at 100, level 3 at 250 and level 4 at 500. Return the number of the level (counting from one).
Beyond the last threshold the level does not grow.`,
      hints: [
        "The level is the number of thresholds that the experience has already reached: `thresholds.filter((limit) => xp >= limit).length`.",
      ],
      starter: "function levelFromXp(xp, thresholds) {\n  // Return the number of the level\n}\n",
      solution: `function levelFromXp(xp, thresholds) {
  return thresholds.filter((limit) => xp >= limit).length;
}
`,
      tests: [
        {
          name: "The start of the game is the first level",
          code: "expect(levelFromXp(0, [0, 100, 250, 500])).toBe(1);",
        },
        {
          name: "A threshold itself belongs to the new level",
          code: "expect(levelFromXp(99, [0, 100, 250, 500])).toBe(1); expect(levelFromXp(100, [0, 100, 250, 500])).toBe(2);",
        },
        {
          name: "The middle of the ladder",
          code: "expect(levelFromXp(260, [0, 100, 250, 500])).toBe(3);",
        },
        {
          name: "Above the last threshold the level does not grow",
          code: "expect(levelFromXp(99999, [0, 100, 250, 500])).toBe(4);",
        },
      ],
    },
    {
      id: "game-core-loop-3",
      type: "code",
      language: "javascript",
      title: "The state of flow",
      prompt: `The psychologist Mihaly Csikszentmihalyi described the **state of flow**: complete absorption, when the difficulty of a task matches a
person's skill. If the task is too easy, boredom comes, and if it is too hard, anxiety. Rate the player's skill (\`skill\`) and
the difficulty of the task (\`challenge\`) on a scale from 1 to 10. Write \`flowState(skill, challenge)\`: find the difference
\`diff = challenge - skill\` and return:
- \`"boredom"\` if \`diff < -1\`;
- \`"anxiety"\` if \`diff > 1\`;
- \`"flow"\` in the other cases.`,
      hints: [
        "First work out `const diff = challenge - skill;`, then check the limits.",
        "The limits belong to “flow”: with `diff` equal to −1 and to 1 the player is still in flow.",
      ],
      starter:
        'function flowState(skill, challenge) {\n  // Return "boredom", "flow" or "anxiety"\n}\n',
      solution: `function flowState(skill, challenge) {
  const diff = challenge - skill;
  if (diff < -1) return "boredom";
  if (diff > 1) return "anxiety";

  return "flow";
}
`,
      tests: [
        {
          name: "A task much easier than the skill is boredom",
          code: 'expect(flowState(8, 3)).toBe("boredom"); expect(flowState(5, 3)).toBe("boredom");',
        },
        {
          name: "Close values are flow",
          code: 'expect(flowState(5, 5)).toBe("flow"); expect(flowState(5, 4)).toBe("flow"); expect(flowState(5, 6)).toBe("flow");',
        },
        {
          name: "A task much harder than the skill is anxiety",
          code: 'expect(flowState(2, 9)).toBe("anxiety"); expect(flowState(5, 7)).toBe("anxiety");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is the core loop of a game?",
      options: [
        "The repeating chain “action → result → reward → new action” around which a game is built",
        "The `for` loop in the code",
        "The level at which the game ends",
        "The settings menu",
      ],
      correct: 0,
      explanation:
        "If repeating the core loop alone is interesting, the game will live. The rest (a story, levelling up) is threaded onto it.",
    },
    {
      prompt: "How does intrinsic motivation differ from extrinsic motivation?",
      options: [
        "Intrinsic is an interest in the activity itself; extrinsic is the wish to get a reward or avoid a punishment",
        "Intrinsic comes from parents, extrinsic from friends",
        "Intrinsic works only in the daytime",
        "They are the same thing",
      ],
      correct: 0,
      explanation:
        "The best games arouse an interest in the activity itself. Rewards (points, badges) help, but when they become the only reason to play, the interest soon fades.",
    },
    {
      prompt:
        "Which of these supports intrinsic motivation (according to self-determination theory)?",
      options: [
        "Autonomy (freedom of choice), mastery (a sense of growing) and meaning (understanding what it is for)",
        "Penalties for missing a day",
        "A time limit on every decision",
        "Hidden rules",
      ],
      correct: 0,
      explanation:
        "People like deciding for themselves, seeing that they are getting better, and feeling that what they do matters.",
    },
    {
      prompt: "What happens if the difficulty of a game is far above the player's skill?",
      options: [
        "The player feels anxiety and will most likely give the game up",
        "The player enters the state of flow",
        "The player gets a reward",
        "Nothing changes",
      ],
      correct: 0,
      explanation:
        "Too great a challenge upsets, and too small a one bores. A good game gets harder little by little as the player's skills grow.",
    },
    {
      prompt:
        "Why is it considered unfair to make a game that punishes a player for missing one day by resetting a “streak”?",
      options: [
        "Such a mechanic presses on anxiety and the fear of loss, not on interest, and pushes people to play against their will",
        "Because streaks cannot be counted in code",
        "Because it is too complicated",
        "Because players like losing progress",
      ],
      correct: 0,
      explanation:
        "Manipulation through guilt and the fear of loss is called a dark pattern. Ethical design rewards coming back and does not punish absence.",
    },
  ],
};
