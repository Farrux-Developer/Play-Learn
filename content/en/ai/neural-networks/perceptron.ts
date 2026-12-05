import type { Lesson } from "@/content/schema";

const fire = `// The neuron gives 1 if the weighted sum is not less than zero, and 0 otherwise.
function fire(inputs, weights, bias) {
  let sum = bias;
  for (let i = 0; i < inputs.length; i++) {
    sum += inputs[i] * weights[i];
  }

  return sum >= 0 ? 1 : 0;
}
`;

export const perceptron: Lesson = {
  id: "ai-perceptron",
  slug: "perceptron",
  title: "The neuron and the perceptron",
  summary: "How an artificial neuron is built and how it learns to tell two classes apart.",
  minutes: 45,
  tasks: [
    {
      id: "ai-perceptron-1",
      type: "code",
      language: "javascript",
      title: "The weighted sum",
      prompt: `An artificial neuron multiplies every input by its own weight, adds the results up and adds the bias.
Write \`neuron(inputs, weights, bias)\`: it returns the sum of \`inputs[i] · weights[i]\` over every \`i\`, plus \`bias\`.`,
      hints: [
        "Start with `let sum = bias;`, and then add `inputs[i] * weights[i]` in a loop.",
        "There are always as many weights as inputs.",
      ],
      starter: "function neuron(inputs, weights, bias) {\n  // Your code\n}\n",
      solution: `function neuron(inputs, weights, bias) {
  let sum = bias;
  for (let i = 0; i < inputs.length; i++) {
    sum += inputs[i] * weights[i];
  }

  return sum;
}
`,
      tests: [
        { name: "Two inputs", code: "expect(neuron([1, 2], [3, 4], 5)).toBe(16);" },
        {
          name: "Negative weights hold the signal back",
          code: "expect(neuron([2, 3], [1, -1], 0)).toBe(-1);",
        },
        {
          name: "With no inputs only the bias is left",
          code: "expect(neuron([], [], 7)).toBe(7);",
        },
      ],
    },
    {
      id: "ai-perceptron-2",
      type: "code",
      language: "javascript",
      title: "Logic gates by hand",
      prompt: `The neuron in the code below gives 1 when the weighted sum is not less than zero. Pick the numbers so that it behaves like
logic gates:
- \`andWeights\` and \`andBias\` for “AND”: the answer is 1 only if both inputs are 1;
- \`orWeights\` and \`orBias\` for “OR”: the answer is 1 if at least one input is 1.

A hint: an input of 1 “switches on” its weight, and the bias sets the threshold.`,
      hints: [
        "For “AND” the sum of two ones has to pass the threshold, and one of them alone must not. Try the weights `[1, 1]` and a bias of about −1.5.",
        "For “OR” the threshold is lower: a single one is enough. The weights are the same, and the bias is about −0.5.",
      ],
      starter: `${fire}
const andWeights = [0, 0];
const andBias = 0;

const orWeights = [0, 0];
const orBias = 0;
`,
      solution: `${fire}
const andWeights = [1, 1];
const andBias = -1.5;

const orWeights = [1, 1];
const orBias = -0.5;
`,
      tests: [
        {
          name: "The neuron works as “AND”",
          code: "for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { expect(fire([a, b], andWeights, andBias), `AND(${a}, ${b})`).toBe(a && b ? 1 : 0); }",
        },
        {
          name: "The neuron works as “OR”",
          code: "for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { expect(fire([a, b], orWeights, orBias), `OR(${a}, ${b})`).toBe(a || b ? 1 : 0); }",
        },
      ],
    },
    {
      id: "ai-perceptron-3",
      type: "code",
      language: "javascript",
      title: "The perceptron learns by itself",
      prompt: `Weights can be picked by hand only for toys. A real perceptron does it by itself, by a rule:
for every example work out the answer of \`fire\`, find the error \`error = target − answer\` and move the parameters:
- \`weights[i] += learningRate · error · inputs[i]\`;
- \`bias += learningRate · error\`.

Write \`trainPerceptron(samples, epochs, learningRate)\`. Start from zero weights and a zero bias.
An example is an object like \`{ inputs: [0, 1], target: 0 }\`. Return \`{ weights, bias }\`.`,
      hints: [
        "Create `const weights = samples[0].inputs.map(() => 0);` and `let bias = 0;`.",
        "Three nested loops: over the epochs, over the examples, over the inputs (to update the weights).",
        "If the answer is right, `error` is zero, and the parameters stay as they are without any extra code.",
      ],
      starter: `${fire}
function trainPerceptron(samples, epochs, learningRate) {
  // Return { weights, bias }
}
`,
      solution: `${fire}
function trainPerceptron(samples, epochs, learningRate) {
  const weights = samples[0].inputs.map(() => 0);
  let bias = 0;

  for (let epoch = 0; epoch < epochs; epoch++) {
    for (const { inputs, target } of samples) {
      const error = target - fire(inputs, weights, bias);
      for (let i = 0; i < weights.length; i++) {
        weights[i] += learningRate * error * inputs[i];
      }
      bias += learningRate * error;
    }
  }

  return { weights, bias };
}
`,
      tests: [
        {
          name: "The perceptron has learnt “AND”",
          code: "const samples = [{ inputs: [0, 0], target: 0 }, { inputs: [0, 1], target: 0 }, { inputs: [1, 0], target: 0 }, { inputs: [1, 1], target: 1 }]; const { weights, bias } = trainPerceptron(samples, 20, 0.1); for (const { inputs, target } of samples) { expect(fire(inputs, weights, bias)).toBe(target); }",
        },
        {
          name: "The perceptron has learnt “OR”",
          code: "const samples = [{ inputs: [0, 0], target: 0 }, { inputs: [0, 1], target: 1 }, { inputs: [1, 0], target: 1 }, { inputs: [1, 1], target: 1 }]; const { weights, bias } = trainPerceptron(samples, 20, 0.1); for (const { inputs, target } of samples) { expect(fire(inputs, weights, bias)).toBe(target); }",
        },
        {
          name: "Exclusive “OR” is beyond a single neuron",
          code: "const samples = [{ inputs: [0, 0], target: 0 }, { inputs: [0, 1], target: 1 }, { inputs: [1, 0], target: 1 }, { inputs: [1, 1], target: 0 }]; const { weights, bias } = trainPerceptron(samples, 200, 0.1); const wrong = samples.filter(({ inputs, target }) => fire(inputs, weights, bias) !== target).length; expect(wrong).toBeGreaterThan(0);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What does an artificial neuron do with its inputs?",
      options: [
        "It multiplies every input by a weight, adds them up, adds the bias and passes the result through a function",
        "It picks the largest input",
        "It sorts the inputs",
        "It remembers them for ever",
      ],
      correct: 0,
      explanation:
        "That is all the work of a neuron: a weighted sum plus the bias, and then the activation function decides what signal to send on.",
    },
    {
      prompt: "What does a large positive weight on an input mean?",
      options: [
        "This input strengthens the neuron's signal a great deal",
        "This input is ignored",
        "This input suppresses the signal",
        "It is a mistake in the data",
      ],
      correct: 0,
      explanation:
        "A weight is the “importance” of an input. A positive weight strengthens, a negative one suppresses, and a weight near zero makes the input count for little.",
    },
    {
      prompt: "Why does a neuron need a bias?",
      options: [
        "It moves the threshold at which the neuron fires, whatever the inputs are",
        "It increases the number of inputs",
        "It speeds the calculation up",
        "It removes the weights that are not needed",
      ],
      correct: 0,
      explanation:
        "Without a bias a neuron could not fire when every input is zero, or change its threshold. In the “AND” and “OR” example it is the bias that sets the “height of the barrier”.",
    },
    {
      prompt: "What happens to the weights if the perceptron answered correctly?",
      options: [
        "They stay as they were: the error is zero",
        "They are set to zero",
        "They are doubled",
        "They are picked at random",
      ],
      correct: 0,
      explanation:
        "In the rule `weight += rate · error · input` the error is 0, so nothing is added. Learning happens only on mistakes.",
    },
    {
      prompt:
        "Why can a single perceptron not solve the XOR task (1 only when the inputs are different)?",
      options: [
        "One neuron separates the classes with a straight line, and XOR cannot be separated by a straight line",
        "A perceptron has too little memory",
        "XOR is too hard to compute",
        "A perceptron cannot work with zeros",
      ],
      correct: 0,
      explanation:
        "A neuron draws a straight border. The points of XOR lie “crosswise”, and no straight line will separate the ones from the zeros. That takes a layer of neurons, which we will come to next.",
    },
  ],
};
