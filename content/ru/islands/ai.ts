import type { Island } from "@/content/island-schema";

export const aiIsland: Island = {
  track: "ai",
  name: "Остров ИИ",
  boss: {
    name: "Баг Переобучения",
    phases: [
      {
        kind: "debug",
        id: "island-ai-boss-1",
        title: "Слишком хорошая оценка",
        prompt:
          "Модель получила 100% точности, но на новых данных ошибается. Найдите строку с ошибкой и выберите исправление.",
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
          "Проверять модель на тех же данных, на которых она училась, — всё равно что дать ученику экзамен с ответами. Честную оценку даёт только тестовая выборка.",
      },
      {
        kind: "order",
        id: "island-ai-boss-2",
        title: "Цикл обучения",
        prompt: "Соберите цикл обучения: угадать, посчитать ошибку, поправить модель.",
        lines: [
          "for (let epoch = 0; epoch < 10; epoch++) {",
          "  const guess = model.predict(x);",
          "  const loss = lossOf(guess, y);",
          "  model.update(loss);",
          "}",
        ],
        explanation:
          "Каждая эпоха — один круг: модель делает предсказание, функция потерь говорит, насколько оно далеко от ответа, и модель поправляет веса.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "scheme",
        id: "island-ai-1-1",
        title: "Как учится модель",
        prompt: "Расставьте шаги машинного обучения по порядку.",
        slots: [
          { label: "Шаг 1", part: "Собрать данные" },
          { label: "Шаг 2", part: "Обучить модель" },
          { label: "Шаг 3", part: "Проверить на новых данных" },
          { label: "Шаг 4", part: "Делать предсказания" },
        ],
        extras: ["Исправить ответы вручную"],
        explanation:
          "Без данных учиться не на чем, без проверки нельзя доверять модели. Только проверенную модель пускают делать предсказания.",
      },
      {
        kind: "order",
        id: "island-ai-1-2",
        title: "Градиентный спуск",
        prompt: "Соберите код, который сто раз делает маленький шаг против градиента.",
        lines: [
          "let weight = 0;",
          "for (let step = 0; step < 100; step++) {",
          "  weight -= 0.1 * gradient(weight);",
          "}",
          "console.log(weight);",
        ],
        explanation:
          "Вес объявляют до цикла, в цикле его сдвигают против градиента, а печатают уже после цикла, когда спуск закончен.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-ai-2-1",
        title: "Точность модели",
        prompt:
          "Модель верно ответила на 45 примеров из 50, а код печатает не 0.9. Найдите ошибку и выберите исправление.",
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
          "Точность — доля верных ответов: верные делят на все. 45 / 50 = 0.9, то есть 90%.",
      },
      {
        kind: "scheme",
        id: "island-ai-2-2",
        title: "Путь через нейрон",
        prompt: "Расставьте по порядку, что нейрон делает со входными числами.",
        slots: [
          { label: "Шаг 1", part: "Получить входы" },
          { label: "Шаг 2", part: "Умножить на веса" },
          { label: "Шаг 3", part: "Сложить и добавить смещение" },
          { label: "Шаг 4", part: "Применить функцию активации" },
        ],
        extras: ["Отсортировать входы"],
        explanation:
          "Нейрон взвешивает каждый вход, складывает результаты со смещением и пропускает сумму через функцию активации. Порядок входов он не меняет.",
      },
    ],
    [
      {
        kind: "order",
        id: "island-ai-3-1",
        title: "Нейрон в коде",
        prompt: "Соберите функцию нейрона с активацией ReLU.",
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
          "Сумма начинается со смещения, цикл добавляет каждый вход, умноженный на свой вес, а ReLU в конце заменяет отрицательную сумму нулём.",
      },
    ],
  ],
};
