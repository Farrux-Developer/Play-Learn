import type { Lesson } from "@/content/schema";

const helpers = `// A 5×5 picture: “#” is a filled pixel, “.” is an empty one.
function toVector(bitmap) {
  return bitmap.join("").split("").map((symbol) => (symbol === "#" ? 1 : 0));
}

function hammingDistance(a, b) {
  let different = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) different += 1;
  }

  return different;
}
`;

const templates = `const templates = {
  "0": [".###.", "#...#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#.."],
};
`;

export const digitRecognition: Lesson = {
  id: "ai-digit-recognition",
  slug: "digit-recognition",
  title: "Project: recognising digits",
  summary: "How a computer “sees” a picture and finds a familiar digit in it.",
  minutes: 55,
  tasks: [
    {
      id: "ai-digit-recognition-1",
      type: "code",
      language: "javascript",
      title: "A picture into numbers",
      prompt: `A computer sees a picture as a table of numbers. Our picture is a 5×5 grid, given as five strings of five characters:
“\`#\`” is a filled pixel, and “\`.\`” is an empty one. Write \`toVector(bitmap)\`: it turns such a list of strings into **one
flat array** of 25 numbers (1 for “#”, 0 for “.”), row after row.`,
      hints: [
        'Join the strings into one: `bitmap.join("")`.',
        'Split it into characters with `.split("")` and turn each into a number with `map`.',
      ],
      starter: "function toVector(bitmap) {\n  // Your code\n}\n",
      solution: `function toVector(bitmap) {
  return bitmap.join("").split("").map((symbol) => (symbol === "#" ? 1 : 0));
}
`,
      tests: [
        {
          name: "A 3×3 picture turns into nine numbers",
          code: 'expect(toVector(["#.#", ".#.", "#.#"])).toEqual([1, 0, 1, 0, 1, 0, 1, 0, 1]);',
        },
        {
          name: "An empty picture is all zeros",
          code: 'expect(toVector(["...", "..."])).toEqual([0, 0, 0, 0, 0, 0]);',
        },
        {
          name: "A 5×5 picture is 25 numbers",
          code: 'expect(toVector([".###.", "#...#", "#...#", "#...#", ".###."])).toHaveLength(25);',
        },
      ],
    },
    {
      id: "ai-digit-recognition-2",
      type: "code",
      language: "javascript",
      title: "How many pixels differ",
      prompt: `To compare two pictures, we count in how many pixels they **differ**. That number is called the
**Hamming distance**. Write \`hammingDistance(a, b)\`: \`a\` and \`b\` are arrays of the same length; return the number of
positions where the values are not the same.`,
      hints: ["Go through the indexes and increase a counter whenever `a[i] !== b[i]`."],
      starter: "function hammingDistance(a, b) {\n  // Your code\n}\n",
      solution: `function hammingDistance(a, b) {
  let different = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) different += 1;
  }

  return different;
}
`,
      tests: [
        {
          name: "The same pictures: 0",
          code: "expect(hammingDistance([1, 0, 1], [1, 0, 1])).toBe(0);",
        },
        {
          name: "Two pixels differ",
          code: "expect(hammingDistance([1, 0, 1, 1], [1, 1, 1, 0])).toBe(2);",
        },
        {
          name: "Completely opposite",
          code: "expect(hammingDistance([0, 0, 0], [1, 1, 1])).toBe(3);",
        },
      ],
    },
    {
      id: "ai-digit-recognition-3",
      type: "code",
      language: "javascript",
      title: "Recognising a digit",
      prompt: `The functions \`toVector\` and \`hammingDistance\` are already written, and the object \`templates\` holds model pictures of the digits 0, 1 and 7.
Write \`recognize(templates, bitmap)\`: it compares the drawing \`bitmap\` with every template and returns the **name**
(the key) of the most similar one, that is, the one at the smallest distance. If they are equal, the one that comes earlier.`,
      hints: [
        "Go through the templates: `for (const [digit, template] of Object.entries(templates))`.",
        "For each, find `hammingDistance(toVector(template), toVector(bitmap))` and remember the best.",
      ],
      starter: `${helpers}
${templates}
function recognize(templates, bitmap) {
  // Return the key of the most similar template
}
`,
      solution: `${helpers}
${templates}
function recognize(templates, bitmap) {
  const drawing = toVector(bitmap);
  let best;
  let bestDistance = Infinity;

  for (const [digit, template] of Object.entries(templates)) {
    const distance = hammingDistance(toVector(template), drawing);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = digit;
    }
  }

  return best;
}
`,
      tests: [
        {
          name: "A zero with one pixel missing is still a zero",
          code: 'expect(recognize(templates, [".###.", "#...#", "#...#", "#....", ".###."])).toBe("0");',
        },
        {
          name: "A one with an extra pixel is a one",
          code: 'expect(recognize(templates, ["..#..", ".##..", "..#..", "..##.", ".###."])).toBe("1");',
        },
        {
          name: "A seven with an extra pixel is a seven",
          code: 'expect(recognize(templates, ["#####", "....#", "...#.", ".##..", "..#.."])).toBe("7");',
        },
        {
          name: "The perfect templates are recognised",
          code: "for (const digit of Object.keys(templates)) { expect(recognize(templates, templates[digit])).toBe(digit); }",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How does a computer represent a black-and-white picture?",
      options: [
        "As a table of numbers: the brightness of every pixel",
        "As a set of words that describe the picture",
        "As one number, the average brightness",
        "As a soundtrack",
      ],
      correct: 0,
      explanation:
        "A picture is a grid of pixels, and every pixel is a number. So the same algorithms apply to pictures as to any numbers.",
    },
    {
      prompt: "What does comparing with a template by the Hamming distance do?",
      options: [
        "It counts in how many pixels the picture differs from the template, and picks the smallest count",
        "It adds all the pixels up",
        "It finds the brightest pixel",
        "It finds the size of the picture",
      ],
      correct: 0,
      explanation:
        "The fewer pixels differ, the more the picture is like the template. It is a special case of the nearest neighbour idea.",
    },
    {
      prompt:
        "What will happen to our recogniser if the same digit is drawn but shifted two pixels to the right?",
      options: [
        "It may get it wrong: the pixels will not match the template, though the digit is the same",
        "It will recognise it without a mistake all the same",
        "It will give the message “the picture is shifted”",
        "It will shift the picture back by itself",
      ],
      correct: 0,
      explanation:
        "Comparing pixel by pixel is fragile: a small shift, a turn or another style of handwriting throws it off. That is exactly why real pictures need neural networks.",
    },
    {
      prompt: "In what way is a convolutional neural network better than comparing pixel by pixel?",
      options: [
        "It looks for patterns in the picture (edges, curves) wherever they happen to be",
        "It works without training",
        "It compares pixels faster",
        "It does not need data",
      ],
      correct: 0,
      explanation:
        "Convolutional layers “slide” over the picture with small windows and find the same elements in different places: a shifted picture hardly bothers them.",
    },
    {
      prompt: "What is data augmentation for pictures?",
      options: [
        "Making new training examples out of old ones: shifts, turns, noise, changes of brightness",
        "Removing bad pictures",
        "Packing pictures into an archive",
        "Colouring black-and-white pictures",
      ],
      correct: 0,
      explanation:
        "A model that has seen a digit in different positions learns to tell what matters from what is accidental. It is a cheap way to get more varied data.",
    },
  ],
};
