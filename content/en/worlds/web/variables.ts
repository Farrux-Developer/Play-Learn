import type { Level } from "@/content/world-schema";

export const variables: Level = {
  id: "world-web-variables",
  slug: "variables",
  title: "A bridge of variables",
  goal: "Keep values in variables with `let` and `const`, and change what may be changed.",
  lessonId: "web-variables-types",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Now JavaScript instead of CSS: the language a page thinks and counts in. A program is a list of commands, carried out in order, from top to bottom.",
    },
    {
      type: "say",
      text: "A variable is a box with a name that holds a value. `let length = 4;` means: make a box called `length` and put the number 4 in it.",
    },
    {
      type: "say",
      text: 'What is in a `let` box can be changed later. `const` is a sealed box: its value goes in once. Text, called a string, is written in quotes: `"teal"`.',
    },
    {
      type: "try",
      text: "The command `buildBridge(length, color)` builds a bridge of `length` planks in the colour `color`. Press, and I’ll build a bridge of two planks.",
      button: 'buildBridge(2, "teal")',
      scene: {
        planks: ["solid", "solid", "missing", "missing", "missing", "missing"],
        plankColors: ["teal", "teal", null, null, null, null],
      },
    },
  ],
  challenges: [
    {
      id: "world-web-variables-1",
      kind: "code",
      title: "Two boxes",
      goal: 'Declare `let length` with the value `6`: that many planks reach the island. And `const color` with any colour in quotes, such as `"teal"`.',
      success: "The bridge is built of six planks in your colour.",
      hints: [
        "Which word makes a box whose contents can still change, and which makes a sealed box?",
        "The line `buildBridge(length, color);` takes values from two boxes. Do they exist if nobody declared them above it?",
        "How does a number differ from text when you write it: which value goes in quotes, and which does not?",
      ],
      starter: "// Declare the variables length and color\n\nbuildBridge(length, color);\n",
      solution: 'let length = 6;\nconst color = "teal";\n\nbuildBridge(length, color);\n',
      tests: [
        { name: "length holds the number 6", code: "expect(length).toBe(6);" },
        { name: "color holds a string", code: 'expect(typeof color).toBe("string");' },
        {
          name: "A bridge of six planks",
          code: 'expect(commands).toEqual([{ type: "bridge", length: 6, color }]);',
        },
      ],
    },
    {
      id: "world-web-variables-2",
      kind: "code",
      title: "Three more planks",
      goal: "`planks` holds only 3 planks, so the bridge is short. Without touching the first line, add 3 more: put a new value in `planks`. For fun, try to change `color` too, and read the error.",
      success:
        "`planks` holds six planks, the colour is still orange, and the bridge reaches the island.",
      hints: [
        "Can you put a new value in a box made with `let`? And in one made with `const`?",
        "To get three more, what do you start from: the number 3, or what is already in `planks`?",
        "In a program `=` does not mean “equals” but “put in the box”. What goes to its right if the box must get the old value plus three?",
      ],
      starter:
        'let planks = 3;\nconst color = "orange";\n\n// Add 3 more planks by changing planks\n\nbuildBridge(planks, color);\n',
      solution:
        'let planks = 3;\nconst color = "orange";\n\nplanks = planks + 3;\n\nbuildBridge(planks, color);\n',
      tests: [
        { name: "planks holds six planks", code: "expect(planks).toBe(6);" },
        { name: "The colour is still orange", code: 'expect(color).toBe("orange");' },
        {
          name: "A bridge of six orange planks",
          code: 'expect(commands).toEqual([{ type: "bridge", length: 6, color: "orange" }]);',
        },
      ],
    },
  ],
};
