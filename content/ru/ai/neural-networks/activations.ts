import type { Lesson } from "@/content/schema";

export const activations: Lesson = {
  id: "ai-activations",
  slug: "activations",
  title: "Функции активации",
  summary: "Зачем нейрону «изгиб» и как сумма превращается в сигнал или в вероятности.",
  minutes: 45,
  tasks: [
    {
      id: "ai-activations-1",
      type: "code",
      language: "javascript",
      title: "Сигмоида и ReLU",
      prompt: `Напишите две самые известные функции активации:
- \`sigmoid(x)\` = 1 / (1 + e^(−x)): плавно переводит любое число в промежуток от 0 до 1 (экспонента — \`Math.exp\`);
- \`relu(x)\`: для отрицательных чисел возвращает 0, для остальных — само число.`,
      hints: [
        "`Math.exp(-x)` — это e в степени −x.",
        "`relu` можно записать как `Math.max(0, x)`.",
      ],
      starter: "function sigmoid(x) {\n  // Ваш код\n}\n\nfunction relu(x) {\n  // Ваш код\n}\n",
      solution: `function sigmoid(x) {
  return 1 / (1 + Math.exp(-x));
}

function relu(x) {
  return Math.max(0, x);
}
`,
      tests: [
        { name: "Сигмоида в нуле равна 0.5", code: "expect(sigmoid(0)).toBe(0.5);" },
        {
          name: "Большое число даёт почти 1, очень отрицательное — почти 0",
          code: "expect(sigmoid(10)).toBeCloseTo(1, 3); expect(sigmoid(-10)).toBeCloseTo(0, 3);",
        },
        {
          name: "Сигмоида симметрична",
          code: "expect(sigmoid(2) + sigmoid(-2)).toBeCloseTo(1, 10);",
        },
        {
          name: "ReLU обнуляет отрицательные",
          code: "expect(relu(-3)).toBe(0); expect(relu(0)).toBe(0);",
        },
        { name: "ReLU пропускает положительные", code: "expect(relu(4.5)).toBe(4.5);" },
      ],
    },
    {
      id: "ai-activations-2",
      type: "code",
      language: "javascript",
      title: "Softmax: очки в вероятности",
      prompt: `Когда сеть выбирает один из нескольких классов, она выдаёт для каждого «очки». Функция softmax превращает их в
вероятности: положительные числа, сумма которых равна 1. Формула для каждого очка: \`e^очко / сумма всех e^очко\`.

Напишите \`softmax(scores)\`. Чтобы не получить огромные числа, сначала вычтите из каждого очка наибольшее (результат от
этого не меняется, а переполнения нет).`,
      hints: [
        "Найдите `const max = Math.max(...scores);` и посчитайте `Math.exp(score - max)` для каждого очка.",
        "Сумму этих значений используйте как знаменатель.",
      ],
      starter: "function softmax(scores) {\n  // Верните массив вероятностей\n}\n",
      solution: `function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);

  return exps.map((value) => value / total);
}
`,
      tests: [
        {
          name: "Одинаковые очки — одинаковые вероятности",
          code: "expect(softmax([1, 1])).toEqual([0.5, 0.5]);",
        },
        {
          name: "Чем больше очко, тем больше вероятность",
          code: "const [a, b, c] = softmax([2, 1, 0.1]); expect(a).toBeCloseTo(0.659, 3); expect(b).toBeCloseTo(0.2424, 3); expect(c).toBeCloseTo(0.0986, 3);",
        },
        {
          name: "Сумма вероятностей равна 1",
          code: "expect(softmax([3, -1, 0.5, 8]).reduce((sum, p) => sum + p, 0)).toBeCloseTo(1, 10);",
        },
        {
          name: "Огромные очки не ломают расчёт",
          code: "const [a, b] = softmax([1000, 1000]); expect(a).toBeCloseTo(0.5, 10); expect(b).toBeCloseTo(0.5, 10);",
        },
      ],
    },
    {
      id: "ai-activations-3",
      type: "code",
      language: "javascript",
      title: "Какой ответ выбрала сеть",
      prompt: `Функция \`softmax\` уже написана. Напишите \`predictLabel(scores, labels)\`: она переводит очки в вероятности, находит
позицию наибольшей и возвращает объект \`{ label, confidence }\`, где \`label\` — название класса с этой позиции из
\`labels\`, а \`confidence\` — его вероятность.`,
      hints: [
        "Позицию максимума найдите циклом: запомните индекс самой большой вероятности.",
        "Название — `labels[index]`, вероятность — `probabilities[index]`.",
      ],
      starter: `function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

function predictLabel(scores, labels) {
  // Верните { label, confidence }
}
`,
      solution: `function softmax(scores) {
  const max = Math.max(...scores);
  const exps = scores.map((score) => Math.exp(score - max));
  const total = exps.reduce((sum, value) => sum + value, 0);
  return exps.map((value) => value / total);
}

function predictLabel(scores, labels) {
  const probabilities = softmax(scores);
  let best = 0;
  for (let i = 1; i < probabilities.length; i++) {
    if (probabilities[i] > probabilities[best]) best = i;
  }

  return { label: labels[best], confidence: probabilities[best] };
}
`,
      tests: [
        {
          name: "Выбирает класс с наибольшими очками",
          code: 'const result = predictLabel([1, 3, 2], ["кошка", "собака", "птица"]); expect(result.label).toBe("собака"); expect(result.confidence).toBeCloseTo(0.6652, 3);',
        },
        {
          name: "Первый класс тоже может победить",
          code: 'expect(predictLabel([5, 0, 0], ["a", "b", "c"]).label).toBe("a");',
        },
        {
          name: "При равных очках уверенность делится поровну",
          code: 'const result = predictLabel([2, 2, 2, 2], ["a", "b", "c", "d"]); expect(result.confidence).toBeCloseTo(0.25, 10);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt:
        "Зачем нужна функция активации, если можно просто передавать взвешенную сумму дальше?",
      options: [
        "Без неё сколько бы слоёв ни было, вся сеть оставалась бы одной линейной формулой",
        "Чтобы нейрон выдавал целые числа",
        "Чтобы нейросеть работала быстрее",
        "Чтобы данные занимали меньше места",
      ],
      correct: 0,
      explanation:
        "Сумма линейных функций — снова линейная функция. Только нелинейная активация позволяет слоям «изгибать» границы и выучивать сложные закономерности.",
    },
    {
      prompt: "В какой диапазон сигмоида переводит любое число?",
      options: ["От −1 до 1", "От 0 до 1", "От 0 до бесконечности", "От −∞ до +∞"],
      correct: 1,
      explanation:
        "Результат сигмоиды всегда между 0 и 1, поэтому его удобно считать вероятностью или «степенью включённости» нейрона.",
    },
    {
      prompt: "Что делает ReLU с числом −7?",
      options: ["Возвращает −7", "Возвращает 7", "Возвращает 0", "Возвращает −1"],
      correct: 2,
      explanation:
        "ReLU (*rectified linear unit*) обнуляет отрицательные значения и пропускает положительные без изменений. Она проста и хорошо работает в глубоких сетях.",
    },
    {
      prompt: "Для чего чаще всего применяют softmax в последнем слое классификатора?",
      options: [
        "Чтобы превратить очки классов в вероятности, сумма которых равна 1",
        "Чтобы удалить плохие классы",
        "Чтобы увеличить скорость обучения",
        "Чтобы нормализовать признаки",
      ],
      correct: 0,
      explanation:
        "Softmax делает выход похожим на распределение вероятностей: «кошка 70%, собака 25%, птица 5%».",
    },
    {
      prompt:
        "Что произойдёт при softmax([1000, 1000]), если считать формулу в лоб без вычитания максимума?",
      options: [
        "Получится [0.5, 0.5]",
        "Получится NaN, потому что e¹⁰⁰⁰ слишком велико для компьютера",
        "Получится [1, 1]",
        "Получится [0, 0]",
      ],
      correct: 1,
      explanation:
        "e в степени 1000 превращается в бесконечность, а бесконечность на бесконечность даёт NaN. Вычитание наибольшего очка не меняет результат, но делает числа безопасными.",
    },
  ],
};
