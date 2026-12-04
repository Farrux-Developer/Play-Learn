import type { Lesson } from "@/content/schema";

const helpers = `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

// Один слой: для каждого нейрона — взвешенная сумма, смещение и активация.
function layerForward(weights, biases, inputs, activation) {
  return weights.map((row, i) => activation(dot(row, inputs) + biases[i]));
}
`;

export const layersForward: Lesson = {
  id: "ai-layers-forward",
  slug: "layers-forward",
  title: "Слои и прямой проход",
  summary: "Как нейроны объединяются в слои и как данные проходят через всю сеть.",
  minutes: 50,
  tasks: [
    {
      id: "ai-layers-forward-1",
      type: "code",
      language: "javascript",
      title: "Скалярное произведение и матрица на вектор",
      prompt: `Слой нейронов считают матричными операциями. Напишите две функции:
- \`dot(a, b)\` — скалярное произведение: сумма \`a[i] · b[i]\`;
- \`matVec(matrix, vector)\` — умножение матрицы (массива строк) на вектор: для каждой строки матрицы — её скалярное произведение с вектором. Результат — массив.`,
      hints: [
        "В `dot` пройдите циклом по индексам и накапливайте сумму произведений.",
        "`matVec` — это `matrix.map((row) => dot(row, vector))`.",
      ],
      starter:
        "function dot(a, b) {\n  // Ваш код\n}\n\nfunction matVec(matrix, vector) {\n  // Ваш код\n}\n",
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
        { name: "Скалярное произведение", code: "expect(dot([1, 2, 3], [4, 5, 6])).toBe(32);" },
        {
          name: "Матрица 2×3 на вектор из трёх чисел",
          code: "expect(matVec([[1, 0, 2], [0, 1, 1]], [3, 4, 5])).toEqual([13, 9]);",
        },
        {
          name: "Единичная матрица ничего не меняет",
          code: "expect(matVec([[1, 0], [0, 1]], [7, -2])).toEqual([7, -2]);",
        },
      ],
    },
    {
      id: "ai-layers-forward-2",
      type: "code",
      language: "javascript",
      title: "Один слой нейронов",
      prompt: `Слой — это несколько нейронов, получающих одни и те же входы. У каждого нейрона своя строка весов
и своё смещение. Функция \`dot\` уже есть. Напишите \`layerForward(weights, biases, inputs, activation)\`:
для каждого нейрона вычислите \`activation(dot(строка весов, inputs) + смещение)\` и верните массив выходов слоя.`,
      hints: [
        "Строки весов и смещения идут парами: `weights[i]` и `biases[i]`.",
        "Удобно использовать `weights.map((row, i) => …)`.",
      ],
      starter: `function dot(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * b[i];
  }
  return sum;
}

function layerForward(weights, biases, inputs, activation) {
  // Верните массив выходов нейронов слоя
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
          name: "Два нейрона, активации нет",
          code: "expect(layerForward([[1, 2], [3, -1]], [0.5, 0], [2, 1], (x) => x)).toEqual([4.5, 5]);",
        },
        {
          name: "ReLU обнуляет отрицательный нейрон",
          code: "expect(layerForward([[1, 1], [-1, -1]], [0, 0], [2, 3], (x) => Math.max(0, x))).toEqual([5, 0]);",
        },
        {
          name: "Количество выходов равно количеству нейронов",
          code: "expect(layerForward([[1], [2], [3]], [0, 0, 0], [1], (x) => x)).toHaveLength(3);",
        },
      ],
    },
    {
      id: "ai-layers-forward-3",
      type: "code",
      language: "javascript",
      title: "Прямой проход всей сети",
      prompt: `Сеть — это список слоёв. Каждый слой — объект \`{ weights, biases, activation }\`. Функции \`dot\` и
\`layerForward\` уже написаны. Допишите:
- \`forward(layers, inputs)\` — пропустите \`inputs\` через все слои по очереди: выход одного слоя становится входом следующего.
Верните выход последнего слоя;
- \`countParameters(layers)\` — сколько всего чисел (весов и смещений) нужно подобрать при обучении сети.`,
      hints: [
        "В `forward` заведите `let values = inputs;` и в цикле замените его выходом слоя.",
        "Весов в слое — это суммарное число элементов во всех его строках, смещений — длина `biases`.",
      ],
      starter: `${helpers}
function forward(layers, inputs) {
  // Верните выход последнего слоя
}

function countParameters(layers) {
  // Верните общее количество весов и смещений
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
          name: "Сеть 2 → 2 → 1 считает ответ",
          code: "const network = [{ weights: [[1, 1], [1, -1]], biases: [0, 0], activation: (x) => Math.max(0, x) }, { weights: [[1, 1]], biases: [-1], activation: (x) => x }]; expect(forward(network, [2, 1])).toEqual([3]);",
        },
        {
          name: "Пропускает вход через три слоя",
          code: "const double = { weights: [[2]], biases: [0], activation: (x) => x }; expect(forward([double, double, double], [1.5])).toEqual([12]);",
        },
        {
          name: "Без слоёв выход равен входу",
          code: "expect(forward([], [4, 5])).toEqual([4, 5]);",
        },
        {
          name: "Считает параметры: 3 входа → 4 нейрона → 2 нейрона",
          code: "const row = (n) => Array.from({ length: n }, () => 0); const network = [{ weights: [row(3), row(3), row(3), row(3)], biases: row(4) }, { weights: [row(4), row(4)], biases: row(2) }]; expect(countParameters(network)).toBe(3 * 4 + 4 + 4 * 2 + 2);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что такое слой нейронной сети?",
      options: [
        "Набор нейронов, получающих одни и те же входы, у каждого — свои веса",
        "Один нейрон с очень большими весами",
        "Название функции активации",
        "Страница, на которой нарисована сеть",
      ],
      correct: 0,
      explanation:
        "Слой вычисляет много «взглядов» на одни и те же данные: каждый нейрон отвечает на свой вопрос.",
    },
    {
      prompt: "Что делает прямой проход (forward pass)?",
      options: [
        "Обучает сеть",
        "Пропускает входные данные через все слои и получает предсказание",
        "Удаляет ненужные нейроны",
        "Подбирает скорость обучения",
      ],
      correct: 1,
      explanation:
        "Это просто вычисление ответа: слой за слоем, от входа к выходу. Параметры при этом не меняются.",
    },
    {
      prompt: "Слой из 4 нейронов получает 3 входа. Сколько у него весов и смещений вместе?",
      options: ["7", "12", "16", "4"],
      correct: 2,
      explanation:
        "У каждого из 4 нейронов по 3 веса (12) и по одному смещению (4): всего 16 параметров.",
    },
    {
      prompt: "Как называются слои между входом и выходом?",
      options: ["Скрытые", "Невидимые", "Служебные", "Лишние"],
      correct: 0,
      explanation:
        "Входной слой — это сами данные, выходной — ответ сети, а всё, что посередине, называют скрытыми слоями. Чем их больше, тем «глубже» сеть.",
    },
    {
      prompt: "Что можно сказать о размерности: слой с матрицей весов 5×3 принимает…",
      options: [
        "5 входов и выдаёт 3 выхода",
        "3 входа и выдаёт 5 выходов",
        "Любое количество входов и выдаёт 15 выходов",
        "Только 15 входов",
      ],
      correct: 1,
      explanation:
        "Строк в матрице столько, сколько нейронов (выходов), а столбцов — сколько входов. Следите за совпадением размеров соседних слоёв.",
    },
  ],
};
