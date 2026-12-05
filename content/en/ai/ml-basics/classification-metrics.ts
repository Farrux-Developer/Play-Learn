import type { Lesson } from "@/content/schema";

export const classificationMetrics: Lesson = {
  id: "ai-classification-metrics",
  slug: "classification-metrics",
  title: "Classification and metrics",
  summary:
    "How the nearest neighbours algorithm picks a category, and how to judge the quality of answers fairly.",
  minutes: 50,
  tasks: [
    {
      id: "ai-classification-metrics-1",
      type: "code",
      language: "javascript",
      title: "The distance between objects",
      prompt: `Objects are described by lists of features, for example \`[height, weight]\`. “Similar” means a small
distance. Write \`distance(a, b)\`: the Euclidean distance between two lists of the same length, which is
the square root of the sum of the squared differences of the matching numbers.`,
      hints: [
        "For two features it is Pythagoras' theorem: `Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)`.",
        "For any length, go through the indexes with a loop and add up the squares.",
      ],
      starter: "function distance(a, b) {\n  // Your code\n}\n",
      solution: `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }

  return Math.sqrt(sum);
}
`,
      tests: [
        { name: "The 3-4-5 triangle", code: "expect(distance([0, 0], [3, 4])).toBe(5);" },
        {
          name: "The distance to itself is 0",
          code: "expect(distance([2, 7, 1], [2, 7, 1])).toBe(0);",
        },
        { name: "Three features", code: "expect(distance([1, 2, 2], [0, 0, 0])).toBe(3);" },
        {
          name: "The distance does not depend on the order",
          code: "expect(distance([5, 1], [2, 5])).toBe(distance([2, 5], [5, 1]));",
        },
      ],
    },
    {
      id: "ai-classification-metrics-2",
      type: "code",
      language: "javascript",
      title: "The nearest neighbours algorithm",
      prompt: `The k nearest neighbours algorithm (k-NN) decides the category of a new object like this: find the \`k\` closest
training objects and pick the category that occurs among them most often. The function \`distance\` is already there.
Write \`knnPredict(points, labels, query, k)\`: \`points\` is a list of objects, \`labels\` their categories (in the same order),
and \`query\` the new object. Return the category that wins. (There are no ties in the tests.)`,
      hints: [
        "For every point keep a pair, “the distance to the query and the label”, sort by distance and take the first `k`.",
        "Votes are counted in an object used as a dictionary: `votes[label] = (votes[label] ?? 0) + 1`.",
        "The winner is the label with the most votes.",
      ],
      starter: `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(sum);
}

function knnPredict(points, labels, query, k) {
  // Return the category that occurs most often among the k nearest neighbours
}
`,
      solution: `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(sum);
}

function knnPredict(points, labels, query, k) {
  const neighbours = points
    .map((point, index) => ({ label: labels[index], dist: distance(point, query) }))
    .sort((first, second) => first.dist - second.dist)
    .slice(0, k);

  const votes = {};
  for (const { label } of neighbours) {
    votes[label] = (votes[label] ?? 0) + 1;
  }

  let best = neighbours[0].label;
  for (const label of Object.keys(votes)) {
    if (votes[label] > votes[best]) best = label;
  }
  return best;
}
`,
      tests: [
        {
          name: "A point next to the group “a”",
          code: 'const points = [[1, 1], [1, 2], [2, 1], [8, 8], [9, 8], [8, 9]]; const labels = ["a", "a", "a", "b", "b", "b"]; expect(knnPredict(points, labels, [2, 2], 3)).toBe("a");',
        },
        {
          name: "A point next to the group “b”",
          code: 'const points = [[1, 1], [1, 2], [2, 1], [8, 8], [9, 8], [8, 9]]; const labels = ["a", "a", "a", "b", "b", "b"]; expect(knnPredict(points, labels, [8, 7], 3)).toBe("b");',
        },
        {
          name: "The majority of the nearest wins, not the single closest one",
          code: 'const points = [[0, 0], [3, 0], [3, 1], [30, 30]]; const labels = ["x", "y", "y", "x"]; expect(knnPredict(points, labels, [1, 0], 1)).toBe("x"); expect(knnPredict(points, labels, [1, 0], 3)).toBe("y");',
        },
      ],
    },
    {
      id: "ai-classification-metrics-3",
      type: "code",
      language: "javascript",
      title: "Accuracy, precision and recall",
      prompt: `Judge the work of a spam classifier. You are given two lists of boolean values of the same length:
\`actual\` (is it really spam?) and \`predicted\` (did the model say “spam”?). Write \`metrics(actual, predicted)\`,
which returns an object:
- \`accuracy\`: the share of correct answers;
- \`precision\`: the share of real spam among what the model called spam;
- \`recall\`: the share of spam that was found among all the real spam.

When there is nothing to divide by (the model never said “spam”, or there is no spam), return 0 instead of \`NaN\`.`,
      hints: [
        "Count four numbers: TP (spam, and called spam), FP (not spam, but called spam), FN (spam, but missed), TN (not spam, and not called spam).",
        "`accuracy = (TP + TN) / total`, `precision = TP / (TP + FP)`, `recall = TP / (TP + FN)`.",
      ],
      starter:
        "function metrics(actual, predicted) {\n  // Return { accuracy, precision, recall }\n}\n",
      solution: `function metrics(actual, predicted) {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  for (let i = 0; i < actual.length; i++) {
    if (actual[i] && predicted[i]) tp++;
    else if (!actual[i] && predicted[i]) fp++;
    else if (actual[i] && !predicted[i]) fn++;
    else tn++;
  }

  return {
    accuracy: (tp + tn) / actual.length,
    precision: tp + fp === 0 ? 0 : tp / (tp + fp),
    recall: tp + fn === 0 ? 0 : tp / (tp + fn),
  };
}
`,
      tests: [
        {
          name: "A mixed case: two hits, one miss, one false alarm",
          code: "const result = metrics([true, true, true, false, false], [true, true, false, true, false]); expect(result.accuracy).toBeCloseTo(0.6, 5); expect(result.precision).toBeCloseTo(2 / 3, 5); expect(result.recall).toBeCloseTo(2 / 3, 5);",
        },
        {
          name: "A perfect classifier",
          code: "expect(metrics([true, false, true], [true, false, true])).toEqual({ accuracy: 1, precision: 1, recall: 1 });",
        },
        {
          name: "A model that always answers “not spam”: accuracy is high, and recall is zero",
          code: "const actual = [true, false, false, false, false, false, false, false, false, false]; const result = metrics(actual, actual.map(() => false)); expect(result.accuracy).toBe(0.9); expect(result.recall).toBe(0); expect(result.precision).toBe(0);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How does the k nearest neighbours algorithm decide the category of a new object?",
      options: [
        "It picks the category that occurs most often among the k most similar training objects",
        "It fits a line through all the points",
        "It picks a random category",
        "It takes the rarest category",
      ],
      correct: 0,
      explanation:
        "“Tell me who your neighbours are, and I will tell you who you are.” There is no training as such: the algorithm simply keeps the examples.",
    },
    {
      prompt: "Why do features have to be brought to one scale before k-NN?",
      options: [
        "So that a feature with large numbers does not dominate the distance",
        "So that the data takes up less room",
        "So that all the categories become the same",
        "It is needed only for regression",
      ],
      correct: 0,
      explanation:
        "If height is measured in centimetres and weight in tonnes, height decides the distance almost entirely. Normalisation makes the features count equally.",
    },
    {
      prompt:
        "A spam classifier names 990 letters out of 1000 correctly because it simply always answers “not spam”, and 1% of the data is spam. What does that mean?",
      options: [
        "The model is excellent: it is 99% right",
        "Accuracy is misleading: recall is zero, and not one spam letter has been found",
        "The model has overfitted",
        "The data has to be deleted",
      ],
      correct: 1,
      explanation:
        "With unbalanced classes the share of correct answers says almost nothing. You have to look at precision and recall for the rare class.",
    },
    {
      prompt: "What does recall measure?",
      options: [
        "What share of the real positive cases the model found",
        "What share of the cases the model called positive are real ones",
        "How many answers were correct in all",
        "How fast the model works",
      ],
      correct: 0,
      explanation:
        "Recall answers the question “how much of the real spam did we catch?”. It matters when a miss is costly, for example when looking for an illness.",
    },
    {
      prompt: "When is high precision especially important?",
      options: [
        "When a false alarm is costly: for example, a real letter gets deleted as spam",
        "When there is little data",
        "When training has to be made faster",
        "Never: accuracy is enough",
      ],
      correct: 0,
      explanation:
        "High precision means that what is called “spam” almost always is spam. Between precision and recall you usually have to find a compromise.",
    },
  ],
};
