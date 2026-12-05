import type { Lesson } from "@/content/schema";

export const functions: Lesson = {
  id: "web-functions",
  slug: "functions",
  title: "Functions",
  summary: "How to gather repeated actions into a named block and use it again and again.",
  minutes: 45,
  tasks: [
    {
      id: "web-functions-1",
      type: "code",
      language: "javascript",
      title: "The area of a rectangle",
      prompt: `Write the function \`rectangleArea(width, height)\`: it receives a width and a height and
**returns** the area, which is their product.`,
      hints: [
        "The word `return` hands the result out: `return width * height;`.",
        "The result has to be returned, not printed to the console.",
      ],
      starter: "function rectangleArea(width, height) {\n  // Your code\n}\n",
      solution: "function rectangleArea(width, height) {\n  return width * height;\n}\n",
      tests: [
        { name: "The area of 3 by 4 is 12", code: "expect(rectangleArea(3, 4)).toBe(12);" },
        { name: "The area of 2.5 by 2 is 5", code: "expect(rectangleArea(2.5, 2)).toBe(5);" },
        {
          name: "With a side of zero the area is 0",
          code: "expect(rectangleArea(0, 10)).toBe(0);",
        },
      ],
    },
    {
      id: "web-functions-2",
      type: "code",
      language: "javascript",
      title: "A greeting with a spare name",
      prompt: `The function \`greet(name)\` returns the string “Hello, <name>!”.
If no name is passed, let the word “friend” stand in: \`greet()\` returns “Hello, friend!”.
To do that, give the parameter a default value.`,
      hints: [
        "A default value is written in the brackets of the function: `function f(x = 5) { … }`.",
        "A template is a handy way to build the string: `` `Hello, ${name}!` ``.",
      ],
      starter: "function greet(name) {\n  return `Hello, ${name}!`;\n}\n",
      solution: 'function greet(name = "friend") {\n  return `Hello, ${name}!`;\n}\n',
      tests: [
        {
          name: 'greet("Anna") greets Anna',
          code: 'expect(greet("Anna")).toBe("Hello, Anna!");',
        },
        { name: "greet() speaks to a friend", code: 'expect(greet()).toBe("Hello, friend!");' },
      ],
    },
    {
      id: "web-functions-3",
      type: "code",
      language: "javascript",
      title: "Arrow functions and helper functions",
      prompt: `Finish two functions:
1. The arrow function \`isAdult\`: it receives an age and returns \`true\` if the age is 18 or more.
2. \`applyTwice(fn, value)\`: it receives a **function** \`fn\` and a value, applies \`fn\` to the value
twice in a row and returns the result. For example, \`applyTwice(x => x + 3, 1)\` gives 7.`,
      hints: [
        "An arrow function: `const double = (n) => n * 2;`. A comparison already gives `true` or `false`, so no `if` is needed.",
        "A function can be passed like any value and called inside: `fn(value)`. Twice: `fn(fn(value))`.",
      ],
      starter:
        "const isAdult = (age) => {\n  // Your code\n};\n\nfunction applyTwice(fn, value) {\n  // Your code\n}\n",
      solution: `const isAdult = (age) => age >= 18;

function applyTwice(fn, value) {
  return fn(fn(value));
}
`,
      tests: [
        { name: "At 17, not an adult yet", code: "expect(isAdult(17)).toBe(false);" },
        { name: "At 18, already an adult", code: "expect(isAdult(18)).toBe(true);" },
        {
          name: "applyTwice adds numbers",
          code: "expect(applyTwice((x) => x + 3, 1)).toBe(7);",
        },
        {
          name: "applyTwice works with strings too",
          code: 'expect(applyTwice((s) => s + "!", "Hey")).toBe("Hey!!");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What are functions for?",
      options: [
        "To style the text on a page",
        "To describe an action once and use it many times",
        "To make code run faster",
        "To keep values in the browser",
      ],
      correct: 1,
      explanation:
        "A function is a named block of code. It saves you from copying, and lets you change behaviour in one place.",
    },
    {
      prompt: "What does a function without the word `return` return?",
      options: ["`0`", "An empty string", "`undefined`", "`null`"],
      correct: 2,
      explanation:
        "When no result is given, a function returns the special value `undefined`, that is, “nothing”.",
    },
    {
      prompt: "What is a parameter of a function?",
      options: [
        "The name of the function",
        "A variable in the brackets that receives the value passed in",
        "The result the function returns",
        "A comment on the function",
      ],
      correct: 1,
      explanation:
        "In `function add(a, b)` the words `a` and `b` are parameters. When you call `add(2, 3)`, the parameters get the values 2 and 3 (which are called arguments).",
    },
    {
      prompt:
        "What does the code print?\n```\nfunction f() {\n  const secret = 5;\n}\nf();\nconsole.log(secret);\n```",
      options: ["`5`", "`undefined`", "An error: the name `secret` was not found", "`null`"],
      correct: 2,
      explanation:
        "A variable declared inside a function lives only inside it. It cannot be seen from outside: this is called scope.",
    },
    {
      prompt: "Which of these is an arrow function that doubles a number?",
      options: [
        "`const double = n => n * 2;`",
        "`const double = n -> n * 2;`",
        "`function => double(n) { n * 2 }`",
        "`double(n) => return n * 2;`",
      ],
      correct: 0,
      explanation:
        "The parameters, then the arrow `=>`, then the result. When the body is one expression, `return` is not written.",
    },
  ],
};
