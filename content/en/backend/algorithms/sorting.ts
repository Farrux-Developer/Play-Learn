import type { Lesson } from "@/content/schema";

const mergeCode = `function merge(left, right) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }

  return [...result, ...left.slice(i), ...right.slice(j)];
}
`;

export const sorting: Lesson = {
  id: "backend-sorting",
  slug: "sorting",
  title: "Sorting",
  summary:
    "How to put data in order: the slow bubble, the fast merge and the built-in sort with a comparison function.",
  minutes: 55,
  tasks: [
    {
      id: "backend-sorting-1",
      type: "code",
      language: "javascript",
      title: "Bubble sort",
      prompt: `Write \`bubbleSort(items)\`: it returns a **new** array of numbers in ascending order, without changing the original.
The idea: go along the array comparing neighbours, and swap them if the left one is greater than the right one. After every pass
the largest number “floats up” to the end. Repeat while swaps keep happening.`,
      hints: [
        "First copy the array: `const result = [...items];`, and work with the copy.",
        "Swapping neighbours: `[result[i], result[i + 1]] = [result[i + 1], result[i]];`.",
        "Start with `let swapped = true;` and repeat the outer loop while `swapped` is true: set it to `false` before a pass and to `true` on a swap.",
      ],
      starter: "function bubbleSort(items) {\n  // Return a new sorted array\n}\n",
      solution: `function bubbleSort(items) {
  const result = [...items];
  let swapped = true;

  while (swapped) {
    swapped = false;
    for (let i = 0; i < result.length - 1; i++) {
      if (result[i] > result[i + 1]) {
        [result[i], result[i + 1]] = [result[i + 1], result[i]];
        swapped = true;
      }
    }
  }

  return result;
}
`,
      tests: [
        {
          name: "It sorts in ascending order",
          code: "expect(bubbleSort([5, 2, 9, 1, 5, 6])).toEqual([1, 2, 5, 5, 6, 9]);",
        },
        {
          name: "An array that is already sorted does not change",
          code: "expect(bubbleSort([1, 2, 3])).toEqual([1, 2, 3]);",
        },
        {
          name: "An empty array and an array of one element",
          code: "expect(bubbleSort([])).toEqual([]); expect(bubbleSort([7])).toEqual([7]);",
        },
        {
          name: "The original array is not changed",
          code: "const data = [3, 1, 2]; bubbleSort(data); expect(data).toEqual([3, 1, 2]);",
        },
      ],
    },
    {
      id: "backend-sorting-2",
      type: "code",
      language: "javascript",
      title: "Merging two sorted lists",
      prompt: `Fast sorts rest on a simple operation: merging two **already sorted** arrays into one sorted array.
Write \`merge(left, right)\`: keep a pointer into each array, at every step take the smaller of the two current
elements and move its pointer on; when one array runs out, append the rest of the other.
If they are equal, take the element from \`left\`.`,
      hints: [
        "The pointers: `let i = 0; let j = 0;`. The loop runs while both are less than the lengths of their arrays.",
        "The leftovers: `left.slice(i)` and `right.slice(j)`, one of which will be empty.",
      ],
      starter: "function merge(left, right) {\n  // Return a new sorted array\n}\n",
      solution: mergeCode,
      tests: [
        {
          name: "Alternating values",
          code: "expect(merge([1, 4, 7], [2, 3, 9])).toEqual([1, 2, 3, 4, 7, 9]);",
        },
        {
          name: "One of the lists is empty",
          code: "expect(merge([], [1, 2])).toEqual([1, 2]); expect(merge([5], [])).toEqual([5]);",
        },
        {
          name: "Repeated values",
          code: "expect(merge([1, 2, 2], [2, 3])).toEqual([1, 2, 2, 2, 3]);",
        },
        {
          name: "The original arrays do not change",
          code: "const a = [1, 3]; const b = [2]; merge(a, b); expect(a).toEqual([1, 3]); expect(b).toEqual([2]);",
        },
      ],
    },
    {
      id: "backend-sorting-3",
      type: "code",
      language: "javascript",
      title: "Merge sort",
      prompt: `The function \`merge\` is ready. Write \`mergeSort(items)\`: if there is no more than one element, return a copy of the array;
otherwise **split** the array in half, **sort** each half with this same function (recursion), and **merge**
the results with \`merge\`. The complexity is O(n log n): there are about log n splits, and merging at every level costs O(n).`,
      hints: [
        "The middle: `const middle = Math.floor(items.length / 2);`, and the halves: `items.slice(0, middle)` and `items.slice(middle)`.",
        "The base case (where the recursion stops): an array of 0 or 1 elements is already sorted.",
      ],
      starter: `${mergeCode}
function mergeSort(items) {
  // Return a new sorted array
}
`,
      solution: `${mergeCode}
function mergeSort(items) {
  if (items.length <= 1) return [...items];

  const middle = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, middle));
  const right = mergeSort(items.slice(middle));

  return merge(left, right);
}
`,
      tests: [
        {
          name: "It sorts a small array",
          code: "expect(mergeSort([8, 3, 5, 1, 9, 2])).toEqual([1, 2, 3, 5, 8, 9]);",
        },
        {
          name: "An empty array and an array of one element",
          code: "expect(mergeSort([])).toEqual([]); expect(mergeSort([4])).toEqual([4]);",
        },
        {
          name: "It copes with a thousand numbers and agrees with the built-in sort",
          code: "let seed = 7; const data = Array.from({ length: 1000 }, () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % 500; }); expect(mergeSort(data)).toEqual([...data].sort((a, b) => a - b));",
        },
        {
          name: "The original array is not changed",
          code: "const data = [3, 1, 2]; mergeSort(data); expect(data).toEqual([3, 1, 2]);",
        },
      ],
    },
    {
      id: "backend-sorting-4",
      type: "code",
      language: "javascript",
      title: "Sorting people",
      prompt: `In real programs it is records that are sorted, not numbers. Write \`sortPeople(people)\`: from an array of objects
\`{ name, age }\` return a **new** array ordered by age from the youngest to the oldest, with people of the same age
in alphabetical order of their names. Use the built-in method \`sort\` with a comparison function.`,
      hints: [
        "A comparison function receives two elements and returns a negative number, zero or a positive number: `(a, b) => a.age - b.age`.",
        "If the ages are the same (the difference is 0), compare the names: `a.name.localeCompare(b.name)`. The two can be joined with `||`.",
        "The method `sort` changes the array in place, so make a copy first: `[...people]`.",
      ],
      starter: "function sortPeople(people) {\n  // Return a new sorted array\n}\n",
      solution: `function sortPeople(people) {
  return [...people].sort((a, b) => a.age - b.age || a.name.localeCompare(b.name));
}
`,
      tests: [
        {
          name: "By age first, then by name",
          code: 'const people = [{ name: "Vera", age: 30 }, { name: "Anna", age: 25 }, { name: "Boris", age: 30 }, { name: "Greg", age: 20 }]; expect(sortPeople(people).map((p) => p.name)).toEqual(["Greg", "Anna", "Boris", "Vera"]);',
        },
        {
          name: "The original array does not change",
          code: 'const people = [{ name: "B", age: 2 }, { name: "A", age: 1 }]; sortPeople(people); expect(people[0].name).toBe("B");',
        },
        { name: "An empty array", code: "expect(sortPeople([])).toEqual([]);" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is the complexity of bubble sort in the worst case?",
      options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
      correct: 2,
      explanation:
        "For each of the n elements almost n comparisons may be needed. So the bubble is fine for learning and for tiny arrays, but not for large data.",
    },
    {
      prompt: "What does merging two sorted arrays do?",
      options: [
        "It takes the smaller of the two current elements until both arrays are finished",
        "It sorts the array again from scratch",
        "It removes the repeats",
        "It swaps the arrays",
      ],
      correct: 0,
      explanation:
        "Because both lists are in order, it is enough to compare only their “heads”. Merging takes O(n) steps.",
    },
    {
      prompt: "Why does merge sort run in O(n log n)?",
      options: [
        "The array is halved about log n times, and at every level of merging n elements are processed",
        "Because it uses a Set",
        "Because it does not compare elements",
        "Because it works only with numbers",
      ],
      correct: 0,
      explanation:
        "It is the same logic as in binary search (halving), multiplied by the linear work of merging.",
    },
    {
      prompt: "What happens with `[10, 9, 1].sort()` and no comparison function?",
      options: [
        "The result is `[1, 10, 9]`: the numbers are compared as strings",
        "The result is `[1, 9, 10]`",
        "The result is `[10, 9, 1]`",
        "There is an error",
      ],
      correct: 0,
      explanation:
        "By default `sort` turns the values into strings and compares them alphabetically, and “10” is less than “9” because “1” is less than “9”. For numbers always pass `(a, b) => a - b`.",
    },
    {
      prompt: "What does a “stable” sort mean?",
      options: [
        "Elements with equal keys keep their earlier relative order",
        "The sort never fails with an error",
        "The sort uses no memory",
        "The sort is always equally fast",
      ],
      correct: 0,
      explanation:
        "It matters when sorting by several features: first by name, then (stably) by age, and people of the same age stay ordered by name. The built-in `sort` in modern browsers is stable.",
    },
  ],
};
