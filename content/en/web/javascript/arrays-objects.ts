import type { Lesson } from "@/content/schema";

export const arraysObjects: Lesson = {
  id: "web-arrays-objects",
  slug: "arrays-objects",
  title: "Arrays and objects",
  summary: "How to keep lists of values and describe things that have several properties.",
  minutes: 50,
  tasks: [
    {
      id: "web-arrays-objects-1",
      type: "code",
      language: "javascript",
      title: "The cost of a basket",
      prompt: `A basket is an array of goods. Each item has a \`title\` (its name), a \`price\` (for one)
and a \`count\` (how many). Write the function \`cartTotal(cart)\`, which returns the total cost:
the sum of \`price * count\` over all the items. For an empty basket the answer is 0.`,
      hints: [
        "Create `let total = 0;` and go through the basket with the loop `for (const item of cart)`.",
        "The properties of an item are read with a dot: `item.price`, `item.count`.",
      ],
      starter: "function cartTotal(cart) {\n  // Your code\n}\n",
      solution: `function cartTotal(cart) {
  let total = 0;
  for (const item of cart) {
    total += item.price * item.count;
  }
  return total;
}
`,
      tests: [
        {
          name: "It adds up the cost of several items",
          code: 'expect(cartTotal([{ title: "Bread", price: 40, count: 2 }, { title: "Milk", price: 90, count: 1 }])).toBe(170);',
        },
        { name: "An empty basket costs 0", code: "expect(cartTotal([])).toBe(0);" },
        {
          name: "It takes the count into account",
          code: 'expect(cartTotal([{ title: "Pen", price: 15, count: 10 }])).toBe(150);',
        },
      ],
    },
    {
      id: "web-arrays-objects-2",
      type: "code",
      language: "javascript",
      title: "The names of the adults",
      prompt: `You are given an array of people, each with a \`name\` and an \`age\`. Write the function \`adultNames(people)\`:
it returns an array of the **names** of those who are 18 or older, in the same order.

For the curious: the pair of methods \`filter\` and \`map\` will do it, but an ordinary loop is fine too.`,
      hints: [
        "`people.filter((p) => p.age >= 18)` keeps only the adults.",
        "`.map((p) => p.name)` turns an array of people into an array of names. Methods can be chained one after another.",
      ],
      starter: "function adultNames(people) {\n  // Your code\n}\n",
      solution: `function adultNames(people) {
  return people.filter((person) => person.age >= 18).map((person) => person.name);
}
`,
      tests: [
        {
          name: "It returns the names of the adults in order",
          code: 'expect(adultNames([{ name: "Anna", age: 25 }, { name: "Ben", age: 12 }, { name: "Vera", age: 18 }])).toEqual(["Anna", "Vera"]);',
        },
        {
          name: "With no adults the array is empty",
          code: 'expect(adultNames([{ name: "Greg", age: 7 }])).toEqual([]);',
        },
        {
          name: "The original array is not changed",
          code: 'const people = [{ name: "Anna", age: 30 }, { name: "Ben", age: 5 }]; adultNames(people); expect(people).toHaveLength(2);',
        },
      ],
    },
    {
      id: "web-arrays-objects-3",
      type: "code",
      language: "javascript",
      title: "How often each letter occurs",
      prompt: `Write the function \`countLetters(word)\`: it returns an **object** in which a key is a letter
and its value is how many times that letter occurs in the word. For “mama”, for example, the result is
\`{ m: 2, a: 2 }\`. For an empty string it is the empty object \`{}\`.`,
      hints: [
        "Create an empty object, `const counts = {};`, and go through the letters with `for (const letter of word)`.",
        "If the object does not have the letter yet, `counts[letter]` is `undefined`. So write `counts[letter] = (counts[letter] ?? 0) + 1;`.",
      ],
      starter: "function countLetters(word) {\n  // Your code\n}\n",
      solution: `function countLetters(word) {
  const counts = {};
  for (const letter of word) {
    counts[letter] = (counts[letter] ?? 0) + 1;
  }
  return counts;
}
`,
      tests: [
        { name: "The word “mama”", code: 'expect(countLetters("mama")).toEqual({ m: 2, a: 2 });' },
        {
          name: "The word “banana”",
          code: 'expect(countLetters("banana")).toEqual({ b: 1, a: 3, n: 2 });',
        },
        { name: "An empty string", code: 'expect(countLetters("")).toEqual({});' },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How do you get the first element of the array `colors`?",
      options: ["`colors[1]`", "`colors[0]`", "`colors.first`", "`colors(0)`"],
      correct: 1,
      explanation:
        "The elements of an array are numbered from zero: the first is `colors[0]`, the second is `colors[1]`.",
    },
    {
      prompt: "What does the method `push` do?",
      options: [
        "It removes the last element",
        "It adds an element to the end of the array",
        "It sorts the array",
        "It copies the array",
      ],
      correct: 1,
      explanation: "`list.push(5)` adds 5 to the end of the list and changes the array itself.",
    },
    {
      prompt: "What does `[1, 2, 3].map((n) => n * 2)` return?",
      options: ["`[1, 2, 3]`", "`6`", "`[2, 4, 6]`", "`[1, 4, 9]`"],
      correct: 2,
      explanation:
        "`map` applies the function to every element and returns a **new** array of the results.",
    },
    {
      prompt: "How do you read the property `city` of the object `user`?",
      options: ["`user.city`", "`user->city`", "`user(city)`", "`city.user`"],
      correct: 0,
      explanation:
        "A property is read with a dot: `user.city`. If the name is kept in a variable, write `user[name]`.",
    },
    {
      prompt: "What does `[5, 12, 8, 3].filter((n) => n > 4)` return?",
      options: ["`[5, 12, 8]`", "`[12]`", "`[5, 12, 8, 3]`", "`3`"],
      correct: 0,
      explanation:
        "`filter` keeps only the elements for which the function returned `true`, and the order stays.",
    },
  ],
};
