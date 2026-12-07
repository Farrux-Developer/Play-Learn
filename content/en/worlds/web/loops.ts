import type { Level } from "@/content/world-schema";

export const loops: Level = {
  id: "world-web-loops",
  slug: "loops",
  title: "The loop builder",
  goal: "Repeat commands with a `for` loop, and choose what to do with an `if` condition.",
  lessonId: "web-conditions-loops",
  scene: { gap: 8, slots: 8 },
  mentor: [
    {
      type: "say",
      text: "Eight planks in eight identical lines is dull. A loop is the command “repeat”: it runs the same lines many times.",
    },
    {
      type: "say",
      text: "`for (let i = 0; i < 8; i++) { ... }` means: start a counter `i` at zero; while `i` is less than 8, run what is in the curly braces; after each time, add one to `i`.",
    },
    {
      type: "try",
      text: "The command `placePlank(i)` lays plank number `i`. Planks are counted from zero. Press, and I’ll lay plank number 0.",
      button: "placePlank(0)",
      scene: {
        planks: [
          "solid",
          "missing",
          "missing",
          "missing",
          "missing",
          "missing",
          "missing",
          "missing",
        ],
      },
    },
    {
      type: "say",
      text: "The condition `if (...) { ... } else { ... }` runs the first block when the question in brackets is true, and the second when it is not. `i % 2 === 0` asks whether `i` divides by 2 with nothing left over: whether it is even.",
    },
  ],
  challenges: [
    {
      id: "world-web-loops-1",
      kind: "code",
      title: "Eight planks",
      goal: "Use a loop to lay the planks numbered 0 to 7, one `placePlank` command for each step.",
      success: "Eight planks lie in order, from plank zero to plank seven.",
      hints: [
        "How many times must the same command be repeated, and which construction can repeat?",
        "Which number does the counter start at, if the first plank is number 0, and on what condition should the loop stop after the seventh?",
        "What changes from plank to plank in the command `placePlank(...)`, and how do you pass it the counter’s current value?",
      ],
      starter: "// Lay the planks numbered 0 to 7\nplacePlank(0);\n",
      solution: "for (let i = 0; i < 8; i++) {\n  placePlank(i);\n}\n",
      tests: [
        { name: "Eight planks", code: "expect(commands.length).toBe(8);" },
        {
          name: "Numbers 0 to 7, in order",
          code: "expect(commands.map((command) => command.index)).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);",
        },
      ],
    },
    {
      id: "world-web-loops-2",
      kind: "code",
      title: "A striped bridge",
      goal: 'Make the bridge striped: even planks `"orange"`, odd ones `"teal"`. The colour is the second value: `placePlank(i, "orange")`.',
      success: "Eight planks alternate: orange, teal, orange, and so on.",
      hints: [
        "Which construction runs code only when a question is true, and which adds “otherwise”?",
        "How do you ask a number whether it is even: what is left over when an even number is divided by 2?",
        "The loop needs two different commands. How do you make only one of them run on each step?",
      ],
      starter:
        'for (let i = 0; i < 8; i++) {\n  // Even planks "orange", odd ones "teal"\n  placePlank(i);\n}\n',
      solution:
        'for (let i = 0; i < 8; i++) {\n  if (i % 2 === 0) {\n    placePlank(i, "orange");\n  } else {\n    placePlank(i, "teal");\n  }\n}\n',
      tests: [
        { name: "Eight planks", code: "expect(commands.length).toBe(8);" },
        {
          name: "Even ones orange, odd ones teal",
          code: 'expect(commands.map((command) => command.color)).toEqual(["orange", "teal", "orange", "teal", "orange", "teal", "orange", "teal"]);',
        },
      ],
    },
  ],
};
