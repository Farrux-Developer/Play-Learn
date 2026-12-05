import type { Lesson } from "@/content/schema";

const fire = `// Нейрон выдаёт 1, если взвешенная сумма не меньше нуля, иначе 0.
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
  title: "Нейрон и перцептрон",
  summary: "Как устроен искусственный нейрон и как он учится различать два класса.",
  minutes: 45,
  tasks: [
    {
      id: "ai-perceptron-1",
      type: "code",
      language: "javascript",
      title: "Взвешенная сумма",
      prompt: `Искусственный нейрон умножает каждый вход на свой вес, складывает результаты и добавляет смещение.
Напишите \`neuron(inputs, weights, bias)\`: она возвращает сумму \`inputs[i] · weights[i]\` по всем \`i\` плюс \`bias\`.`,
      hints: [
        "Начните с `let sum = bias;`, а затем в цикле прибавляйте `inputs[i] * weights[i]`.",
        "Количество входов и весов всегда одинаковое.",
      ],
      starter: "function neuron(inputs, weights, bias) {\n  // Ваш код\n}\n",
      solution: `function neuron(inputs, weights, bias) {
  let sum = bias;
  for (let i = 0; i < inputs.length; i++) {
    sum += inputs[i] * weights[i];
  }

  return sum;
}
`,
      tests: [
        { name: "Два входа", code: "expect(neuron([1, 2], [3, 4], 5)).toBe(16);" },
        {
          name: "Отрицательные веса тормозят сигнал",
          code: "expect(neuron([2, 3], [1, -1], 0)).toBe(-1);",
        },
        { name: "Без входов остаётся только смещение", code: "expect(neuron([], [], 7)).toBe(7);" },
      ],
    },
    {
      id: "ai-perceptron-2",
      type: "code",
      language: "javascript",
      title: "Логические вентили вручную",
      prompt: `Нейрон из кода ниже выдаёт 1, когда взвешенная сумма не меньше нуля. Подберите числа, чтобы он вёл себя как
логические элементы:
- \`andWeights\` и \`andBias\` — «И»: ответ 1 только если оба входа равны 1;
- \`orWeights\` и \`orBias\` — «ИЛИ»: ответ 1, если хотя бы один вход равен 1.

Подсказка: вход 1 «включает» вес, а смещение задаёт порог.`,
      hints: [
        "Для «И» сумма двух единиц должна пройти порог, а одной единицы — нет. Попробуйте веса `[1, 1]` и смещение около −1.5.",
        "Для «ИЛИ» порог ниже: хватит одной единицы. Веса те же, а смещение около −0.5.",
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
          name: "Нейрон работает как «И»",
          code: "for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { expect(fire([a, b], andWeights, andBias), `И(${a}, ${b})`).toBe(a && b ? 1 : 0); }",
        },
        {
          name: "Нейрон работает как «ИЛИ»",
          code: "for (const [a, b] of [[0, 0], [0, 1], [1, 0], [1, 1]]) { expect(fire([a, b], orWeights, orBias), `ИЛИ(${a}, ${b})`).toBe(a || b ? 1 : 0); }",
        },
      ],
    },
    {
      id: "ai-perceptron-3",
      type: "code",
      language: "javascript",
      title: "Перцептрон учится сам",
      prompt: `Подбирать веса вручную можно только для игрушек. Реальный перцептрон делает это сам по правилу:
для каждого примера вычислить ответ \`fire\`, найти ошибку \`error = target − ответ\` и сдвинуть параметры:
- \`weights[i] += learningRate · error · inputs[i]\`;
- \`bias += learningRate · error\`.

Напишите \`trainPerceptron(samples, epochs, learningRate)\`. Начинайте с нулевых весов и нулевого смещения.
Пример — объект \`{ inputs: [0, 1], target: 0 }\`. Верните \`{ weights, bias }\`.`,
      hints: [
        "Создайте `const weights = samples[0].inputs.map(() => 0);` и `let bias = 0;`.",
        "Три вложенных цикла: по эпохам, по примерам, по входам (для обновления весов).",
        "Если ответ верный, `error` равна нулю, и параметры не меняются сами собой.",
      ],
      starter: `${fire}
function trainPerceptron(samples, epochs, learningRate) {
  // Верните { weights, bias }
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
          name: "Перцептрон выучил «И»",
          code: "const samples = [{ inputs: [0, 0], target: 0 }, { inputs: [0, 1], target: 0 }, { inputs: [1, 0], target: 0 }, { inputs: [1, 1], target: 1 }]; const { weights, bias } = trainPerceptron(samples, 20, 0.1); for (const { inputs, target } of samples) { expect(fire(inputs, weights, bias)).toBe(target); }",
        },
        {
          name: "Перцептрон выучил «ИЛИ»",
          code: "const samples = [{ inputs: [0, 0], target: 0 }, { inputs: [0, 1], target: 1 }, { inputs: [1, 0], target: 1 }, { inputs: [1, 1], target: 1 }]; const { weights, bias } = trainPerceptron(samples, 20, 0.1); for (const { inputs, target } of samples) { expect(fire(inputs, weights, bias)).toBe(target); }",
        },
        {
          name: "Исключающее «ИЛИ» одному нейрону не по силам",
          code: "const samples = [{ inputs: [0, 0], target: 0 }, { inputs: [0, 1], target: 1 }, { inputs: [1, 0], target: 1 }, { inputs: [1, 1], target: 0 }]; const { weights, bias } = trainPerceptron(samples, 200, 0.1); const wrong = samples.filter(({ inputs, target }) => fire(inputs, weights, bias) !== target).length; expect(wrong).toBeGreaterThan(0);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что делает искусственный нейрон со своими входами?",
      options: [
        "Умножает каждый вход на вес, складывает, добавляет смещение и пропускает через функцию",
        "Выбирает самый большой вход",
        "Сортирует входы",
        "Запоминает их навсегда",
      ],
      correct: 0,
      explanation:
        "Так выглядит вся работа нейрона: взвешенная сумма плюс смещение, а затем функция активации решает, какой сигнал отправить дальше.",
    },
    {
      prompt: "Что означает большой положительный вес у входа?",
      options: [
        "Этот вход сильно усиливает сигнал нейрона",
        "Этот вход игнорируется",
        "Этот вход подавляет сигнал",
        "Это ошибка в данных",
      ],
      correct: 0,
      explanation:
        "Вес — это «важность» входа. Положительный вес усиливает, отрицательный подавляет, а вес около нуля делает вход незначимым.",
    },
    {
      prompt: "Зачем нейрону нужно смещение (bias)?",
      options: [
        "Оно сдвигает порог срабатывания, не зависящий от входов",
        "Оно увеличивает количество входов",
        "Оно ускоряет вычисления",
        "Оно удаляет лишние веса",
      ],
      correct: 0,
      explanation:
        "Без смещения нейрон не смог бы сработать при всех нулевых входах или менять порог. Именно оно в примере «И» и «ИЛИ» отвечает за «высоту барьера».",
    },
    {
      prompt: "Что происходит с весами, если перцептрон ответил верно?",
      options: [
        "Они остаются прежними: ошибка равна нулю",
        "Они обнуляются",
        "Они удваиваются",
        "Они выбираются случайно",
      ],
      correct: 0,
      explanation:
        "В правиле `вес += скорость · ошибка · вход` ошибка равна 0, значит, добавка нулевая. Обучение происходит только на ошибках.",
    },
    {
      prompt: "Почему один перцептрон не может решить задачу XOR (1 только когда входы различны)?",
      options: [
        "Один нейрон разделяет классы прямой линией, а XOR прямой разделить нельзя",
        "У перцептрона слишком мало памяти",
        "XOR слишком сложно считать",
        "Перцептрон не умеет работать с нулями",
      ],
      correct: 0,
      explanation:
        "Нейрон проводит прямую границу. Точки XOR расположены «крест-накрест», и никакая прямая не отделит единицы от нулей. Для этого нужен слой нейронов, о чём мы поговорим дальше.",
    },
  ],
};
