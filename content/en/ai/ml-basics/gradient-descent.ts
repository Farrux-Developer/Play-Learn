import type { Lesson } from "@/content/schema";

export const gradientDescent: Lesson = {
  id: "ai-gradient-descent",
  slug: "gradient-descent",
  title: "Gradient descent",
  summary: "How to find the best parameters by taking small steps down the slope of the error.",
  minutes: 50,
  tasks: [
    {
      id: "ai-gradient-descent-1",
      type: "code",
      language: "javascript",
      title: "Going down into the pit",
      prompt: `Let us find the minimum of the function \`f(x) = (x − 3)²\`. Its derivative is \`2 · (x − 3)\`: it shows
which way the function grows. Write \`descend(start, learningRate, steps)\`: start from \`x = start\` and \`steps\` times
take the step \`x = x − learningRate · derivative\`. Return the final \`x\`.`,
      hints: [
        "In the loop, at every step: `const slope = 2 * (x - 3); x = x - learningRate * slope;`.",
        "The variable `x` has to be declared with `let`, because it changes.",
      ],
      starter: "function descend(start, learningRate, steps) {\n  // Your code\n}\n",
      solution: `function descend(start, learningRate, steps) {
  let x = start;
  for (let i = 0; i < steps; i++) {
    const slope = 2 * (x - 3);
    x = x - learningRate * slope;
  }

  return x;
}
`,
      tests: [
        {
          name: "From a start at 0 we go down to 3",
          code: "expect(descend(0, 0.1, 100)).toBeCloseTo(3, 3);",
        },
        {
          name: "From a start at 10 we come to 3 as well",
          code: "expect(descend(10, 0.1, 100)).toBeCloseTo(3, 3);",
        },
        {
          name: "With zero steps we stay where we are",
          code: "expect(descend(7, 0.1, 0)).toBe(7);",
        },
        {
          name: "Too large a step leads further and further away",
          code: "expect(Math.abs(descend(0, 1.1, 10) - 3)).toBeGreaterThan(10);",
        },
      ],
    },
    {
      id: "ai-gradient-descent-2",
      type: "code",
      language: "javascript",
      title: "The gradient of a line's error",
      prompt: `For the model \`y = w · x + b\` and the mean squared error, the gradient (that is, “which way and how steeply
the error grows”) is worked out by these formulas, where \`err = (w · x + b) − y\` for every point and \`n\` is the number of points:
- \`dw = (2 / n) · Σ(err · x)\`;
- \`db = (2 / n) · Σ(err)\`.

Write \`gradients(w, b, xs, ys)\`, which returns \`{ dw, db }\`.`,
      hints: [
        "Create two sums, `sumW` and `sumB`, and go through the points with a loop.",
        "At every point: `const err = w * xs[i] + b - ys[i]; sumW += err * xs[i]; sumB += err;`.",
        "At the end multiply both sums by `2 / n`.",
      ],
      starter: "function gradients(w, b, xs, ys) {\n  // Return { dw, db }\n}\n",
      solution: `function gradients(w, b, xs, ys) {
  const n = xs.length;
  let sumW = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    const err = w * xs[i] + b - ys[i];
    sumW += err * xs[i];
    sumB += err;
  }

  return { dw: (2 / n) * sumW, db: (2 / n) * sumB };
}
`,
      tests: [
        {
          name: "The line y = 0 for points on y = 2x",
          code: "const { dw, db } = gradients(0, 0, [1, 2, 3], [2, 4, 6]); expect(dw).toBeCloseTo(-18.6667, 3); expect(db).toBeCloseTo(-8, 5);",
        },
        {
          name: "A perfect line has a gradient of zero",
          code: "const { dw, db } = gradients(2, 0, [1, 2, 3], [2, 4, 6]); expect(dw).toBeCloseTo(0, 8); expect(db).toBeCloseTo(0, 8);",
        },
        {
          name: "A mixed case",
          code: "const { dw, db } = gradients(1, 1, [1, 2, 3], [2, 4, 6]); expect(dw).toBeCloseTo(-5.3333, 3); expect(db).toBeCloseTo(-2, 5);",
        },
      ],
    },
    {
      id: "ai-gradient-descent-3",
      type: "code",
      language: "javascript",
      title: "Training a line step by step",
      prompt: `Put it all together. The function \`gradients\` is already written. Finish \`trainLine(xs, ys, learningRate, epochs)\`:
start from \`w = 0\`, \`b = 0\` and take a step \`epochs\` times: work out the gradient and move the parameters against it
(\`w -= learningRate · dw\`, \`b -= learningRate · db\`). Return \`{ w, b }\`.`,
      hints: [
        "Inside the loop: `const { dw, db } = gradients(w, b, xs, ys);`.",
        "The minus in the update is the main thing: we go **against** the gradient, down the slope of the error.",
      ],
      starter: `function gradients(w, b, xs, ys) {
  const n = xs.length;
  let sumW = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    const err = w * xs[i] + b - ys[i];
    sumW += err * xs[i];
    sumB += err;
  }

  return { dw: (2 / n) * sumW, db: (2 / n) * sumB };
}

function trainLine(xs, ys, learningRate, epochs) {
  // Return { w, b }
}
`,
      solution: `function gradients(w, b, xs, ys) {
  const n = xs.length;
  let sumW = 0;
  let sumB = 0;
  for (let i = 0; i < n; i++) {
    const err = w * xs[i] + b - ys[i];
    sumW += err * xs[i];
    sumB += err;
  }

  return { dw: (2 / n) * sumW, db: (2 / n) * sumB };
}

function trainLine(xs, ys, learningRate, epochs) {
  let w = 0;
  let b = 0;
  for (let epoch = 0; epoch < epochs; epoch++) {
    const { dw, db } = gradients(w, b, xs, ys);
    w -= learningRate * dw;
    b -= learningRate * db;
  }

  return { w, b };
}
`,
      tests: [
        {
          name: "It finds the line y = 2x + 1",
          code: "const { w, b } = trainLine([0, 1, 2, 3, 4], [1, 3, 5, 7, 9], 0.05, 3000); expect(w).toBeCloseTo(2, 1); expect(b).toBeCloseTo(1, 1);",
        },
        {
          name: "It finds the falling line y = −3x + 20",
          code: "const { w, b } = trainLine([0, 1, 2, 3, 4], [20, 17, 14, 11, 8], 0.05, 4000); expect(w).toBeCloseTo(-3, 1); expect(b).toBeCloseTo(20, 1);",
        },
        {
          name: "With no steps the parameters stay at zero",
          code: "expect(trainLine([1, 2], [3, 4], 0.1, 0)).toEqual({ w: 0, b: 0 });",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What does the gradient show?",
      options: [
        "Which way and how steeply the error function grows as the parameters change",
        "How many examples are left",
        "The number of errors in the data",
        "The name of the best model",
      ],
      correct: 0,
      explanation:
        "The gradient is the “direction uphill”. Moving the opposite way, we go down, that is, we make the error smaller.",
    },
    {
      prompt: "Which formula is used at every step of gradient descent?",
      options: [
        "`parameter = parameter + rate · gradient`",
        "`parameter = parameter − rate · gradient`",
        "`parameter = gradient`",
        "`parameter = parameter · 2`",
      ],
      correct: 1,
      explanation:
        "The gradient points to where the error grows, so it is subtracted from the parameter: we go down, not up.",
    },
    {
      prompt: "What happens if the learning rate is too large?",
      options: [
        "The model learns faster and more exactly",
        "The steps “jump over” the minimum, and the error may grow",
        "Nothing: the rate does not affect the result",
        "The gradient becomes zero",
      ],
      correct: 1,
      explanation:
        "It is like running down a slope in leaps that are too wide: you can fly over the bottom and land on the opposite slope higher than you started.",
    },
    {
      prompt: "What happens if the learning rate is too small?",
      options: [
        "The model never reaches the minimum: the gradient vanishes",
        "Training is very slow: many steps are needed",
        "The error starts to grow",
        "The model breaks",
      ],
      correct: 1,
      explanation:
        "Small steps are reliable, but the way down takes a long time. Picking the rate is one of the main practical tasks.",
    },
    {
      prompt: "What is an epoch in training?",
      options: [
        "One full pass over all the training examples",
        "The year in which the model was made",
        "The size of one step",
        "The number of parameters",
      ],
      correct: 0,
      explanation:
        "A model is usually trained for tens and hundreds of epochs: after each one the parameters get a little better.",
    },
  ],
};
