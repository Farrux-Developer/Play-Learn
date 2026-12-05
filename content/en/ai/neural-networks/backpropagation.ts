import type { Lesson } from "@/content/schema";

const neuronCode = `function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

// The error of a neuron with one input: (answer − wanted answer)².
function loss(x, y, w, b) {
  return (sigmoid(w * x + b) - y) ** 2;
}
`;

const gradientsCode = `// How the error depends on w and b (the chain rule).
function neuronGradients(x, y, w, b) {
  const out = sigmoid(w * x + b);
  const common = 2 * (out - y) * out * (1 - out);

  return { dw: common * x, db: common };
}
`;

export const backpropagation: Lesson = {
  id: "ai-backpropagation",
  slug: "backpropagation",
  title: "Backpropagation of the error",
  summary:
    "How a network finds out exactly which weights are to blame for an error, and how to correct them.",
  minutes: 55,
  tasks: [
    {
      id: "ai-backpropagation-1",
      type: "code",
      language: "javascript",
      title: "A derivative by feel",
      prompt: `When the formula of a derivative is hard to derive, the derivative can be **estimated**: move \`x\` a little forward and back and see
how the result has changed. Write \`numericalGradient(f, x, h = 0.00001)\`: it returns
\`(f(x + h) − f(x − h)) / (2 · h)\`.`,
      hints: [
        "`f` is a function: call it as `f(x + h)`.",
        "A default value for `h` is written in the brackets: `function numericalGradient(f, x, h = 0.00001)`.",
      ],
      starter: "function numericalGradient(f, x, h = 0.00001) {\n  // Your code\n}\n",
      solution: `function numericalGradient(f, x, h = 0.00001) {
  return (f(x + h) - f(x - h)) / (2 * h);
}
`,
      tests: [
        {
          name: "The derivative of x² at the point 3 is 6",
          code: "expect(numericalGradient((x) => x * x, 3)).toBeCloseTo(6, 4);",
        },
        {
          name: "The derivative of the sine at zero is 1",
          code: "expect(numericalGradient(Math.sin, 0)).toBeCloseTo(1, 4);",
        },
        {
          name: "A constant function has a derivative of zero",
          code: "expect(numericalGradient(() => 5, 10)).toBeCloseTo(0, 6);",
        },
      ],
    },
    {
      id: "ai-backpropagation-2",
      type: "code",
      language: "javascript",
      title: "Who is to blame for the error",
      prompt: `One neuron: \`out = sigmoid(w · x + b)\`, and the error is \`(out − y)²\`. By the chain rule the derivatives of the error are:
- \`dw = 2 · (out − y) · out · (1 − out) · x\`;
- \`db = 2 · (out − y) · out · (1 − out)\`.

Write \`neuronGradients(x, y, w, b)\`, which returns \`{ dw, db }\`. The functions \`sigmoid\` and \`loss\` are already there: the tests
will compare your answer with a numerical estimate.`,
      hints: [
        "First find `out = sigmoid(w * x + b)`.",
        "The common factor `2 * (out - y) * out * (1 - out)` occurs in both formulas: work it out once.",
      ],
      starter: `${neuronCode}
function neuronGradients(x, y, w, b) {
  // Return { dw, db }
}
`,
      solution: `${neuronCode}
${gradientsCode}`,
      tests: [
        {
          name: "The derivative with respect to w matches the numerical one",
          code: "const h = 0.00001; const g = neuronGradients(1.5, 1, 0.4, -0.2); const numeric = (loss(1.5, 1, 0.4 + h, -0.2) - loss(1.5, 1, 0.4 - h, -0.2)) / (2 * h); expect(g.dw).toBeCloseTo(numeric, 6);",
        },
        {
          name: "The derivative with respect to b matches the numerical one",
          code: "const h = 0.00001; const g = neuronGradients(-2, 0, 0.7, 0.3); const numeric = (loss(-2, 0, 0.7, 0.3 + h) - loss(-2, 0, 0.7, 0.3 - h)) / (2 * h); expect(g.db).toBeCloseTo(numeric, 6);",
        },
        {
          name: "If the answer is exact, there are no corrections",
          code: "const w = 30; const g = neuronGradients(1, 1, w, 0); expect(Math.abs(g.dw)).toBeLessThan(1e-9); expect(Math.abs(g.db)).toBeLessThan(1e-9);",
        },
      ],
    },
    {
      id: "ai-backpropagation-3",
      type: "code",
      language: "javascript",
      title: "Training a neuron",
      prompt: `Put the training together. The functions \`sigmoid\` and \`neuronGradients\` are already written. Finish
\`trainNeuron(data, epochs, learningRate)\`: \`data\` is a list of \`{ x, y }\`. Start from \`w = 0\`, \`b = 0\`. At every epoch:
work out the gradients for every example, **average** them over all the examples and move \`w\` and \`b\`
against the gradient. Return \`{ w, b }\`.`,
      hints: [
        "At an epoch start the sums `sumW = 0`, `sumB = 0`; for every example add `dw` and `db` to them.",
        "The average is the sum divided by `data.length`; then `w -= learningRate * averageW`.",
      ],
      starter: `${neuronCode}
${gradientsCode}
function trainNeuron(data, epochs, learningRate) {
  // Return { w, b }
}
`,
      solution: `${neuronCode}
${gradientsCode}
function trainNeuron(data, epochs, learningRate) {
  let w = 0;
  let b = 0;

  for (let epoch = 0; epoch < epochs; epoch++) {
    let sumW = 0;
    let sumB = 0;
    for (const { x, y } of data) {
      const { dw, db } = neuronGradients(x, y, w, b);
      sumW += dw;
      sumB += db;
    }
    w -= (learningRate * sumW) / data.length;
    b -= (learningRate * sumB) / data.length;
  }

  return { w, b };
}
`,
      tests: [
        {
          name: "The neuron learns to separate small numbers from large ones",
          code: "const data = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 1 }, { x: 3, y: 1 }]; const { w, b } = trainNeuron(data, 5000, 2); for (const { x, y } of data) { expect(sigmoid(w * x + b) > 0.5).toBe(y === 1); }",
        },
        {
          name: "After training the error is smaller than before it",
          code: "const data = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 1 }, { x: 3, y: 1 }]; const total = (w, b) => data.reduce((sum, p) => sum + loss(p.x, p.y, w, b), 0); const { w, b } = trainNeuron(data, 2000, 1); expect(total(w, b)).toBeLessThan(total(0, 0) / 2);",
        },
        {
          name: "With no epochs the parameters are zero",
          code: "expect(trainNeuron([{ x: 1, y: 1 }], 0, 1)).toEqual({ w: 0, b: 0 });",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What problem does backpropagation solve?",
      options: [
        "It finds how every weight in the network affects the final error, so that we know how to change it",
        "It speeds up the loading of data",
        "It removes the layers that are not needed",
        "It picks the size of the network",
      ],
      correct: 0,
      explanation:
        "A network has millions of weights. Backpropagation works out the gradient of the error for each of them efficiently, in one pass backwards.",
    },
    {
      prompt: "What mathematical idea does backpropagation use?",
      options: [
        "The chain rule: the derivative of a composite function",
        "Pythagoras' theorem",
        "Sorting",
        "Prime numbers",
      ],
      correct: 0,
      explanation:
        "A network is a chain of nested functions. To find out how an inner weight affects the result, the derivatives of the links of the chain are multiplied.",
    },
    {
      prompt: "In which direction does backpropagation go?",
      options: [
        "From the output of the network to its input",
        "From the input of the network to its output",
        "From the middle to the edges",
        "At random",
      ],
      correct: 0,
      explanation:
        "First the error at the output is worked out, and then it is “passed back”: every layer finds its share of the blame and passes the rest to the one before it.",
    },
    {
      prompt: "What is a numerical estimate of the gradient (a check “by feel”) for?",
      options: [
        "To check the formula of the derivative: the estimate should almost match the computed value",
        "To make training thousands of times faster",
        "To replace training",
        "It is there only for beauty",
      ],
      correct: 0,
      explanation:
        "Mistakes in the formulas of derivatives are a common trouble. Comparing with a numerical estimate is a reliable way to notice them (it is called gradient checking).",
    },
    {
      prompt: "Why does training use a gradient averaged over all the examples or over a batch?",
      options: [
        "So that the correction reflects the whole picture and not one random example",
        "To increase the number of parameters",
        "So as not to use a learning rate",
        "Mathematics forbids it",
      ],
      correct: 0,
      explanation:
        "One example may be an outlier and lead the parameters the wrong way. The average over many examples gives a more reliable direction.",
    },
  ],
};
