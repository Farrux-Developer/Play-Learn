import type { Lesson } from "@/content/schema";

export const linearRegression: Lesson = {
  id: "ai-linear-regression",
  slug: "linear-regression",
  title: "Your first model: linear regression",
  summary: "How to draw a line through points, measure the error and find the best line.",
  minutes: 45,
  tasks: [
    {
      id: "ai-linear-regression-1",
      type: "code",
      language: "javascript",
      title: "Predictions along a line",
      prompt: `A straight-line model is given by two numbers, the slope \`w\` and the intercept \`b\`, and the prediction for \`x\` is
\`w * x + b\`. Write two functions:
- \`predict(w, b, x)\` is the prediction for one number;
- \`predictAll(w, b, xs)\` is the array of predictions for the array \`xs\`.`,
      hints: [
        "`predict` is one formula: `return w * x + b;`.",
        "`predictAll` is `xs.map(...)`, and inside it you can call `predict`.",
      ],
      starter:
        "function predict(w, b, x) {\n  // Your code\n}\n\nfunction predictAll(w, b, xs) {\n  // Your code\n}\n",
      solution: `function predict(w, b, x) {
  return w * x + b;
}

function predictAll(w, b, xs) {
  return xs.map((x) => predict(w, b, x));
}
`,
      tests: [
        { name: "One prediction", code: "expect(predict(2, 1, 5)).toBe(11);" },
        {
          name: "A slope of zero always gives the intercept",
          code: "expect(predict(0, 7, 100)).toBe(7);",
        },
        {
          name: "Predictions for an array",
          code: "expect(predictAll(3, -1, [0, 1, 2])).toEqual([-1, 2, 5]);",
        },
      ],
    },
    {
      id: "ai-linear-regression-2",
      type: "code",
      language: "javascript",
      title: "Measuring the error",
      prompt: `How do you tell whether a line is good? Measure how far its predictions are from the truth.
Write \`mse(actual, predicted)\`, the **mean squared error**: for every pair work out the difference,
square it, and return the mean of those squares.`,
      hints: [
        "For every position `i`: `(actual[i] - predicted[i]) ** 2`.",
        "Add the squares up (with a loop or `reduce`) and divide by the number of pairs.",
      ],
      starter: "function mse(actual, predicted) {\n  // Your code\n}\n",
      solution: `function mse(actual, predicted) {
  let sum = 0;
  for (let i = 0; i < actual.length; i++) {
    sum += (actual[i] - predicted[i]) ** 2;
  }

  return sum / actual.length;
}
`,
      tests: [
        {
          name: "The errors 1 and −2 give the mean (1 + 4) / 2",
          code: "expect(mse([3, 5], [2, 7])).toBe(2.5);",
        },
        {
          name: "Perfect predictions have an error of 0",
          code: "expect(mse([1, 2, 3], [1, 2, 3])).toBe(0);",
        },
        {
          name: "The sign of an error does not matter",
          code: "expect(mse([10], [13])).toBe(mse([10], [7]));",
        },
      ],
    },
    {
      id: "ai-linear-regression-3",
      type: "code",
      language: "javascript",
      title: "The best line by a formula",
      prompt: `For one feature the best line can be found with a ready formula (the method of least squares):
- \`w = Σ((x − mx) · (y − my)) / Σ((x − mx)²)\`, where \`mx\` and \`my\` are the means of \`xs\` and \`ys\`;
- \`b = my − w · mx\`.

Write \`fitLine(xs, ys)\`, which returns the object \`{ w, b }\`.`,
      hints: [
        "First find the means `mx` and `my`.",
        "In a loop gather two sums: `top += (xs[i] - mx) * (ys[i] - my)` and `bottom += (xs[i] - mx) ** 2`.",
        "Then `w = top / bottom`, and `b = my - w * mx`.",
      ],
      starter: "function fitLine(xs, ys) {\n  // Return { w, b }\n}\n",
      solution: `function fitLine(xs, ys) {
  const n = xs.length;
  const mx = xs.reduce((sum, x) => sum + x, 0) / n;
  const my = ys.reduce((sum, y) => sum + y, 0) / n;

  let top = 0;
  let bottom = 0;
  for (let i = 0; i < n; i++) {
    top += (xs[i] - mx) * (ys[i] - my);
    bottom += (xs[i] - mx) ** 2;
  }

  const w = top / bottom;
  return { w, b: my - w * mx };
}
`,
      tests: [
        {
          name: "The points lie on the line y = 2x + 1",
          code: "const { w, b } = fitLine([1, 2, 3, 4], [3, 5, 7, 9]); expect(w).toBeCloseTo(2, 5); expect(b).toBeCloseTo(1, 5);",
        },
        {
          name: "The falling line y = −x + 10",
          code: "const { w, b } = fitLine([0, 5, 10], [10, 5, 0]); expect(w).toBeCloseTo(-1, 5); expect(b).toBeCloseTo(10, 5);",
        },
        {
          name: "Points with noise: the line passes between them",
          code: "const { w, b } = fitLine([1, 2, 3, 4, 5], [2.2, 3.9, 6.1, 8.0, 9.9]); expect(w).toBeCloseTo(1.95, 3); expect(b).toBeCloseTo(0.17, 3);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What do the numbers `w` and `b` mean in the model `y = w·x + b`?",
      options: [
        "`w` is the slope of the line (how much y grows when x grows by 1), and `b` is the value of y at x = 0",
        "`w` is the width of the graph, and `b` is its height",
        "`w` is the number of examples, and `b` is the number of features",
        "It is the name of an algorithm",
      ],
      correct: 0,
      explanation:
        "The slope shows the strength of the link, and the intercept shows the starting value. These two numbers are what training picks.",
    },
    {
      prompt: "Why are the differences between prediction and truth squared in the MSE?",
      options: [
        "So that positive and negative errors do not cancel out, and large misses are punished harder",
        "So that the numbers become whole",
        "To make the calculation faster",
        "It is just a tradition with no reason",
      ],
      correct: 0,
      explanation:
        "Without the square, the errors +5 and −5 would add up to 0, and a bad model would look perfect. The square removes the sign and punishes large misses harder.",
    },
    {
      prompt: "A line with MSE = 0 on the training data is…",
      options: [
        "A line that passes exactly through all the training points",
        "A line that never makes a mistake on new data",
        "A line with a slope of zero",
        "A line found without data",
      ],
      correct: 0,
      explanation:
        "A zero error in training says only that the points lie on one line. How the model behaves on new data has to be checked separately.",
    },
    {
      prompt:
        "A line was trained on data about flats of 30 to 80 m². What happens if you ask for the price of 500 m²?",
      options: [
        "The answer will be as reliable as for 50 m²",
        "The answer may turn out badly wrong: the model has gone beyond what it has seen",
        "The program will give an error",
        "The model will rebuild itself automatically",
      ],
      correct: 1,
      explanation:
        "Predictions beyond the range of the data are called extrapolation. The pattern there may be quite different.",
    },
    {
      prompt:
        "Which method works out a regression with one feature by a ready formula, without many attempts?",
      options: [
        "The method of least squares",
        "The method of random guessing",
        "The method of nearest neighbours",
        "The k-means method",
      ],
      correct: 0,
      explanation:
        "The formula of the method of least squares gives at once the line with the smallest mean squared error. Complex models have no formula, and their parameters are sought step by step: the next lesson is about that.",
    },
  ],
};
