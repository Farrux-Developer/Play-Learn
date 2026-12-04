import type { Lesson } from "@/content/schema";

const neuronCode = `function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

// Ошибка нейрона с одним входом: (ответ − нужный ответ)².
function loss(x, y, w, b) {
  return (sigmoid(w * x + b) - y) ** 2;
}
`;

const gradientsCode = `// Как ошибка зависит от w и b (цепное правило).
function neuronGradients(x, y, w, b) {
  const out = sigmoid(w * x + b);
  const common = 2 * (out - y) * out * (1 - out);

  return { dw: common * x, db: common };
}
`;

export const backpropagation: Lesson = {
  id: "ai-backpropagation",
  slug: "backpropagation",
  title: "Обратное распространение ошибки",
  summary: "Как сеть узнаёт, какие именно веса виноваты в ошибке, и как их исправить.",
  minutes: 55,
  tasks: [
    {
      id: "ai-backpropagation-1",
      type: "code",
      language: "javascript",
      title: "Производная на ощупь",
      prompt: `Если формулу производной вывести трудно, её можно **оценить**: чуть сдвинуть \`x\` вперёд и назад и посмотреть,
как изменился результат. Напишите \`numericalGradient(f, x, h = 0.00001)\`: она возвращает
\`(f(x + h) − f(x − h)) / (2 · h)\`.`,
      hints: [
        "`f` — это функция: вызывайте её как `f(x + h)`.",
        "Значение по умолчанию для `h` пишут в скобках: `function numericalGradient(f, x, h = 0.00001)`.",
      ],
      starter: "function numericalGradient(f, x, h = 0.00001) {\n  // Ваш код\n}\n",
      solution: `function numericalGradient(f, x, h = 0.00001) {
  return (f(x + h) - f(x - h)) / (2 * h);
}
`,
      tests: [
        {
          name: "Производная x² в точке 3 равна 6",
          code: "expect(numericalGradient((x) => x * x, 3)).toBeCloseTo(6, 4);",
        },
        {
          name: "Производная синуса в нуле равна 1",
          code: "expect(numericalGradient(Math.sin, 0)).toBeCloseTo(1, 4);",
        },
        {
          name: "У постоянной функции производная нулевая",
          code: "expect(numericalGradient(() => 5, 10)).toBeCloseTo(0, 6);",
        },
      ],
    },
    {
      id: "ai-backpropagation-2",
      type: "code",
      language: "javascript",
      title: "Кто виноват в ошибке",
      prompt: `Один нейрон: \`out = sigmoid(w · x + b)\`, ошибка \`(out − y)²\`. По цепному правилу производные ошибки:
- \`dw = 2 · (out − y) · out · (1 − out) · x\`;
- \`db = 2 · (out − y) · out · (1 − out)\`.

Напишите \`neuronGradients(x, y, w, b)\`, которая возвращает \`{ dw, db }\`. Функции \`sigmoid\` и \`loss\` уже есть: тесты
сравнят ваш ответ с численной оценкой.`,
      hints: [
        "Сначала найдите `out = sigmoid(w * x + b)`.",
        "Общий множитель `2 * (out - y) * out * (1 - out)` встречается в обеих формулах: посчитайте его один раз.",
      ],
      starter: `${neuronCode}
function neuronGradients(x, y, w, b) {
  // Верните { dw, db }
}
`,
      solution: `${neuronCode}
${gradientsCode}`,
      tests: [
        {
          name: "Производная по w совпадает с численной",
          code: "const h = 0.00001; const g = neuronGradients(1.5, 1, 0.4, -0.2); const numeric = (loss(1.5, 1, 0.4 + h, -0.2) - loss(1.5, 1, 0.4 - h, -0.2)) / (2 * h); expect(g.dw).toBeCloseTo(numeric, 6);",
        },
        {
          name: "Производная по b совпадает с численной",
          code: "const h = 0.00001; const g = neuronGradients(-2, 0, 0.7, 0.3); const numeric = (loss(-2, 0, 0.7, 0.3 + h) - loss(-2, 0, 0.7, 0.3 - h)) / (2 * h); expect(g.db).toBeCloseTo(numeric, 6);",
        },
        {
          name: "Если ответ точен, поправок нет",
          code: "const w = 30; const g = neuronGradients(1, 1, w, 0); expect(Math.abs(g.dw)).toBeLessThan(1e-9); expect(Math.abs(g.db)).toBeLessThan(1e-9);",
        },
      ],
    },
    {
      id: "ai-backpropagation-3",
      type: "code",
      language: "javascript",
      title: "Обучение нейрона",
      prompt: `Соберите обучение. Функции \`sigmoid\` и \`neuronGradients\` уже написаны. Допишите
\`trainNeuron(data, epochs, learningRate)\`: \`data\` — список \`{ x, y }\`. Начните с \`w = 0\`, \`b = 0\`. На каждой эпохе:
вычислите градиенты для каждого примера, **усредните** их по всем примерам и сдвиньте \`w\` и \`b\`
против градиента. Верните \`{ w, b }\`.`,
      hints: [
        "На эпохе заведите суммы `sumW = 0`, `sumB = 0`; для каждого примера добавляйте `dw` и `db`.",
        "Среднее — сумма, делённая на `data.length`; затем `w -= learningRate * averageW`.",
      ],
      starter: `${neuronCode}
${gradientsCode}
function trainNeuron(data, epochs, learningRate) {
  // Верните { w, b }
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
          name: "Нейрон учится отделять малые числа от больших",
          code: "const data = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 1 }, { x: 3, y: 1 }]; const { w, b } = trainNeuron(data, 5000, 2); for (const { x, y } of data) { expect(sigmoid(w * x + b) > 0.5).toBe(y === 1); }",
        },
        {
          name: "После обучения ошибка меньше, чем до него",
          code: "const data = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 2, y: 1 }, { x: 3, y: 1 }]; const total = (w, b) => data.reduce((sum, p) => sum + loss(p.x, p.y, w, b), 0); const { w, b } = trainNeuron(data, 2000, 1); expect(total(w, b)).toBeLessThan(total(0, 0) / 2);",
        },
        {
          name: "Без эпох параметры нулевые",
          code: "expect(trainNeuron([{ x: 1, y: 1 }], 0, 1)).toEqual({ w: 0, b: 0 });",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Какую проблему решает обратное распространение ошибки?",
      options: [
        "Находит, как каждый вес в сети влияет на итоговую ошибку, чтобы знать, как его менять",
        "Ускоряет загрузку данных",
        "Удаляет ненужные слои",
        "Выбирает размер сети",
      ],
      correct: 0,
      explanation:
        "В сети миллионы весов. Обратное распространение эффективно вычисляет градиент ошибки по каждому из них одним проходом назад.",
    },
    {
      prompt: "Какую математическую идею использует обратное распространение?",
      options: [
        "Цепное правило: производная сложной функции",
        "Теорему Пифагора",
        "Сортировку",
        "Простые числа",
      ],
      correct: 0,
      explanation:
        "Сеть — цепочка вложенных функций. Чтобы узнать, как влияет внутренний вес на итог, перемножают производные звеньев цепочки.",
    },
    {
      prompt: "В каком направлении идёт обратное распространение ошибки?",
      options: [
        "От выхода сети к входу",
        "От входа сети к выходу",
        "От середины к краям",
        "Случайно",
      ],
      correct: 0,
      explanation:
        "Сначала считается ошибка на выходе, затем она «передаётся назад»: каждый слой выясняет свою долю вины и передаёт остаток предыдущему.",
    },
    {
      prompt: "Для чего нужна численная оценка градиента (проверка «на ощупь»)?",
      options: [
        "Чтобы проверить формулу производной: оценка должна почти совпасть с вычисленной",
        "Чтобы ускорить обучение в тысячи раз",
        "Чтобы заменить обучение",
        "Она нужна только для красоты",
      ],
      correct: 0,
      explanation:
        "Ошибки в формулах производных — частая беда. Сравнение с численной оценкой — надёжный способ их заметить (его называют gradient checking).",
    },
    {
      prompt: "Почему в обучении используют усреднённый градиент по всем примерам или по пакету?",
      options: [
        "Чтобы поправка отражала общую картину, а не один случайный пример",
        "Чтобы увеличить количество параметров",
        "Чтобы не использовать скорость обучения",
        "Это запрещено математикой",
      ],
      correct: 0,
      explanation:
        "Один пример может быть выбросом и увести параметры не туда. Среднее по многим примерам даёт более надёжное направление.",
    },
  ],
};
