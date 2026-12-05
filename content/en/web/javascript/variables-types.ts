import type { Lesson } from "@/content/schema";

export const variablesTypes: Lesson = {
  id: "web-variables-types",
  slug: "variables-types",
  title: "Variables and data types",
  summary: "How a program remembers values, and how numbers differ from strings.",
  minutes: 40,
  tasks: [
    {
      id: "web-variables-types-1",
      type: "code",
      language: "javascript",
      title: "A member's card",
      prompt: `Declare three variables:
- \`userName\`, a string with any name;
- \`age\`, a number of years;
- \`isStudent\`, \`true\` or \`false\`.`,
      hints: [
        'For values that will not change, use `const`: `const city = "Leeds";`.',
        "A string is written in quotes, while a number and `true`/`false` have none.",
      ],
      starter: "// Declare the variables below\n",
      solution: 'const userName = "Lena";\nconst age = 27;\nconst isStudent = true;\n',
      tests: [
        {
          name: "userName is a string that is not empty",
          code: 'expect(typeof userName).toBe("string"); expect(userName.length).toBeGreaterThan(0);',
        },
        { name: "age is a number", code: 'expect(typeof age).toBe("number");' },
        { name: "isStudent is true or false", code: 'expect(typeof isStudent).toBe("boolean");' },
      ],
    },
    {
      id: "web-variables-types-2",
      type: "code",
      language: "javascript",
      title: "Adding up a purchase",
      prompt: `The price of one notebook is in the variable \`price\`, and how many there are is in \`count\`.
Put the cost of the whole purchase into the variable \`total\`, and into \`message\` a string like
“To pay: 270 pence”. The number in the string has to come from \`total\`.`,
      hints: [
        "Multiplication is written with an asterisk: `const total = price * count;`.",
        "A value can be put into a string in backticks: `` `To pay: ${total} pence` ``.",
      ],
      starter: "const price = 45;\nconst count = 6;\n\n// Declare total and message\n",
      solution:
        "const price = 45;\nconst count = 6;\n\nconst total = price * count;\nconst message = `To pay: ${total} pence`;\n",
      tests: [
        { name: "total is the price times the count", code: "expect(total).toBe(270);" },
        {
          name: "message is built from total",
          code: 'expect(message).toBe("To pay: 270 pence");',
        },
      ],
    },
    {
      id: "web-variables-types-3",
      type: "code",
      language: "javascript",
      title: "A number out of a string",
      prompt: `A user typed in their age, and the program received the **string** \`"19"\`.
Turn it into a number and put it into \`ageNumber\`. Then put the age a year from now
into \`nextAge\` and print it to the console with \`console.log\`.`,
      hints: [
        'The function `Number("7")` turns a string into the number `7`.',
        'Adding a string and a number without converting glues them together: `"19" + 1` gives `"191"`.',
      ],
      starter: 'const input = "19";\n\n// Your code\n',
      solution:
        'const input = "19";\n\nconst ageNumber = Number(input);\nconst nextAge = ageNumber + 1;\nconsole.log(nextAge);\n',
      tests: [
        { name: "ageNumber is the number 19", code: "expect(ageNumber).toBe(19);" },
        { name: "nextAge is 20", code: "expect(nextAge).toBe(20);" },
        {
          name: "The age a year from now is printed to the console",
          code: 'expect(logs).toContain("20");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is a variable?",
      options: [
        "A named place where a program keeps a value",
        "A button on a page",
        "An error that comes and goes",
        "A file with the browser's settings",
      ],
      correct: 0,
      explanation: "A variable ties a name to a value, so that the value can be reached later.",
    },
    {
      prompt: "How does `let` differ from `const`?",
      options: [
        "`let` is only for numbers, `const` only for strings",
        "A `let` can be given a new value, and a `const` cannot",
        "`const` runs twice as fast",
        "It does not: they are the same thing",
      ],
      correct: 1,
      explanation:
        "`const` declares a name that always points at one value. If the value has to change, take `let`.",
    },
    {
      prompt: 'What type does the value `"42"` have?',
      options: ["`number`", "`boolean`", "`string`", "`undefined`"],
      correct: 2,
      explanation: "Quotes make a string out of digits. A number is written without quotes: `42`.",
    },
    {
      prompt: 'What is the result of `"2" + 3`?',
      options: ["The number `5`", 'The string `"23"`', "An error", "The number `23`"],
      correct: 1,
      explanation: "If one of the two is a string, `+` glues the values into a string.",
    },
    {
      prompt:
        "What does this code print?\n```\nlet score = 10;\nscore = score + 5;\nconsole.log(score);\n```",
      options: ["`10`", "`5`", "`15`", "`score + 5`"],
      correct: 2,
      explanation:
        "The right-hand side is worked out first (`10 + 5`), and then the result is written back into `score`.",
    },
  ],
};
