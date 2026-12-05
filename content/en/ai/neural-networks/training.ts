import type { Lesson } from "@/content/schema";

export const training: Lesson = {
  id: "ai-training",
  slug: "training",
  title: "Training a network: loss, overfitting, regularisation",
  summary:
    "How to watch training, keep the network from learning the data by heart, and stop in time.",
  minutes: 50,
  tasks: [
    {
      id: "ai-training-1",
      type: "code",
      language: "javascript",
      title: "Cross-entropy",
      prompt: `For classification the error is more often counted not as the MSE but as the **cross-entropy**: the smaller the probability
the network gave to the right class, the larger the penalty. The formula is \`−ln(p)\`, where \`p\` is the probability of the right class.

Write \`crossEntropy(probs, targetIndex)\`: \`probs\` are the probabilities of the classes, and \`targetIndex\` is the number of the right class.
So as not to get infinity for a zero probability, take no less than \`1e-12\`.`,
      hints: [
        "The natural logarithm is `Math.log`.",
        "Limit the probability from below: `Math.max(probs[targetIndex], 1e-12)`.",
      ],
      starter: "function crossEntropy(probs, targetIndex) {\n  // Your code\n}\n",
      solution: `function crossEntropy(probs, targetIndex) {
  const p = Math.max(probs[targetIndex], 1e-12);

  return -Math.log(p);
}
`,
      tests: [
        {
          name: "An unsure network: a probability of 0.5 gives ln 2",
          code: "expect(crossEntropy([0.5, 0.5], 0)).toBeCloseTo(0.6931, 3);",
        },
        {
          name: "A network that is sure and right is hardly penalised",
          code: "expect(crossEntropy([0.99, 0.01], 0)).toBeCloseTo(0.01005, 4);",
        },
        {
          name: "A network that is sure and wrong is penalised heavily",
          code: "expect(crossEntropy([0.01, 0.99], 0)).toBeGreaterThan(4);",
        },
        {
          name: "A zero probability does not give infinity",
          code: "expect(Number.isFinite(crossEntropy([0, 1], 0))).toBe(true);",
        },
      ],
    },
    {
      id: "ai-training-2",
      type: "code",
      language: "javascript",
      title: "Batches of examples",
      prompt: `Data is given to a network in **batches**, not one example at a time. Write \`toBatches(items, size)\`: it splits an array
into parts of \`size\` elements, keeping the order. The last batch may be shorter.`,
      hints: [
        "Go along the array in steps of `size`: `for (let i = 0; i < items.length; i += size)`.",
        "Every batch is `items.slice(i, i + size)`.",
      ],
      starter: "function toBatches(items, size) {\n  // Return an array of batches\n}\n",
      solution: `function toBatches(items, size) {
  const batches = [];
  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size));
  }

  return batches;
}
`,
      tests: [
        {
          name: "It divides evenly",
          code: "expect(toBatches([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]]);",
        },
        {
          name: "The last batch is shorter",
          code: "expect(toBatches([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);",
        },
        {
          name: "A batch larger than the array gives one batch",
          code: "expect(toBatches([1, 2], 10)).toEqual([[1, 2]]);",
        },
        { name: "An empty array gives no batches", code: "expect(toBatches([], 3)).toEqual([]);" },
      ],
    },
    {
      id: "ai-training-3",
      type: "code",
      language: "javascript",
      title: "Early stopping",
      prompt: `While the error on the validation data is falling, training does good. When it stops getting better,
the network starts learning the training examples by heart. The rule of **early stopping**: if the error has not got better for \`patience\`
epochs in a row, stop training.

Write \`earlyStopping(valLosses, patience)\`. \`valLosses\` is the validation error after every epoch (numbered from zero).
Go through the epochs: if the error is **strictly less** than the best one so far, remember its epoch as the best and set the waiting counter to zero;
otherwise increase the counter. As soon as the counter reaches \`patience\`, stop. Return \`{ bestEpoch, stopEpoch }\`.
If the stop never came, \`stopEpoch\` is the number of the last epoch.`,
      hints: [
        "Start with `let best = Infinity`, `let bestEpoch = 0`, `let waited = 0`.",
        "On stopping, do `return { bestEpoch, stopEpoch: epoch };` at once.",
        "If the loop ended without a stop, return `stopEpoch: valLosses.length - 1`.",
      ],
      starter:
        "function earlyStopping(valLosses, patience) {\n  // Return { bestEpoch, stopEpoch }\n}\n",
      solution: `function earlyStopping(valLosses, patience) {
  let best = Infinity;
  let bestEpoch = 0;
  let waited = 0;

  for (let epoch = 0; epoch < valLosses.length; epoch++) {
    if (valLosses[epoch] < best) {
      best = valLosses[epoch];
      bestEpoch = epoch;
      waited = 0;
    } else {
      waited += 1;
      if (waited >= patience) return { bestEpoch, stopEpoch: epoch };
    }
  }

  return { bestEpoch, stopEpoch: valLosses.length - 1 };
}
`,
      tests: [
        {
          name: "The error stopped falling at epoch 2",
          code: "expect(earlyStopping([1.0, 0.8, 0.7, 0.72, 0.75, 0.74, 0.6], 3)).toEqual({ bestEpoch: 2, stopEpoch: 5 });",
        },
        {
          name: "The error falls all the time: there is no need to stop",
          code: "expect(earlyStopping([1, 0.9, 0.8, 0.7], 2)).toEqual({ bestEpoch: 3, stopEpoch: 3 });",
        },
        {
          name: "A patience of 1: a stop at the first worsening",
          code: "expect(earlyStopping([0.5, 0.4, 0.45, 0.3], 1)).toEqual({ bestEpoch: 1, stopEpoch: 2 });",
        },
        {
          name: "The same error does not count as an improvement",
          code: "expect(earlyStopping([0.5, 0.5, 0.5], 2)).toEqual({ bestEpoch: 0, stopEpoch: 2 });",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is overfitting?",
      options: [
        "The network works very well on the training data but badly on new data, because it has learnt the examples by heart",
        "The network trains for too long and gets tired",
        "The network was trained on too small a sample and can do nothing at all",
        "The network was given too many layers and does not start",
      ],
      correct: 0,
      explanation:
        "It is a pupil who has crammed the exam papers: top marks on familiar questions, and a failure on new ones. The sign of overfitting: the error on the training data falls, and the validation error grows.",
    },
    {
      prompt: "How can overfitting be noticed by watching the graphs of the error?",
      options: [
        "The error on the training data goes on falling, and the error on the validation data starts to grow",
        "Both errors grow alike",
        "The error on the training data grows",
        "The graphs coincide exactly",
      ],
      correct: 0,
      explanation:
        "The graphs parting is the main signal: the network gets better at the familiar and worse at the unfamiliar.",
    },
    {
      prompt: "What helps to fight overfitting?",
      options: [
        "More data, regularisation (a penalty for large weights), dropout, early stopping",
        "Raising the learning rate to the maximum",
        "Showing the network only the same examples",
        "Taking the validation data away",
      ],
      correct: 0,
      explanation:
        "All these techniques keep the network from cramming: more varied examples, penalties for complexity, “switching off” random neurons (dropout) and stopping in time.",
    },
    {
      prompt: "What does underfitting mean?",
      options: [
        "The model is too simple or has trained too little, and works badly even on the training data",
        "The model works very well on everything",
        "The model has learnt the data by heart",
        "The model works only on the validation data",
      ],
      correct: 0,
      explanation:
        "It is the opposite problem: the error is large both in training and in validation. A more flexible model or longer training helps.",
    },
    {
      prompt: "Why is the data split into three parts: training, validation and test?",
      options: [
        "The training part is for finding the weights, the validation part for choosing the settings and for early stopping, and the test part for the final fair assessment",
        "To get three times as much data",
        "To train three networks at once",
        "It is needed only to make the report look good",
      ],
      correct: 0,
      explanation:
        "If the network is tuned on the test data, that data stops being “unknown”. So the validation data is used for the settings, and the test data is saved for the final check.",
    },
  ],
};
