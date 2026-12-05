import type { Lesson } from "@/content/schema";

export const levelDesign: Lesson = {
  id: "game-level-design",
  slug: "level-design",
  title: "Level design and teaching the player",
  summary:
    "How to build a level so that it can be finished and teaches the player to play without long explanations.",
  minutes: 55,
  tasks: [
    {
      id: "game-level-design-1",
      type: "code",
      language: "javascript",
      title: "Checking a maze",
      prompt: `A maze level is given as a list of strings: \`#\` is a wall, \`.\` is floor, \`S\` is the start, \`E\` is the exit. Write \`checkLevel(grid)\`:
it returns an array of **problem codes** (empty if the level is in order):
- \`"ragged"\`: the rows differ in length (then return only this code);
- \`"start"\`: there is not exactly one start (exactly one \`S\`);
- \`"exit"\`: there is not exactly one exit (exactly one \`E\`);
- \`"unreachable"\`: the start and the exit are set correctly, but there is no way from \`S\` to \`E\`. You may move between squares up, down, left and right, but not through a wall.

The codes go in the order \`start\`, \`exit\`, \`unreachable\`. To check the path use a breadth-first search (as in the lesson on graphs).`,
      hints: [
        'Count the characters: `grid.join("").split("S").length - 1` is the number of `S`.',
        'Find the coordinates of `S` and `E`, then run a breadth-first search from `S`: a queue of squares and a set of the visited ones (the key of a square is the string `"x,y"`).',
        "The neighbouring squares are the offsets `[0, 1], [0, -1], [1, 0], [-1, 0]`; do not go beyond the edges or into `#`.",
      ],
      starter: "function checkLevel(grid) {\n  // Return an array of problem codes\n}\n",
      solution: `function checkLevel(grid) {
  if (grid.some((row) => row.length !== grid[0].length)) return ["ragged"];

  const cells = grid.join("");
  const starts = cells.split("S").length - 1;
  const exits = cells.split("E").length - 1;
  const problems = [];
  if (starts !== 1) problems.push("start");
  if (exits !== 1) problems.push("exit");
  if (problems.length > 0) return problems;

  let queue = [];
  grid.forEach((row, y) => {
    if (row.includes("S")) queue = [[row.indexOf("S"), y]];
  });
  const seen = new Set([queue[0].join(",")]);

  while (queue.length > 0) {
    const [x, y] = queue.shift();
    if (grid[y][x] === "E") return [];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      const inside = ny >= 0 && ny < grid.length && nx >= 0 && nx < grid[ny].length;
      if (inside && grid[ny][nx] !== "#" && !seen.has(nx + "," + ny)) {
        seen.add(nx + "," + ny);
        queue.push([nx, ny]);
      }
    }
  }

  return ["unreachable"];
}
`,
      tests: [
        {
          name: "A level that can be finished",
          code: 'expect(checkLevel(["S.#.", "..#E", "...."])).toEqual([]);',
        },
        {
          name: "The exit is cut off by a wall",
          code: 'expect(checkLevel(["S#E", "###"])).toEqual(["unreachable"]);',
        },
        {
          name: "No start or no exit",
          code: 'expect(checkLevel(["...", ".E."])).toEqual(["start"]); expect(checkLevel(["S..", "..."])).toEqual(["exit"]); expect(checkLevel(["...", "..."])).toEqual(["start", "exit"]);',
        },
        {
          name: "Several starts",
          code: 'expect(checkLevel(["S.S", "..E"])).toEqual(["start"]);',
        },
        {
          name: "Rows of different length",
          code: 'expect(checkLevel(["S..", "..", "..E"])).toEqual(["ragged"]);',
        },
        {
          name: "The path is long and winding",
          code: 'expect(checkLevel(["S.###", "#.#..", "#.#.#", "#...E"])).toEqual([]);',
        },
      ],
    },
    {
      id: "game-level-design-2",
      type: "code",
      language: "javascript",
      title: "In what order to teach the player",
      prompt: `New mechanics are brought in gradually: you cannot ask for a double jump before the player has mastered the ordinary one. Every mechanic has
**prerequisites**: mechanics the player has to learn earlier. They are described by an object \`{ mechanic: [prerequisites] }\`, for example
\`{ "jump": [], "double jump": ["jump"] }\`. Write \`teachingOrder(mechanics)\`: it returns an array of the names of the mechanics
in the order of teaching, where **every mechanic comes after all its prerequisites**. If the dependencies contain a closed circle (A needs B, and B needs A),
return \`null\`. The exact order among independent mechanics does not matter.`,
      hints: [
        "A depth-first search: for every mechanic first put all its prerequisites in order, then add the mechanic itself.",
        "Keep two sets: `done` (already in the list) and `visiting` (being processed now). If you come back to a mechanic from `visiting`, that is a circle.",
        "If a circle is found, mark it and return `null` at the end.",
      ],
      starter: "function teachingOrder(mechanics) {\n  // Return an array of names or null\n}\n",
      solution: `function teachingOrder(mechanics) {
  const order = [];
  const done = new Set();
  const visiting = new Set();

  function visit(name) {
    if (done.has(name)) return true;
    if (visiting.has(name)) return false;

    visiting.add(name);
    for (const required of mechanics[name] ?? []) {
      if (!visit(required)) return false;
    }
    visiting.delete(name);
    done.add(name);
    order.push(name);

    return true;
  }

  for (const name of Object.keys(mechanics)) {
    if (!visit(name)) return null;
  }

  return order;
}
`,
      tests: [
        {
          name: "Prerequisites always come earlier",
          code: 'const mechanics = { "wall slide": ["wall", "double jump"], "double jump": ["jump"], "wall": ["jump"], "jump": [] }; const order = teachingOrder(mechanics); expect([...order].sort()).toEqual(Object.keys(mechanics).sort()); for (const [name, required] of Object.entries(mechanics)) { for (const need of required) { expect(order.indexOf(need), `${need} before ${name}`).toBeLessThan(order.indexOf(name)); } }',
        },
        {
          name: "Independent mechanics all stay",
          code: 'expect(teachingOrder({ "run": [], "jump": [] }).sort()).toEqual(["jump", "run"]);',
        },
        {
          name: "A closed circle cannot be learnt",
          code: 'expect(teachingOrder({ "a": ["b"], "b": ["a"] })).toBeNull(); expect(teachingOrder({ "a": ["a"] })).toBeNull();',
        },
        {
          name: "A prerequisite not described separately gets into the order too",
          code: 'const order = teachingOrder({ "double jump": ["jump"] }); expect(order).toEqual(["jump", "double jump"]);',
        },
        {
          name: "An empty game has an empty order",
          code: "expect(teachingOrder({})).toEqual([]);",
        },
      ],
    },
    {
      id: "game-level-design-3",
      type: "code",
      language: "javascript",
      title: "Where players get stuck",
      prompt: `After a playtest you have data on every level: \`{ level, tries, wins }\` (how many attempts there were and how many of them ended in a win).
Write \`hardLevels(reports, limit)\`: it returns the **names** of the levels where the share of failures is **strictly greater** than \`limit\`
(for example, 0.6 is 60%), starting with the hardest (by the share of failures, descending; when equal, by name). The share of failures is \`1 − wins / tries\`.
Skip levels with no attempts (\`tries = 0\`).`,
      hints: [
        "First filter the levels that have `tries > 0`.",
        "Add the share of failures to each and sort: `(a, b) => b.failRate - a.failRate || a.level.localeCompare(b.level)`.",
      ],
      starter: "function hardLevels(reports, limit) {\n  // Return an array of level names\n}\n",
      solution: `function hardLevels(reports, limit) {
  return reports
    .filter((report) => report.tries > 0)
    .map((report) => ({ level: report.level, failRate: 1 - report.wins / report.tries }))
    .filter((report) => report.failRate > limit)
    .sort((a, b) => b.failRate - a.failRate || a.level.localeCompare(b.level))
    .map((report) => report.level);
}
`,
      tests: [
        {
          name: "It finds the levels that are too hard",
          code: 'const reports = [{ level: "1-1", tries: 20, wins: 18 }, { level: "1-2", tries: 20, wins: 5 }, { level: "1-3", tries: 10, wins: 2 }, { level: "1-4", tries: 10, wins: 6 }]; expect(hardLevels(reports, 0.6)).toEqual(["1-3", "1-2"]);',
        },
        {
          name: "The order: the hardest first, and by name when equal",
          code: 'const reports = [{ level: "b", tries: 10, wins: 2 }, { level: "a", tries: 10, wins: 2 }, { level: "c", tries: 10, wins: 0 }]; expect(hardLevels(reports, 0.5)).toEqual(["c", "a", "b"]);',
        },
        {
          name: "The limit is strict: exactly limit does not count",
          code: 'expect(hardLevels([{ level: "x", tries: 10, wins: 4 }], 0.6)).toEqual([]);',
        },
        {
          name: "Levels with no attempts are skipped",
          code: 'expect(hardLevels([{ level: "new", tries: 0, wins: 0 }], 0)).toEqual([]);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is the best way to teach a player a new mechanic?",
      options: [
        "Give a safe chance to try it out, then test the skill, and only then make it harder",
        "Show a long text with the rules before the game starts",
        "Explain nothing at all: let them guess",
        "Put them straight into the hardest situation",
      ],
      correct: 0,
      explanation:
        "People learn by doing. The scheme “teach, test, twist” lets a player master a mechanic without reading instructions.",
    },
    {
      prompt: "What does the “twist” mean in the scheme for teaching a mechanic?",
      options: [
        "An unexpected but fair complication of a mechanic already known, which asks for it to be used in a new way",
        "A turn of the camera on the level",
        "A change of the main hero",
        "Removing the mechanic from the game",
      ],
      correct: 0,
      explanation:
        "First the player jumps over pits, then over pits with moving platforms. The familiar takes on a new meaning: the player is interested and not at a loss.",
    },
    {
      prompt: "Why do games have checkpoints?",
      options: [
        "So that after a failure the player does not lose too much progress and give the game up in annoyance",
        "To make the game take longer",
        "To forbid saving",
        "To show adverts",
      ],
      correct: 0,
      explanation:
        "The price of a mistake has to be in proportion to the challenge: a short way back encourages “one more try”, and losing half an hour of progress encourages stopping.",
    },
    {
      prompt: "What does a high share of failures on a particular level in playtests show?",
      options: [
        "The level may be too hard or unclear: you have to find out exactly where players get stuck",
        "That players are lazy",
        "That the level is perfect",
        "That the game has no bugs",
      ],
      correct: 0,
      explanation:
        "The data tell you where to look. But the cause varies: it is too hard, it is not clear what to do, or there is no hint. Watching players explains which.",
    },
    {
      prompt: "How should you watch a player at a playtest?",
      options: [
        "Watch in silence where they get confused, and give no hints: hints hide the faults of the level",
        "Explain every action as the game goes on",
        "Play instead of them",
        "Not watch at all, and only read reviews",
      ],
      correct: 0,
      explanation:
        "If you give hints, you solve the player's problem but not the level's. Everything a person stumbles on without you is what has to be fixed.",
    },
  ],
};
