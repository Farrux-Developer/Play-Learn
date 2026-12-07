import type { Island } from "@/content/island-schema";

export const aiIsland: Island = {
  track: "ai",
  name: "AI Island",
  boss: {
    name: "Overfitting Bug",
    phases: [
      {
        kind: "debug",
        id: "island-ai-boss-1",
        title: "A score too good",
        prompt:
          "The model scored 100% but fails on new data. Find the line with the mistake and choose its fix.",
        code: [
          "const data = loadData();",
          "const [train, test] = split(data, 0.8);",
          "const model = fit(train);",
          "const score = evaluate(model, train);",
        ],
        bug: 3,
        fixes: [
          "const score = evaluate(model, test);",
          "const score = evaluate(train, model);",
          "const score = fit(test);",
        ],
        fix: 0,
        explanation:
          "Checking a model on the data it learned from is like giving a student an exam with the answers. Only the test set gives an honest score.",
      },
      {
        kind: "order",
        id: "island-ai-boss-2",
        title: "The training loop",
        prompt: "Build the training loop: guess, measure the error, correct the model.",
        lines: [
          "for (let epoch = 0; epoch < 10; epoch++) {",
          "  const guess = model.predict(x);",
          "  const loss = lossOf(guess, y);",
          "  model.update(loss);",
          "}",
        ],
        explanation:
          "Each epoch is one round: the model makes a prediction, the loss function says how far it is from the answer, and the model corrects its weights.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "scheme",
        id: "island-ai-1-1",
        title: "How a model learns",
        prompt: "Put the steps of machine learning in order.",
        slots: [
          { label: "Step 1", part: "Collect data" },
          { label: "Step 2", part: "Train the model" },
          { label: "Step 3", part: "Check it on new data" },
          { label: "Step 4", part: "Make predictions" },
        ],
        extras: ["Fix the answers by hand"],
        explanation:
          "Without data there is nothing to learn from, and without a check the model cannot be trusted. Only a checked model is let loose to make predictions.",
      },
      {
        kind: "order",
        id: "island-ai-1-2",
        title: "Gradient descent",
        prompt: "Build the code that takes a hundred small steps against the gradient.",
        lines: [
          "let weight = 0;",
          "for (let step = 0; step < 100; step++) {",
          "  weight -= 0.1 * gradient(weight);",
          "}",
          "console.log(weight);",
        ],
        explanation:
          "The weight is declared before the loop, moved against the gradient inside it, and printed after the loop, once the descent is over.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-ai-2-1",
        title: "The model's accuracy",
        prompt:
          "The model got 45 of 50 examples right, yet the code does not print 0.9. Find the mistake and choose its fix.",
        code: [
          "const right = 45;",
          "const total = 50;",
          "const accuracy = total / right;",
          "console.log(accuracy);",
        ],
        bug: 2,
        fixes: [
          "const accuracy = right / total;",
          "const accuracy = right - total;",
          "const accuracy = right * total;",
        ],
        fix: 0,
        explanation:
          "Accuracy is the share of right answers: the right ones divided by all. 45 / 50 = 0.9, which is 90%.",
      },
      {
        kind: "scheme",
        id: "island-ai-2-2",
        title: "The way through a neuron",
        prompt: "Put in order what a neuron does with its input numbers.",
        slots: [
          { label: "Step 1", part: "Take the inputs" },
          { label: "Step 2", part: "Multiply by the weights" },
          { label: "Step 3", part: "Add up and add the bias" },
          { label: "Step 4", part: "Apply the activation function" },
        ],
        extras: ["Sort the inputs"],
        explanation:
          "A neuron weighs each input, adds the results to the bias and passes the sum through the activation function. It never reorders its inputs.",
      },
    ],
    [
      {
        kind: "order",
        id: "island-ai-3-1",
        title: "A neuron in code",
        prompt: "Build the function of a neuron with the ReLU activation.",
        lines: [
          "function neuron(inputs, weights, bias) {",
          "  let sum = bias;",
          "  for (let i = 0; i < inputs.length; i++) {",
          "    sum += inputs[i] * weights[i];",
          "  }",
          "  return Math.max(0, sum);",
          "}",
        ],
        explanation:
          "The sum starts at the bias, the loop adds each input times its weight, and ReLU at the end turns a negative sum into zero.",
      },
    ],
  ],
};
