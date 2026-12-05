import type { Lesson } from "@/content/schema";

export const recursionTrees: Lesson = {
  id: "backend-recursion-trees",
  slug: "recursion-trees",
  title: "Recursion, trees and graphs",
  summary:
    "How a function calls itself, how trees and networks of links are built, and how to find the shortest path.",
  minutes: 60,
  tasks: [
    {
      id: "backend-recursion-trees-1",
      type: "code",
      language: "javascript",
      title: "The factorial",
      prompt: `The factorial of a number \`n\` (written \`n!\`) is the product of all the whole numbers from 1 to \`n\`: \`5! = 5 · 4 · 3 · 2 · 1 = 120\`.
It is handy to work out **recursively**: \`n! = n · (n − 1)!\`, with \`0! = 1\` and \`1! = 1\`. Write \`factorial(n)\` without loops:
the function has to call itself.`,
      hints: [
        "First write the **base case**, at which the recursion stops: `if (n <= 1) return 1;`.",
        "Then the **recursive step**: `return n * factorial(n - 1);`.",
      ],
      starter: "function factorial(n) {\n  // Your code\n}\n",
      solution: `function factorial(n) {
  if (n <= 1) return 1;

  return n * factorial(n - 1);
}
`,
      tests: [
        { name: "5! = 120", code: "expect(factorial(5)).toBe(120);" },
        {
          name: "0! and 1! are 1",
          code: "expect(factorial(0)).toBe(1); expect(factorial(1)).toBe(1);",
        },
        { name: "10! = 3 628 800", code: "expect(factorial(10)).toBe(3628800);" },
      ],
    },
    {
      id: "backend-recursion-trees-2",
      type: "code",
      language: "javascript",
      title: "Flattening nested lists",
      prompt: `Write \`flatten(nested)\`: it turns an array nested to any depth into a flat one. For example,
\`flatten([1, [2, [3, [4]], 5]])\` gives \`[1, 2, 3, 4, 5]\`. The ready-made methods \`flat\` and \`flat(Infinity)\` are not allowed:
solve it with recursion, so that if an element is itself an array, it is flattened by the same function.`,
      hints: [
        "To check whether an element is an array: `Array.isArray(item)`.",
        "Build the result up in an array: for a nested element add `...flatten(item)`, and for an ordinary one the element itself.",
      ],
      starter: "function flatten(nested) {\n  // Your code\n}\n",
      solution: `function flatten(nested) {
  const result = [];
  for (const item of nested) {
    if (Array.isArray(item)) result.push(...flatten(item));
    else result.push(item);
  }

  return result;
}
`,
      tests: [
        {
          name: "It flattens any depth",
          code: "expect(flatten([1, [2, [3, [4]], 5]])).toEqual([1, 2, 3, 4, 5]);",
        },
        {
          name: "A flat array does not change",
          code: "expect(flatten([1, 2, 3])).toEqual([1, 2, 3]);",
        },
        {
          name: "Empty nested arrays disappear",
          code: "expect(flatten([[], [[]], 7])).toEqual([7]);",
        },
        {
          name: "Strings are not split into letters",
          code: 'expect(flatten(["ab", ["cd"]])).toEqual(["ab", "cd"]);',
        },
      ],
    },
    {
      id: "backend-recursion-trees-3",
      type: "code",
      language: "javascript",
      title: "A tree: depth and sum",
      prompt: `A binary tree is nodes of the form \`{ value, left, right }\`, where \`left\` and \`right\` are nodes of the same kind or \`null\` (no branch).
Write two recursive functions:
- \`treeDepth(node)\`, the depth of the tree: how many nodes there are on the longest path from the root down (for the empty tree \`null\`, 0);
- \`sumTree(node)\`, the sum of all the \`value\` values in the tree (for an empty one, 0).`,
      hints: [
        "The base case for both: `if (node === null) return 0;`.",
        "The depth is 1 plus the larger of the depths of the left and right branches: `1 + Math.max(treeDepth(node.left), treeDepth(node.right))`.",
        "The sum is the value of the node plus the sums of both branches.",
      ],
      starter:
        "function treeDepth(node) {\n  // Your code\n}\n\nfunction sumTree(node) {\n  // Your code\n}\n",
      solution: `function treeDepth(node) {
  if (node === null) return 0;

  return 1 + Math.max(treeDepth(node.left), treeDepth(node.right));
}

function sumTree(node) {
  if (node === null) return 0;

  return node.value + sumTree(node.left) + sumTree(node.right);
}
`,
      tests: [
        {
          name: "The depth and the sum of a tree of five nodes",
          code: "const tree = { value: 1, left: { value: 2, left: { value: 4, left: null, right: null }, right: null }, right: { value: 3, left: null, right: { value: 5, left: null, right: null } } }; expect(treeDepth(tree)).toBe(3); expect(sumTree(tree)).toBe(15);",
        },
        {
          name: "A single node",
          code: "const leaf = { value: 7, left: null, right: null }; expect(treeDepth(leaf)).toBe(1); expect(sumTree(leaf)).toBe(7);",
        },
        {
          name: "An empty tree",
          code: "expect(treeDepth(null)).toBe(0); expect(sumTree(null)).toBe(0);",
        },
      ],
    },
    {
      id: "backend-recursion-trees-4",
      type: "code",
      language: "javascript",
      title: "The shortest path in a network",
      prompt: `A graph describes links: the keys are nodes, and the values are arrays of neighbours. For example,
\`{ A: ["B", "C"], B: ["D"], C: ["D"], D: [] }\`. Write \`shortestPath(graph, from, to)\`: return **the smallest number of edges**
between the nodes \`from\` and \`to\`, or \`-1\` if there is no path. Use **breadth-first** traversal: a queue of pairs “node and distance”
and a set of the nodes already visited.`,
      hints: [
        "The queue is an ordinary array: take the first element with `shift()`, and add to the end with `push`.",
        "Start with `queue = [[from, 0]]` and `visited = new Set([from])`.",
        "For every neighbour not yet visited, add it to `visited` and to the queue with a distance greater by 1.",
      ],
      starter:
        "function shortestPath(graph, from, to) {\n  // Return the number of edges or -1\n}\n",
      solution: `function shortestPath(graph, from, to) {
  const queue = [[from, 0]];
  const visited = new Set([from]);

  while (queue.length > 0) {
    const [node, distance] = queue.shift();
    if (node === to) return distance;

    for (const neighbour of graph[node] ?? []) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        queue.push([neighbour, distance + 1]);
      }
    }
  }

  return -1;
}
`,
      tests: [
        {
          name: "A path through a node in between",
          code: 'const graph = { A: ["B", "C"], B: ["D"], C: ["D"], D: [] }; expect(shortestPath(graph, "A", "D")).toBe(2);',
        },
        {
          name: "It picks the shortest of several paths",
          code: 'const graph = { A: ["B", "E"], B: ["C"], C: ["D"], D: [], E: ["D"] }; expect(shortestPath(graph, "A", "D")).toBe(2);',
        },
        {
          name: "The path to itself is 0",
          code: 'expect(shortestPath({ A: ["B"], B: [] }, "A", "A")).toBe(0);',
        },
        {
          name: "No path gives minus one",
          code: 'expect(shortestPath({ A: ["B"], B: [], C: [] }, "A", "C")).toBe(-1);',
        },
        {
          name: "Cycles do not make the search loop for ever",
          code: 'const graph = { A: ["B"], B: ["A", "C"], C: ["A"] }; expect(shortestPath(graph, "A", "C")).toBe(2); expect(shortestPath(graph, "C", "X")).toBe(-1);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is recursion?",
      options: [
        "A technique in which a function solves a task by calling itself for a simpler part of it",
        "A special kind of `for` loop",
        "A mistake that makes a program hang",
        "A way of keeping data in a tree",
      ],
      correct: 0,
      explanation:
        "Recursion reduces a task to the same task, only smaller: the factorial of n is expressed through the factorial of n − 1, until we reach the simplest case.",
    },
    {
      prompt: "What must every recursive function have?",
      options: [
        "A base case at which the function stops calling itself",
        "A `while` loop",
        "A global variable",
        "A second parameter",
      ],
      correct: 0,
      explanation:
        "Without a base case the calls go on endlessly until the memory of the call stack runs out (the “stack overflow” error).",
    },
    {
      prompt: "How does a tree differ from a list?",
      options: [
        "A node can have several children, and the data branches",
        "Numbers cannot be kept in a tree",
        "A tree is always sorted",
        "A tree has no root",
      ],
      correct: 0,
      explanation:
        "A tree is a hierarchy: a file system, the structure of an HTML page, a table of contents. Recursion suits walking trees perfectly.",
    },
    {
      prompt: "Which data structure is used for breadth-first traversal of a graph?",
      options: ["A queue", "A stack", "A hash table instead of the graph", "A sorted array"],
      correct: 0,
      explanation:
        "A queue processes nodes in the order they arrive, so the nearest neighbours are visited before the far ones. For depth-first traversal a stack (or recursion) is taken.",
    },
    {
      prompt: "Why is a set of visited nodes kept when walking a graph?",
      options: [
        "So as not to go round in circles for ever and not to process a node twice",
        "To sort the nodes",
        "To make the distances shorter",
        "To count the edges",
      ],
      correct: 0,
      explanation:
        "Graphs can have cycles (A → B → A). Without a mark on the visited nodes the traversal would go round in a circle for ever.",
    },
  ],
};
