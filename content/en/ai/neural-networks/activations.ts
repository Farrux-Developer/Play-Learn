import type { Lesson } from "@/content/schema";

export const activations: Lesson = {
  id: "ai-activations",
  slug: "activations",
  title: "Activation functions",
  summary: "Why a neuron needs a “bend”, and how a sum turns into a signal or into probabilities.",
  minutes: 45,
  tasks: [
    {
      id: "ai-activations-1",
      type: "code",
      language: "javascript",
      title: "The sigmoid and ReLU",
      prompt: `Write the two best-known activation functions:
- \`sigmoid(x)\` = 1 / (1 + e^(−x)): it smoothly maps any number into the range from 0 to 1 (the exponential is \`Math.exp\`);
- \`relu(x)\`: for negative numbers it returns 0, and for the rest the number itself.`,
      hints: [
        "`Math.exp(-x)` is e to the power of −x.",
        "`relu` can be written as `Math.max(0, x)`.",
      ],
      starter:
        "function sigmoid(x) {\n  // Your code\n}\n\nfunction relu(x) {\n  // Your code\n}\n",
      solution: `function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

function relu(x) {
  return Math.max(0, x);
}
`,
      tests: [
        { name: "The sigmoid at zero is 0.5", code: "expect(sigmoid(0)).toBe(0.5);" },
        {
          name: "A large number gives almost 1, and a very negative one almost 0",
          code: "expect(sigmoid(10)).toBeCloseTo(1, 3); expect(sigmoid(-10)).toBeCloseTo(0, 3);",
        },
        {
          name: "The sigmoid is symmetric",
          code: "expect(sigmoid(2) + sigmoid(-2)).toBeCloseTo(1, 10);",
        },
        {
          name: "ReLU turns negative numbers into zero",
          code: "expect(relu(-3)).toBe(0); expect(relu(0)).toBe(0);",
        },
        { name: "ReLU lets positive numbers through", code: "expect(relu(4.5)).toBe(4.5);" },
      ],
    },
    {
      id: "ai-activations-2",
      type: "code",
      language: "javascript",
      title: "Softmax: scores into probabilities",
      prompt: `When a network chooses one of several classes, it gives a “score” for each. The softmax function turns them into
probabilities: positive numbers that add up to 1. The formula for every score is \`e^score / the sum of all e^score\`.

Write \`softmax(scores)\`. So as not to get huge numbers, first subtract the largest score from every score (the result does
not change, and nothing overflows).`,
      hints: [
        "Find `const max = Math.max(...scores);` and work out `Math.exp(score - max)` for every score.",
        "Use the sum of those values as the denominator.",
      ],
      starter: "function softmax(scores) {\n  // Return an array of probabilities\n}\n",
      solution: `function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);

  return exps.map((value) => value / total);
}
`,
      tests: [
        {
          name: "Equal scores give equal probabilities",
          code: "expect(softmax([1, 1])).toEqual([0.5, 0.5]);",
        },
        {
          name: "The larger the score, the larger the probability",
          code: "const [a, b, c] = softmax([2, 1, 0.1]); expect(a).toBeCloseTo(0.659, 3); expect(b).toBeCloseTo(0.2424, 3); expect(c).toBeCloseTo(0.0986, 3);",
        },
        {
          name: "The probabilities add up to 1",
          code: "expect(softmax([3, -1, 0.5, 8]).reduce((sum, p) => sum + p, 0)).toBeCloseTo(1, 10);",
        },
        {
          name: "Huge scores do not break the calculation",
          code: "const [a, b] = softmax([1000, 1000]); expect(a).toBeCloseTo(0.5, 10); expect(b).toBeCloseTo(0.5, 10);",
        },
      ],
    },
    {
      id: "ai-activations-3",
      type: "code",
      language: "javascript",
      title: "Which answer the network chose",
      prompt: `The function \`softmax\` is already written. Write \`predictLabel(scores, labels)\`: it turns the scores into probabilities, finds
the position of the largest one and returns an object \`{ label, confidence }\`, where \`label\` is the name of the class at that position in
\`labels\`, and \`confidence\` is its probability.`,
      hints: [
        "Find the position of the maximum with a loop: remember the index of the largest probability.",
        "The name is `labels[index]`, and the probability is `probabilities[index]`.",
      ],
      starter: `function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

function predictLabel(scores, labels) {
  // Return { label, confidence }
}
`,
      solution: `function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

function predictLabel(scores, labels) {
  const probabilities = softmax(scores);
  let best = 0;
  for (let i = 1; i < probabilities.length; i++) {
    if (probabilities[i] > probabilities[best]) best = i;
  }

  return { label: labels[best], confidence: probabilities[best] };
}
`,
      tests: [
        {
          name: "It picks the class with the highest score",
          code: 'const result = predictLabel([1, 3, 2], ["cat", "dog", "bird"]); expect(result.label).toBe("dog"); expect(result.confidence).toBeCloseTo(0.6652, 3);',
        },
        {
          name: "The first class can win too",
          code: 'expect(predictLabel([5, 0, 0], ["a", "b", "c"]).label).toBe("a");',
        },
        {
          name: "With equal scores the confidence is shared equally",
          code: 'const result = predictLabel([2, 2, 2, 2], ["a", "b", "c", "d"]); expect(result.confidence).toBeCloseTo(0.25, 10);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt:
        "Why is an activation function needed, if the weighted sum could simply be passed on?",
      options: [
        "Without it, however many layers there were, the whole network would stay one linear formula",
        "So that a neuron gives whole numbers",
        "So that a neural network works faster",
        "So that the data takes up less room",
      ],
      correct: 0,
      explanation:
        "A sum of linear functions is a linear function again. Only a non-linear activation lets the layers “bend” the borders and learn complex patterns.",
    },
    {
      prompt: "Into which range does the sigmoid map any number?",
      options: ["From −1 to 1", "From 0 to 1", "From 0 to infinity", "From −∞ to +∞"],
      correct: 1,
      explanation:
        "The result of the sigmoid is always between 0 and 1, so it is handy to read it as a probability or as “how far the neuron is switched on”.",
    },
    {
      prompt: "What does ReLU do with the number −7?",
      options: ["It returns −7", "It returns 7", "It returns 0", "It returns −1"],
      correct: 2,
      explanation:
        "ReLU (*rectified linear unit*) turns negative values into zero and lets positive ones through unchanged. It is simple, and it works well in deep networks.",
    },
    {
      prompt: "What is softmax most often used for in the last layer of a classifier?",
      options: [
        "To turn the scores of the classes into probabilities that add up to 1",
        "To remove the bad classes",
        "To raise the learning rate",
        "To normalise the features",
      ],
      correct: 0,
      explanation:
        "Softmax makes the output look like a probability distribution: “cat 70%, dog 25%, bird 5%”.",
    },
    {
      prompt:
        "What happens with softmax([1000, 1000]) if the formula is computed head-on, without subtracting the maximum?",
      options: [
        "The result is [0.5, 0.5]",
        "The result is NaN, because e¹⁰⁰⁰ is too large for a computer",
        "The result is [1, 1]",
        "The result is [0, 0]",
      ],
      correct: 1,
      explanation:
        "e to the power of 1000 turns into infinity, and infinity divided by infinity gives NaN. Subtracting the largest score does not change the result, but it makes the numbers safe.",
    },
  ],
};
