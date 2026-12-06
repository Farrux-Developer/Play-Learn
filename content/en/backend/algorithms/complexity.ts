import type { Lesson } from "@/content/schema";

export const complexity: Lesson = {
  id: "backend-complexity",
  slug: "complexity",
  title: "Algorithms and their speed",
  summary:
    "What an algorithm is, and how to judge how fast it is without running it against a stopwatch.",
  minutes: 50,
  tasks: [
    {
      id: "backend-complexity-1",
      type: "code",
      language: "javascript",
      title: "Are there repeats",
      prompt: `Write \`hasDuplicates(items)\`: it returns \`true\` if the array has at least two equal values.

A condition: the solution has to be **fast**. Comparing every element with all the others in a double loop will not do:
on a large array that takes for ever. Remember the values you have already seen in a \`Set\`: checking “is the value there”
in it is almost instant. A test will count how many times you read the array.`,
      hints: [
        "Start with `const seen = new Set();` and go through the array once.",
        "For every value: if it is already in `seen`, return `true`; otherwise add it with `seen.add(value)`.",
        "If the loop ended with nothing found, return `false`.",
      ],
      starter: "function hasDuplicates(items) {\n  // Your code\n}\n",
      solution: `function hasDuplicates(items) {
  const seen = new Set();
  for (const value of items) {
    if (seen.has(value)) return true;
    seen.add(value);
  }

  return false;
}
`,
      tests: [
        {
          name: "It finds a repeat",
          code: "expect(hasDuplicates([4, 8, 15, 16, 23, 4])).toBe(true);",
        },
        { name: "No repeats gives false", code: "expect(hasDuplicates([1, 2, 3])).toBe(false);" },
        { name: "An empty array gives false", code: "expect(hasDuplicates([])).toBe(false);" },
        {
          name: "It works in one pass: on a thousand numbers, no more than ten reads per number",
          code: "const data = Array.from({ length: 1000 }, (_, i) => i); let reads = 0; const watched = new Proxy(data, { get(target, key, receiver) { reads += 1; return Reflect.get(target, key, receiver); } }); expect(hasDuplicates(watched)).toBe(false); expect(reads, 'Too many reads of the array: look for a solution in one pass').toBeLessThan(10000);",
        },
      ],
    },
    {
      id: "backend-complexity-2",
      type: "code",
      language: "javascript",
      title: "A pair with the wanted sum",
      prompt: `Write \`twoSum(numbers, target)\`: find two **different positions** \`i < j\` for which
\`numbers[i] + numbers[j] === target\`, and return \`[i, j]\`. If there is no such pair, return \`null\`.

A fast way is needed again: go through the array once and remember in a \`Map\` **at which position** every number occurred.
For the current number \`x\` the partner it needs is \`target - x\`: see whether you have met it before.`,
      hints: [
        "Start with `const positions = new Map();`.",
        "At the position `i`: `const need = target - numbers[i];`, and if `positions.has(need)`, return `[positions.get(need), i]`.",
        "Otherwise remember the current number: `positions.set(numbers[i], i)`.",
      ],
      starter: "function twoSum(numbers, target) {\n  // Your code\n}\n",
      solution: `function twoSum(numbers, target) {
  const positions = new Map();
  for (let i = 0; i < numbers.length; i++) {
    const need = target - numbers[i];
    if (positions.has(need)) return [positions.get(need), i];
    positions.set(numbers[i], i);
  }

  return null;
}
`,
      tests: [
        { name: "The classic example", code: "expect(twoSum([2, 7, 11, 15], 9)).toEqual([0, 1]);" },
        { name: "A pair in the middle", code: "expect(twoSum([3, 2, 4], 6)).toEqual([1, 2]);" },
        { name: "Equal numbers", code: "expect(twoSum([3, 3], 6)).toEqual([0, 1]);" },
        { name: "No pair gives null", code: "expect(twoSum([1, 2, 3], 100)).toBeNull();" },
        {
          name: "It works in one pass",
          code: "const data = Array.from({ length: 1000 }, (_, i) => i * 2); let reads = 0; const watched = new Proxy(data, { get(target, key, receiver) { reads += 1; return Reflect.get(target, key, receiver); } }); expect(twoSum(watched, 1)).toBeNull(); expect(reads, 'Too many reads of the array').toBeLessThan(10000);",
        },
      ],
    },
    {
      id: "backend-complexity-3",
      type: "order",
      title: "From fast to slow",
      prompt:
        "Put the complexity classes in the order in which the running time grows: the fastest first, the slowest last.",
      items: [
        "O(1): constant",
        "O(log n): logarithmic",
        "O(n): linear",
        "O(n log n): linearithmic",
        "O(n²): quadratic",
        "O(2ⁿ): exponential",
      ],
      explanation:
        "As n grows, the time of O(1) does not change, O(log n) grows a tiny bit, O(n) in proportion, O(n log n) a little faster than linear, O(n²) explosively, and O(2ⁿ) makes the task unsolvable when n is only about 50.",
    },
    {
      id: "backend-complexity-4",
      type: "number",
      title: "How many times the body runs",
      prompt: `How many times will the function \`compare\` be called in this code?

\`\`\`
for (let i = 0; i < 100; i++) {
  for (let j = 0; j < 100; j++) {
    compare(i, j);
  }
}
\`\`\``,
      answer: 10000,
      explanation:
        "The outer loop takes 100 steps, and at each of them the inner one takes another 100: 100 × 100 = 10 000 in all. That is O(n²): with n = 1000 it is already a million.",
    },
  ],
  quiz: [
    {
      prompt: "What is an algorithm?",
      options: [
        "A clear sequence of steps that solves a task",
        "The name of a programming language",
        "A file of source code",
        "The speed of the internet",
      ],
      correct: 0,
      explanation:
        "A soup recipe is an algorithm too: unambiguous steps that lead to a result. The same result can be reached by different algorithms, and they differ in speed.",
    },
    {
      prompt:
        "Why is the speed of an algorithm described not in seconds but by the growth of the number of steps?",
      options: [
        "Seconds depend on the computer, while the growth of the number of steps as the data grows is a property of the algorithm itself",
        "Seconds cannot be measured",
        "Computers always work the same",
        "It is shorter to write",
      ],
      correct: 0,
      explanation:
        "On a fast computer any algorithm runs faster. But if an algorithm needs quadratically more steps as the data grows, no computer will save it.",
    },
    {
      prompt: "What does the notation O(n) mean?",
      options: [
        "The running time grows in proportion to the size of the data",
        "The algorithm runs in n seconds",
        "The algorithm has exactly n steps",
        "The algorithm uses n variables",
      ],
      correct: 0,
      explanation:
        "If there is twice as much data, there are about twice as many steps. Exact constants (2n or 3n) are dropped in O notation: what matters is the kind of growth.",
    },
    {
      prompt:
        "What is the complexity of this code?\n```\nfor (const a of items) {\n  for (const b of items) {\n    check(a, b);\n  }\n}\n```",
      options: ["O(1)", "O(n)", "O(n²)", "O(log n)"],
      correct: 2,
      explanation:
        "Nested loops over the same data give n × n steps. For a million elements that is already a trillion checks.",
    },
    {
      prompt: "How can looking for repeats in an array be sped up from O(n²) to O(n)?",
      options: [
        "By remembering the values seen in a Set or a Map and checking against them",
        "By replacing `for` with `while`",
        "By making the array shorter",
        "By using more variables",
      ],
      correct: 0,
      explanation:
        "A set checks “is the value there” almost instantly, so the double loop is not needed. Speed is often bought with memory: keeping the values seen is memory spent for the sake of time.",
    },
  ],
};
