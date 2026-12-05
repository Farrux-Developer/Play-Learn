import type { Lesson } from "@/content/schema";

export const search: Lesson = {
  id: "backend-search",
  slug: "search",
  title: "Search: linear and binary",
  summary:
    "How to find a value in a list, by going through it and by halving, and why the second way is incomparably faster.",
  minutes: 50,
  tasks: [
    {
      id: "backend-search-1",
      type: "code",
      language: "javascript",
      title: "Linear search",
      prompt: `Write \`linearSearch(items, target)\`: go through the array from left to right and return the **index** of the first element
that is strictly equal to \`target\`. If there is none, return \`-1\`.`,
      hints: [
        "A simple loop over the indexes: `for (let i = 0; i < items.length; i++)`.",
        "Found it? `return i` at once. The loop ended with nothing found? `return -1`.",
      ],
      starter: "function linearSearch(items, target) {\n  // Your code\n}\n",
      solution: `function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) return i;
  }

  return -1;
}
`,
      tests: [
        {
          name: "It finds an element",
          code: 'expect(linearSearch(["cat", "dog", "fish"], "dog")).toBe(1);',
        },
        { name: "The first occurrence", code: "expect(linearSearch([5, 7, 7, 9], 7)).toBe(1);" },
        {
          name: "Not there gives minus one",
          code: "expect(linearSearch([1, 2, 3], 10)).toBe(-1);",
        },
        { name: "An empty array", code: "expect(linearSearch([], 1)).toBe(-1);" },
      ],
    },
    {
      id: "backend-search-2",
      type: "code",
      language: "javascript",
      title: "Binary search",
      prompt: `The array \`sorted\` is **already sorted** in ascending order. Write \`binarySearch(sorted, target)\`: it returns the index of
\`target\` or \`-1\`. At every step look at the middle element of the range and drop the half where the value cannot be.
For a thousand elements the test allows no more than 50 reads of the array.`,
      hints: [
        "The bounds of the range: `let low = 0; let high = sorted.length - 1;`. While `low <= high`, we search.",
        "The middle: `const middle = Math.floor((low + high) / 2);`. If `sorted[middle] < target`, the value is on the right: `low = middle + 1`. If it is greater, on the left: `high = middle - 1`.",
        "If the middle is equal to the value, return `middle`.",
      ],
      starter: "function binarySearch(sorted, target) {\n  // Your code\n}\n",
      solution: `function binarySearch(sorted, target) {
  let low = 0;
  let high = sorted.length - 1;

  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const value = sorted[middle];
    if (value === target) return middle;
    if (value < target) low = middle + 1;
    else high = middle - 1;
  }

  return -1;
}
`,
      tests: [
        {
          name: "It finds a value in the middle",
          code: "expect(binarySearch([1, 3, 5, 7, 9], 5)).toBe(2);",
        },
        {
          name: "It finds the first and the last",
          code: "expect(binarySearch([1, 3, 5, 7, 9], 1)).toBe(0); expect(binarySearch([1, 3, 5, 7, 9], 9)).toBe(4);",
        },
        {
          name: "There is no such element",
          code: "expect(binarySearch([1, 3, 5, 7, 9], 4)).toBe(-1); expect(binarySearch([], 4)).toBe(-1);",
        },
        {
          name: "It does not look through the whole array: about ten steps for a thousand elements",
          code: "const data = Array.from({ length: 1000 }, (_, i) => i * 2); let reads = 0; const watched = new Proxy(data, { get(target, key, receiver) { reads += 1; return Reflect.get(target, key, receiver); } }); expect(binarySearch(watched, 998)).toBe(499); expect(binarySearch(watched, 999)).toBe(-1); expect(reads, 'Too many reads: halve the range').toBeLessThan(100);",
        },
      ],
    },
    {
      id: "backend-search-3",
      type: "code",
      language: "javascript",
      title: "Where to insert a number",
      prompt: `Often you need not just to find a value but to learn **where** it begins, or where to insert it so that the array
stays sorted. Write \`lowerBound(sorted, target)\`: the index of the **first** element that is not less than
\`target\`. If all the elements are less, return the length of the array. The algorithm is the same as in binary search.`,
      hints: [
        "Start with `low = 0`, `high = sorted.length` (the bound is **not included**) and repeat while `low < high`.",
        "If `sorted[middle] < target`, the answer is further right: `low = middle + 1`; otherwise the middle may be the answer: `high = middle`.",
        "When the loop ends, `low` is the index you want.",
      ],
      starter: "function lowerBound(sorted, target) {\n  // Your code\n}\n",
      solution: `function lowerBound(sorted, target) {
  let low = 0;
  let high = sorted.length;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (sorted[middle] < target) low = middle + 1;
    else high = middle;
  }

  return low;
}
`,
      tests: [
        {
          name: "The start of repeated values",
          code: "expect(lowerBound([1, 2, 2, 2, 5], 2)).toBe(1);",
        },
        {
          name: "The value is not there: the place to insert it",
          code: "expect(lowerBound([1, 2, 2, 2, 5], 3)).toBe(4);",
        },
        {
          name: "Less than all of them: at the start",
          code: "expect(lowerBound([10, 20, 30], 5)).toBe(0);",
        },
        {
          name: "Greater than all of them: at the end",
          code: "expect(lowerBound([10, 20, 30], 99)).toBe(3);",
        },
        { name: "An empty array", code: "expect(lowerBound([], 1)).toBe(0);" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is the complexity of linear search in the worst case?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      correct: 2,
      explanation:
        "If the value is not there or comes last, all n elements have to be looked through.",
    },
    {
      prompt: "What does binary search absolutely need?",
      options: [
        "The data has to be sorted",
        "The data must have no repeats",
        "There must be fewer than a thousand items",
        "All the values have to be numbers",
      ],
      correct: 0,
      explanation:
        "The method rests on being able to tell from the middle element which half to search. For unordered data that will not work.",
    },
    {
      prompt:
        "About how many steps does binary search take in a sorted list of a million elements?",
      options: ["About 20", "About 1000", "About 500 000", "A million"],
      correct: 0,
      explanation:
        "Every step drops a half: a million → 500 thousand → 250 thousand… About twenty halvings in all (2²⁰ ≈ a million). That is O(log n).",
    },
    {
      prompt: "What does binary search return if the value is not in the array?",
      options: [
        "`-1`, as is the custom in such functions",
        "A random index",
        "`0`",
        "It loops for ever",
      ],
      correct: 0,
      explanation:
        "The value `-1` is the accepted sign for “not found”: real indexes are never negative.",
    },
    {
      prompt: "When does linear search pay better than binary search?",
      options: [
        "When there is little data, or it is not sorted and you search once",
        "When there are billions of items",
        "When the data is sorted and the search is repeated often",
        "Never",
      ],
      correct: 0,
      explanation:
        "Sorting costs O(n log n). If you have to search once, it is cheaper just to walk through the list. And if the search is repeated thousands of times, sorting once pays for itself.",
    },
  ],
};
