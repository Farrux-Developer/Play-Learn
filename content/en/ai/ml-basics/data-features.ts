import type { Lesson } from "@/content/schema";

export const dataFeatures: Lesson = {
  id: "ai-data-features",
  slug: "data-features",
  title: "Data and features",
  summary:
    "What a data set is made of, how to put numbers in order, and how to check a model honestly.",
  minutes: 45,
  tasks: [
    {
      id: "ai-data-features-1",
      type: "code",
      language: "javascript",
      title: "The mean and the median",
      prompt: `Write two functions for an array of numbers:
- \`mean(values)\` is the arithmetic mean;
- \`median(values)\` is the median: the middle element of the sorted array (for an even count, the mean of the two middle ones).

The original array must not be changed.`,
      hints: [
        "The mean is the sum divided by the count. `reduce` is a handy way to find the sum.",
        "To sort a copy: `[...values].sort((a, b) => a - b)`. Without a comparison function, `sort` sorts the values as strings.",
      ],
      starter:
        "function mean(values) {\n  // Your code\n}\n\nfunction median(values) {\n  // Your code\n}\n",
      solution: `function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
`,
      tests: [
        { name: "The mean", code: "expect(mean([2, 4, 9])).toBe(5);" },
        { name: "The median of an odd count", code: "expect(median([9, 1, 5])).toBe(5);" },
        { name: "The median of an even count", code: "expect(median([8, 1, 4, 2])).toBe(3);" },
        {
          name: "The median does not suffer from outliers, and the mean does",
          code: "const salaries = [40, 45, 50, 55, 1000]; expect(median(salaries)).toBe(50); expect(mean(salaries)).toBe(238);",
        },
        {
          name: "The original array is not changed",
          code: "const data = [3, 1, 2]; median(data); expect(data).toEqual([3, 1, 2]);",
        },
      ],
    },
    {
      id: "ai-data-features-2",
      type: "code",
      language: "javascript",
      title: "Bringing values to one scale",
      prompt: `Features on different scales (height in centimetres and weight in tonnes) get in a model's way. Write
\`minMaxScale(values)\`: the function brings the numbers into the range from 0 to 1 by the formula
\`(x − min) / (max − min)\`. If all the numbers are the same (you cannot divide by zero), return zeros.`,
      hints: [
        "Find the bounds: `Math.min(...values)` and `Math.max(...values)`.",
        "Check the case `max === min` first and return an array of zeros: `values.map(() => 0)`.",
      ],
      starter: "function minMaxScale(values) {\n  // Your code\n}\n",
      solution: `function minMaxScale(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) return values.map(() => 0);

  return values.map((value) => (value - min) / (max - min));
}
`,
      tests: [
        {
          name: "The numbers 10, 20, 30 become 0, 0.5, 1",
          code: "expect(minMaxScale([10, 20, 30])).toEqual([0, 0.5, 1]);",
        },
        {
          name: "The order is kept",
          code: "expect(minMaxScale([5, 1, 3])).toEqual([1, 0, 0.5]);",
        },
        {
          name: "Equal numbers give zeros",
          code: "expect(minMaxScale([7, 7, 7])).toEqual([0, 0, 0]);",
        },
      ],
    },
    {
      id: "ai-data-features-3",
      type: "code",
      language: "javascript",
      title: "The training part and the test part",
      prompt: `A model cannot be checked on the same examples it learned from: that is like setting an exam
with questions known in advance. Write \`trainTestSplit(items, testShare)\`: it returns the object
\`{ train, test }\`. \`test\` gets the share \`testShare\` of the **last** elements (rounded down),
and the rest go to \`train\`. The order is kept. (In practice the array is shuffled first.)`,
      hints: [
        "The size of the test part: `Math.floor(items.length * testShare)`.",
        "`slice` can cut an array into two parts: `items.slice(0, boundary)` and `items.slice(boundary)`.",
      ],
      starter: "function trainTestSplit(items, testShare) {\n  // Your code\n}\n",
      solution: `function trainTestSplit(items, testShare) {
  const testSize = Math.floor(items.length * testShare);
  const boundary = items.length - testSize;

  return { train: items.slice(0, boundary), test: items.slice(boundary) };
}
`,
      tests: [
        {
          name: "Ten examples, twenty per cent for the test",
          code: "const { train, test } = trainTestSplit([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.2); expect(train).toEqual([1, 2, 3, 4, 5, 6, 7, 8]); expect(test).toEqual([9, 10]);",
        },
        {
          name: "The parts do not overlap, and together they give every example",
          code: "const items = [1, 2, 3, 4, 5, 6, 7]; const { train, test } = trainTestSplit(items, 0.3); expect([...train, ...test]).toEqual(items);",
        },
        {
          name: "With a share of zero everything goes to training",
          code: "const { train, test } = trainTestSplit([1, 2, 3], 0); expect(train).toEqual([1, 2, 3]); expect(test).toEqual([]);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What are the features of a data set?",
      options: [
        "The properties of an object from which a model makes its prediction: area, age, the number of links",
        "The correct answers to the examples",
        "The names of models",
        "Errors in the data",
      ],
      correct: 0,
      explanation:
        "Features are the input of a model, and the correct answer is called the *label* or the target variable.",
    },
    {
      prompt: "Why is data divided into a training part and a test part?",
      options: [
        "To make training twice as fast",
        "To check the model honestly on examples it has not seen",
        "To remove repeated examples",
        "It is a formality with no meaning",
      ],
      correct: 1,
      explanation:
        "If a model is checked on its training examples, it may simply have “learned” them by heart. A check on new data shows how it will behave in real life.",
    },
    {
      prompt:
        "Which way is needed to use the feature “city” (London, Leeds, York) in a model of numbers?",
      options: [
        "Replace the cities with the numbers 1, 2, 3 and take York to be “greater” than London",
        "Make a 0/1 column for every city: “this city or not” (one-hot encoding)",
        "Remove the feature for good",
        "Write the city as text and give it to the model as it is",
      ],
      correct: 1,
      explanation:
        "Numbers invent an order that does not exist. One-hot columns describe a category honestly: Leeds is `[0, 1, 0]`.",
    },
    {
      prompt:
        "For the salaries [40, 45, 50, 55, 1000], which figure describes a “typical” salary better?",
      options: ["The mean: 238", "The median: 50", "The maximum: 1000", "The sum: 1190"],
      correct: 1,
      explanation: "A single outlier pulls the mean far up, while the median stays steady.",
    },
    {
      prompt: "What happens when features are scaled by the min-max method?",
      options: [
        "All the values turn into zeros",
        "The numbers are moved linearly into the range from 0 to 1",
        "The largest values are removed from the data",
        "The numbers are rounded to whole ones",
      ],
      correct: 1,
      explanation:
        "The smallest value becomes 0, the largest 1, and the rest lie between them. That makes features on different scales comparable.",
    },
  ],
};
