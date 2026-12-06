import type { Lesson } from "@/content/schema";

const stackCode = `class Stack {
  #items = [];

  push(value) {
    this.#items.push(value);
  }

  pop() {
    return this.#items.pop();
  }

  peek() {
    return this.#items[this.#items.length - 1];
  }

  get size() {
    return this.#items.length;
  }
}
`;

export const dataStructures: Lesson = {
  id: "backend-data-structures",
  slug: "data-structures",
  title: "The stack, the queue and the hash table",
  summary:
    "Three structures that turn up in every server application, and the tasks they were invented for.",
  minutes: 55,
  tasks: [
    {
      id: "backend-data-structures-1",
      type: "code",
      language: "javascript",
      title: "A stack made by hand",
      prompt: `A **stack** works on the principle “last in, first out”, like a pile of plates. Write a class \`Stack\` with the methods:
- \`push(value)\`: put a value on top;
- \`pop()\`: take the top value off and return it (for an empty stack, \`undefined\`);
- \`peek()\`: return the top value without taking it off (for an empty stack, \`undefined\`);
- and the property \`size\`: how many values are in the stack.

The values can be kept in an ordinary array inside the class.`,
      hints: [
        "In the constructor or as a class field, start an array: `#items = [];` (the hash sign makes the field private).",
        "An array already has the methods you need: `push` and `pop` work with the end of the array.",
        "The property `size` is declared as a getter: `get size() { return … }`.",
      ],
      starter: "class Stack {\n  // Your code\n}\n",
      solution: stackCode,
      tests: [
        {
          name: "Last in, first out",
          code: "const stack = new Stack(); stack.push(1); stack.push(2); stack.push(3); expect(stack.pop()).toBe(3); expect(stack.pop()).toBe(2); expect(stack.pop()).toBe(1);",
        },
        {
          name: "peek shows the top without taking it off",
          code: "const stack = new Stack(); stack.push('a'); stack.push('b'); expect(stack.peek()).toBe('b'); expect(stack.size).toBe(2);",
        },
        {
          name: "An empty stack: pop and peek give undefined, and size is zero",
          code: "const stack = new Stack(); expect(stack.pop()).toBeUndefined(); expect(stack.peek()).toBeUndefined(); expect(stack.size).toBe(0);",
        },
      ],
    },
    {
      id: "backend-data-structures-2",
      type: "code",
      language: "javascript",
      title: "Balanced brackets",
      prompt: `The class \`Stack\` is already there. Write \`isBalanced(text)\`: the function returns \`true\` if all the brackets \`()\`, \`[]\`, \`{}\`
in the text are closed correctly and in the right order, and \`false\` otherwise. Ignore the other characters.
A hint: put opening brackets on the stack, and at a closing bracket check that its partner lies on top.`,
      hints: [
        'The pairs: `const pairs = { ")": "(", "]": "[", "}": "{" };`.',
        "An opening bracket: `stack.push(symbol)`. A closing one: `stack.pop()` has to return its partner; otherwise `return false` at once.",
        "At the end the stack has to be empty: `stack.size === 0`.",
      ],
      starter: `${stackCode}
function isBalanced(text) {
  // Return true or false
}
`,
      solution: `${stackCode}
function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = new Stack();

  for (const symbol of text) {
    if (symbol === "(" || symbol === "[" || symbol === "{") {
      stack.push(symbol);
    } else if (symbol in pairs) {
      if (stack.pop() !== pairs[symbol]) return false;
    }
  }

  return stack.size === 0;
}
`,
      tests: [
        { name: "Correct nesting", code: 'expect(isBalanced("(a[b]{c})")).toBe(true);' },
        {
          name: "The brackets are mixed up",
          code: 'expect(isBalanced("(]")).toBe(false); expect(isBalanced("{[}]")).toBe(false);',
        },
        {
          name: "A closing bracket is missing, or there is one too many",
          code: 'expect(isBalanced("((")).toBe(false); expect(isBalanced("())")).toBe(false); expect(isBalanced(")(")).toBe(false);',
        },
        {
          name: "A text with no brackets, and an empty string",
          code: 'expect(isBalanced("hello")).toBe(true); expect(isBalanced("")).toBe(true);',
        },
      ],
    },
    {
      id: "backend-data-structures-3",
      type: "code",
      language: "javascript",
      title: "A queue for service",
      prompt: `A **queue** works on the principle “first in, first out”, like the one at a till. Write a class \`Queue\` with the methods:
- \`enqueue(value)\`: join the end of the queue;
- \`dequeue()\`: return the first in the queue and remove it (for an empty queue, \`undefined\`);
- \`peek()\`: look at the first without removing it (for an empty queue, \`undefined\`);
- and the property \`size\`: how many elements are in the queue.`,
      hints: [
        "An array will do: add to the end with `push`, take from the start with `shift`.",
        "For an empty array `shift()` returns `undefined` by itself, and `items[0]` shows the first without taking it.",
      ],
      starter: "class Queue {\n  // Your code\n}\n",
      solution: `class Queue {
  #items = [];

  enqueue(value) {
    this.#items.push(value);
  }

  dequeue() {
    return this.#items.shift();
  }

  peek() {
    return this.#items[0];
  }

  get size() {
    return this.#items.length;
  }
}
`,
      tests: [
        {
          name: "First in, first out",
          code: "const queue = new Queue(); queue.enqueue('a'); queue.enqueue('b'); queue.enqueue('c'); expect(queue.dequeue()).toBe('a'); expect(queue.dequeue()).toBe('b'); expect(queue.size).toBe(1);",
        },
        {
          name: "peek shows the first without removing it",
          code: "const queue = new Queue(); queue.enqueue(10); queue.enqueue(20); expect(queue.peek()).toBe(10); expect(queue.size).toBe(2);",
        },
        {
          name: "An empty queue",
          code: "const queue = new Queue(); expect(queue.dequeue()).toBeUndefined(); expect(queue.peek()).toBeUndefined(); expect(queue.size).toBe(0);",
        },
      ],
    },
    {
      id: "backend-data-structures-4",
      type: "code",
      language: "javascript",
      title: "How often words occur",
      prompt: `Write \`wordFrequency(text)\`: it counts how many times every word occurs (ignoring case; a word is a run of letters
and digits) and returns an array of pairs \`[word, count]\`, sorted by count in descending order and, when the counts are equal,
alphabetically. Use a \`Map\` for counting: the key is the word, and the value is its counter.`,
      hints: [
        "The words: `text.toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean)`.",
        "The counter: `counts.set(word, (counts.get(word) ?? 0) + 1);`.",
        "The pairs of a `Map`: `[...counts]` or `Array.from(counts)`. The sort: `(a, b) => b[1] - a[1] || a[0].localeCompare(b[0])`.",
      ],
      starter: "function wordFrequency(text) {\n  // Return an array of pairs [word, count]\n}\n",
      solution: `function wordFrequency(text) {
  const words = text.toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean);
  const counts = new Map();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
`,
      tests: [
        {
          name: "It counts the words and sorts them by frequency",
          code: 'expect(wordFrequency("Cat and dog. Cat and fox! Cat")).toEqual([["cat", 3], ["and", 2], ["dog", 1], ["fox", 1]]);',
        },
        {
          name: "Case does not matter",
          code: 'expect(wordFrequency("Yes yes YES no")).toEqual([["yes", 3], ["no", 1]]);',
        },
        { name: "An empty text", code: 'expect(wordFrequency("")).toEqual([]);' },
      ],
    },
  ],
  quiz: [
    {
      prompt: "On what principle does a stack work?",
      options: [
        "Last in, first out",
        "First in, first out",
        "A random element comes out first",
        "The elements come out in ascending order",
      ],
      correct: 0,
      explanation:
        "Like a pile of plates: you put one on top, and you take from the top too. A stack is used, for example, for the “Back” button and for keeping track of function calls.",
    },
    {
      prompt: "What is a queue for in server systems?",
      options: [
        "To process jobs in the order they arrive, without losing them in a burst of load",
        "To search data quickly",
        "To store passwords",
        "To sort arrays",
      ],
      correct: 0,
      explanation:
        "A queue of jobs (for sending letters or processing video, say) smooths the load out: requests are not lost, and the workers take them one at a time.",
    },
    {
      prompt: "What is the complexity of checking “is the key there” in a Map or a Set?",
      options: ["O(1) on average", "O(n)", "O(n²)", "O(log n)"],
      correct: 0,
      explanation:
        "A hash table works out from the key at once where the value lies, and does not go through everything. That is why Map and Set speed solutions up so often.",
    },
    {
      prompt: "How does a hash table work?",
      options: [
        "A function turns the key into a number, which says in which “cell” the value lies",
        "All the values lie in a sorted list",
        "The keys are kept in alphabetical order in a tree",
        "The values are found by going through all of them",
      ],
      correct: 0,
      explanation:
        "A hash function “squeezes” the key into the number of a cell. If two keys land in one cell (a collision), they are kept side by side in a list.",
    },
    {
      prompt: 'What happens when `isBalanced("(()")` is checked with a stack?',
      options: [
        "At the end one opening bracket is left on the stack, so the answer is `false`",
        "The answer is `true`",
        "There is a runtime error",
        "The stack overflows",
      ],
      correct: 0,
      explanation:
        "Two opening brackets were put on and one was closed: one is left without a partner. An empty stack at the end is the condition for balanced brackets.",
    },
  ],
};
