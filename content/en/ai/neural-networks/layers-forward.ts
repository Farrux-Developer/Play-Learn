import type { Lesson } from "@/content/schema";

const helpers = `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

// One layer: for every neuron, a weighted sum, a bias and an activation.
function layerForward(weights, biases, inputs, activation) {
  return weights.map((row, i) => activation(dot(row, inputs) + biases[i]));
}
`;

export const layersForward: Lesson = {
  id: "ai-layers-forward",
  slug: "layers-forward",
  title: "Layers and the forward pass",
  summary: "How neurons are joined into layers and how data goes through the whole network.",
  minutes: 50,
  tasks: [
    {
      id: "ai-layers-forward-1",
      type: "code",
      language: "javascript",
      title: "The dot product, and a matrix times a vector",
      prompt: `A layer of neurons is computed with matrix operations. Write two functions:
- \`dot(a, b)\`, the dot product: the sum of \`a[i] · b[i]\`;
- \`matVec(matrix, vector)\`, a matrix (an array of rows) multiplied by a vector: for every row of the matrix, its dot product with the vector. The result is an array.`,
      hints: [
        "In `dot`, go through the indexes with a loop and add up the products.",
        "`matVec` is `matrix.map((row) => dot(row, vector))`.",
      ],
      starter:
        "function dot(a, b) {\n  // Your code\n}\n\nfunction matVec(matrix, vector) {\n  // Your code\n}\n",
      solution: `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function matVec(matrix, vector) {
  return matrix.map((row) => dot(row, vector));
}
`,
      tests: [
        { name: "The dot product", code: "expect(dot([1, 2, 3], [4, 5, 6])).toBe(32);" },
        {
          name: "A 2×3 matrix times a vector of three numbers",
          code: "expect(matVec([[1, 0, 2], [0, 1, 1]], [3, 4, 5])).toEqual([13, 9]);",
        },
        {
          name: "The identity matrix changes nothing",
          code: "expect(matVec([[1, 0], [0, 1]], [7, -2])).toEqual([7, -2]);",
        },
      ],
    },
    {
      id: "ai-layers-forward-2",
      type: "code",
      language: "javascript",
      title: "One layer of neurons",
      prompt: `A layer is several neurons that receive the same inputs. Every neuron has its own row of weights
and its own bias. The function \`dot\` is already there. Write \`layerForward(weights, biases, inputs, activation)\`:
for every neuron work out \`activation(dot(row of weights, inputs) + bias)\` and return the array of the layer's outputs.`,
      hints: [
        "The rows of weights and the biases go in pairs: `weights[i]` and `biases[i]`.",
        "`weights.map((row, i) => …)` is handy here.",
      ],
      starter: `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function layerForward(weights, biases, inputs, activation) {
  // Return the array of outputs of the layer's neurons
}
`,
      solution: `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function layerForward(weights, biases, inputs, activation) {
  return weights.map((row, i) => activation(dot(row, inputs) + biases[i]));
}
`,
      tests: [
        {
          name: "Two neurons, no activation",
          code: "expect(layerForward([[1, 2], [3, -1]], [0.5, 0], [2, 1], (x) => x)).toEqual([4.5, 5]);",
        },
        {
          name: "ReLU turns a negative neuron into zero",
          code: "expect(layerForward([[1, 1], [-1, -1]], [0, 0], [2, 3], (x) => Math.max(0, x))).toEqual([5, 0]);",
        },
        {
          name: "There are as many outputs as neurons",
          code: "expect(layerForward([[1], [2], [3]], [0, 0, 0], [1], (x) => x)).toHaveLength(3);",
        },
      ],
    },
    {
      id: "ai-layers-forward-3",
      type: "code",
      language: "javascript",
      title: "The forward pass of a whole network",
      prompt: `A network is a list of layers. Every layer is an object \`{ weights, biases, activation }\`. The functions \`dot\` and
\`layerForward\` are already written. Finish:
- \`forward(layers, inputs)\`: pass \`inputs\` through all the layers in turn, so that the output of one layer becomes the input of the next.
Return the output of the last layer;
- \`countParameters(layers)\`: how many numbers in all (weights and biases) have to be found when the network is trained.`,
      hints: [
        "In `forward`, start with `let values = inputs;` and replace it in a loop with the output of the layer.",
        "The weights of a layer are all the elements in all of its rows, and its biases are the length of `biases`.",
      ],
      starter: `${helpers}
function forward(layers, inputs) {
  // Return the output of the last layer
}

function countParameters(layers) {
  // Return the total number of weights and biases
}
`,
      solution: `${helpers}
function forward(layers, inputs) {
  let values = inputs;
  for (const layer of layers) {
    values = layerForward(layer.weights, layer.biases, values, layer.activation);
  }

  return values;
}

function countParameters(layers) {
  let total = 0;
  for (const layer of layers) {
    for (const row of layer.weights) total += row.length;
    total += layer.biases.length;
  }

  return total;
}
`,
      tests: [
        {
          name: "A 2 → 2 → 1 network works out the answer",
          code: "const network = [{ weights: [[1, 1], [1, -1]], biases: [0, 0], activation: (x) => Math.max(0, x) }, { weights: [[1, 1]], biases: [-1], activation: (x) => x }]; expect(forward(network, [2, 1])).toEqual([3]);",
        },
        {
          name: "It passes the input through three layers",
          code: "const double = { weights: [[2]], biases: [0], activation: (x) => x }; expect(forward([double, double, double], [1.5])).toEqual([12]);",
        },
        {
          name: "With no layers the output is the input",
          code: "expect(forward([], [4, 5])).toEqual([4, 5]);",
        },
        {
          name: "It counts the parameters: 3 inputs → 4 neurons → 2 neurons",
          code: "const row = (n) => Array.from({ length: n }, () => 0); const network = [{ weights: [row(3), row(3), row(3), row(3)], biases: row(4) }, { weights: [row(4), row(4)], biases: row(2) }]; expect(countParameters(network)).toBe(3 * 4 + 4 + 4 * 2 + 2);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is a layer of a neural network?",
      options: [
        "A set of neurons that receive the same inputs, each with its own weights",
        "One neuron with very large weights",
        "The name of an activation function",
        "The page on which the network is drawn",
      ],
      correct: 0,
      explanation:
        "A layer takes many “views” of the same data: every neuron answers a question of its own.",
    },
    {
      prompt: "What does the forward pass do?",
      options: [
        "It trains the network",
        "It passes the input data through all the layers and gets a prediction",
        "It removes the neurons that are not needed",
        "It picks the learning rate",
      ],
      correct: 1,
      explanation:
        "It is simply working out the answer: layer after layer, from the input to the output. The parameters do not change in the process.",
    },
    {
      prompt:
        "A layer of 4 neurons receives 3 inputs. How many weights and biases does it have together?",
      options: ["7", "12", "16", "4"],
      correct: 2,
      explanation:
        "Each of the 4 neurons has 3 weights (12) and one bias (4): 16 parameters in all.",
    },
    {
      prompt: "What are the layers between the input and the output called?",
      options: ["Hidden", "Invisible", "Auxiliary", "Spare"],
      correct: 0,
      explanation:
        "The input layer is the data itself, the output layer is the network's answer, and everything in between is called hidden layers. The more of them, the “deeper” the network.",
    },
    {
      prompt: "What can be said about the sizes: a layer with a 5×3 matrix of weights takes…",
      options: [
        "5 inputs and gives 3 outputs",
        "3 inputs and gives 5 outputs",
        "Any number of inputs and gives 15 outputs",
        "Only 15 inputs",
      ],
      correct: 1,
      explanation:
        "The matrix has as many rows as there are neurons (outputs), and as many columns as there are inputs. Watch that the sizes of neighbouring layers match.",
    },
  ],
};
