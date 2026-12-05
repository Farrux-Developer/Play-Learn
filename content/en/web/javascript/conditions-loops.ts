import type { Lesson } from "@/content/schema";

export const conditionsLoops: Lesson = {
  id: "web-conditions-loops",
  slug: "conditions-loops",
  title: "Conditions and loops",
  summary: "How to teach a program to make decisions and to repeat actions.",
  minutes: 45,
  tasks: [
    {
      id: "web-conditions-loops-1",
      type: "code",
      language: "javascript",
      title: "Advice for the weather",
      prompt: `The function \`advice\` receives the temperature outside and returns a piece of advice:
- below 10 degrees it is “cold”;
- from 10 to 25, both included, it is “warm”;
- above 25 it is “hot”.

Leave the first line with \`function\` as it is: functions are the next lesson. What matters now is that
the number arrives in the variable \`temperature\`, and you give the answer back with the word \`return\`.`,
      hints: [
        'The checks go in order: `if (temperature < 10) { return "cold"; }`.',
        "After the first check you can write `else if`, and at the end simply `else`.",
        "“From 10 to 25, both included” is `temperature <= 25`, since everything below 10 has already been cut off.",
      ],
      starter: "function advice(temperature) {\n  // Return “cold”, “warm” or “hot”\n}\n",
      solution: `function advice(temperature) {
  if (temperature < 10) {
    return "cold";
  } else if (temperature <= 25) {
    return "warm";
  } else {
    return "hot";
  }
}
`,
      tests: [
        { name: "-5 degrees is cold", code: 'expect(advice(-5)).toBe("cold");' },
        { name: "9 degrees is still cold", code: 'expect(advice(9)).toBe("cold");' },
        { name: "10 degrees is already warm", code: 'expect(advice(10)).toBe("warm");' },
        { name: "25 degrees is still warm", code: 'expect(advice(25)).toBe("warm");' },
        { name: "26 degrees is hot", code: 'expect(advice(26)).toBe("hot");' },
      ],
    },
    {
      id: "web-conditions-loops-2",
      type: "code",
      language: "javascript",
      title: "The sum of numbers",
      prompt: `The function \`sumTo(n)\` has to return the sum of all whole numbers from 1 to \`n\`, \`n\` included.
For example, \`sumTo(4)\` is 1 + 2 + 3 + 4 = 10. For \`n\` equal to 0 the answer is 0.

Solve it with a \`for\` loop: create a variable \`total\` and add the numbers to it.`,
      hints: [
        "Create `let total = 0;` before the loop, and return it after the loop.",
        "The loop: `for (let i = 1; i <= n; i++) { … }`, where the variable `i` runs through the numbers from 1 to `n`.",
      ],
      starter: "function sumTo(n) {\n  // Your code\n}\n",
      solution: `function sumTo(n) {
  let total = 0;
  for (let i = 1; i <= n; i++) {
    total = total + i;
  }
  return total;
}
`,
      tests: [
        { name: "sumTo(1) is 1", code: "expect(sumTo(1)).toBe(1);" },
        { name: "sumTo(10) is 55", code: "expect(sumTo(10)).toBe(55);" },
        { name: "sumTo(100) is 5050", code: "expect(sumTo(100)).toBe(5050);" },
        { name: "sumTo(0) is 0", code: "expect(sumTo(0)).toBe(0);" },
      ],
    },
    {
      id: "web-conditions-loops-3",
      type: "code",
      language: "javascript",
      title: "A counting game",
      prompt: `Print the numbers from 1 to 15 to the console, one per line, but with replacements:
- if a number divides by 3, print the word “Ping” instead of the number;
- if it divides by 5, print “Pong”;
- if it divides by both 3 and 5, print “Ping-Pong”.

Print the other numbers as they are. There is no need for a function: a loop is enough.`,
      hints: [
        "Divisibility is checked with the remainder: `i % 3 === 0` means “divides by 3 with nothing left over”.",
        "Check the strictest condition first, “divides by both 3 and 5”. Then it will not get lost among the others.",
      ],
      starter: "// Print the numbers from 1 to 15 with the replacements\n",
      solution: `for (let i = 1; i <= 15; i++) {
  if (i % 15 === 0) {
    console.log("Ping-Pong");
  } else if (i % 3 === 0) {
    console.log("Ping");
  } else if (i % 5 === 0) {
    console.log("Pong");
  } else {
    console.log(i);
  }
}
`,
      tests: [
        {
          name: "The console has fifteen correct lines",
          code: 'expect(logs).toEqual(["1", "2", "Ping", "4", "Pong", "Ping", "7", "8", "Ping", "Pong", "11", "Ping", "13", "14", "Ping-Pong"]);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: 'What is the value of the expression `5 === "5"`?',
      options: ["`true`", "`false`", "An error", "`undefined`"],
      correct: 1,
      explanation:
        'The strict comparison `===` checks both the value and the type. The number 5 and the string "5" are different types, so the answer is `false`.',
    },
    {
      prompt: "When does the block of code in `if (a > 3 && b < 10)` run?",
      options: [
        "When at least one of the conditions holds",
        "Only when both conditions hold",
        "Only when neither condition holds",
        "Always",
      ],
      correct: 1,
      explanation: "`&&` is “and”: both conditions have to be true. “Or” is written as `||`.",
    },
    {
      prompt: "How many times does the body of the loop `for (let i = 0; i < 3; i++)` run?",
      options: ["2 times", "3 times", "4 times", "Not once"],
      correct: 1,
      explanation:
        "`i` takes the values 0, 1 and 2. When `i` becomes 3, the condition `i < 3` is false, and the loop stops.",
    },
    {
      prompt: "What does the expression `17 % 5` return?",
      options: ["`3`", "`2`", "`3.4`", "`12`"],
      correct: 1,
      explanation:
        "The operator `%` gives the remainder of a division. 17 = 5 × 3 + 2, so the remainder is 2.",
    },
    {
      prompt: "What happens to the program `while (true) { console.log(1); }`?",
      options: [
        "It prints 1 once and ends",
        "It prints 1 a hundred times and ends",
        "It runs without end until something stops it",
        "It does not start because of an error",
      ],
      correct: 2,
      explanation:
        "The condition `true` never becomes false, and there is no way out (`break`). It is an infinite loop. In the tasks the check stops it after 5 seconds.",
    },
  ],
};
