import type { Lesson } from "@/content/schema";

export const classificationMetrics: Lesson = {
  id: "ai-classification-metrics",
  slug: "classification-metrics",
  title: "Классификация и метрики",
  summary:
    "Как алгоритм ближайших соседей выбирает категорию и как честно оценить качество ответов.",
  minutes: 50,
  tasks: [
    {
      id: "ai-classification-metrics-1",
      type: "code",
      language: "javascript",
      title: "Расстояние между объектами",
      prompt: `Объекты описываются списками признаков, например \`[рост, вес]\`. «Похожесть» — это малое
расстояние. Напишите \`distance(a, b)\`: евклидово расстояние между двумя списками одинаковой длины —
корень из суммы квадратов разностей соответствующих чисел.`,
      hints: [
        "Для двух признаков это теорема Пифагора: `Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)`.",
        "Для любой длины пройдите по индексам циклом и накапливайте сумму квадратов.",
      ],
      starter: "function distance(a, b) {\n  // Ваш код\n}\n",
      solution: `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }

  return Math.sqrt(sum);
}
`,
      tests: [
        { name: "Египетский треугольник 3-4-5", code: "expect(distance([0, 0], [3, 4])).toBe(5);" },
        {
          name: "Расстояние до самого себя — 0",
          code: "expect(distance([2, 7, 1], [2, 7, 1])).toBe(0);",
        },
        { name: "Три признака", code: "expect(distance([1, 2, 2], [0, 0, 0])).toBe(3);" },
        {
          name: "Расстояние не зависит от порядка",
          code: "expect(distance([5, 1], [2, 5])).toBe(distance([2, 5], [5, 1]));",
        },
      ],
    },
    {
      id: "ai-classification-metrics-2",
      type: "code",
      language: "javascript",
      title: "Алгоритм ближайших соседей",
      prompt: `Алгоритм k ближайших соседей (k-NN) определяет категорию нового объекта так: найти \`k\` самых близких
обучающих объектов и выбрать категорию, которая среди них встречается чаще всего. Функция \`distance\` уже есть.
Напишите \`knnPredict(points, labels, query, k)\`: \`points\` — список объектов, \`labels\` — их категории (в том же порядке),
\`query\` — новый объект. Верните выигравшую категорию. (В тестах ничьих нет.)`,
      hints: [
        "Для каждой точки сохраните пару «расстояние до запроса и метка», отсортируйте по расстоянию и возьмите первые `k`.",
        "Голоса считают в объекте-словаре: `votes[label] = (votes[label] ?? 0) + 1`.",
        "Победитель — метка с наибольшим количеством голосов.",
      ],
      starter: `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(sum);
}

function knnPredict(points, labels, query, k) {
  // Верните категорию, которая чаще встречается среди k ближайших соседей
}
`,
      solution: `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(sum);
}

function knnPredict(points, labels, query, k) {
  const neighbours = points
    .map((point, index) => ({ label: labels[index], dist: distance(point, query) }))
    .sort((first, second) => first.dist - second.dist)
    .slice(0, k);

  const votes = {};
  for (const { label } of neighbours) {
    votes[label] = (votes[label] ?? 0) + 1;
  }

  let best = neighbours[0].label;
  for (const label of Object.keys(votes)) {
    if (votes[label] > votes[best]) best = label;
  }
  return best;
}
`,
      tests: [
        {
          name: "Точка рядом с группой «a»",
          code: 'const points = [[1, 1], [1, 2], [2, 1], [8, 8], [9, 8], [8, 9]]; const labels = ["a", "a", "a", "b", "b", "b"]; expect(knnPredict(points, labels, [2, 2], 3)).toBe("a");',
        },
        {
          name: "Точка рядом с группой «b»",
          code: 'const points = [[1, 1], [1, 2], [2, 1], [8, 8], [9, 8], [8, 9]]; const labels = ["a", "a", "a", "b", "b", "b"]; expect(knnPredict(points, labels, [8, 7], 3)).toBe("b");',
        },
        {
          name: "Побеждает большинство из ближайших, а не самый близкий",
          code: 'const points = [[0, 0], [3, 0], [3, 1], [30, 30]]; const labels = ["x", "y", "y", "x"]; expect(knnPredict(points, labels, [1, 0], 1)).toBe("x"); expect(knnPredict(points, labels, [1, 0], 3)).toBe("y");',
        },
      ],
    },
    {
      id: "ai-classification-metrics-3",
      type: "code",
      language: "javascript",
      title: "Точность, полнота и аккуратность",
      prompt: `Оцените работу классификатора спама. Дано два списка булевых значений одинаковой длины:
\`actual\` (на самом деле спам?) и \`predicted\` (модель сказала «спам»?). Напишите \`metrics(actual, predicted)\`,
которая возвращает объект:
- \`accuracy\` — доля верных ответов (аккуратность);
- \`precision\` — доля настоящего спама среди того, что модель назвала спамом (точность);
- \`recall\` — доля найденного спама среди всего настоящего (полнота).

Если делить не на что (модель ни разу не сказала «спам» или спама нет), возвращайте 0 вместо \`NaN\`.`,
      hints: [
        "Посчитайте четыре числа: TP (спам и назван спамом), FP (не спам, но назван спамом), FN (спам, но пропущен), TN (не спам и не назван).",
        "`accuracy = (TP + TN) / всего`, `precision = TP / (TP + FP)`, `recall = TP / (TP + FN)`.",
      ],
      starter:
        "function metrics(actual, predicted) {\n  // Верните { accuracy, precision, recall }\n}\n",
      solution: `function metrics(actual, predicted) {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  for (let i = 0; i < actual.length; i++) {
    if (actual[i] && predicted[i]) tp++;
    else if (!actual[i] && predicted[i]) fp++;
    else if (actual[i] && !predicted[i]) fn++;
    else tn++;
  }

  return {
    accuracy: (tp + tn) / actual.length,
    precision: tp + fp === 0 ? 0 : tp / (tp + fp),
    recall: tp + fn === 0 ? 0 : tp / (tp + fn),
  };
}
`,
      tests: [
        {
          name: "Смешанный случай: два верных попадания, один промах, одна ложная тревога",
          code: "const result = metrics([true, true, true, false, false], [true, true, false, true, false]); expect(result.accuracy).toBeCloseTo(0.6, 5); expect(result.precision).toBeCloseTo(2 / 3, 5); expect(result.recall).toBeCloseTo(2 / 3, 5);",
        },
        {
          name: "Идеальный классификатор",
          code: "expect(metrics([true, false, true], [true, false, true])).toEqual({ accuracy: 1, precision: 1, recall: 1 });",
        },
        {
          name: "Модель всегда отвечает «не спам»: аккуратность высока, а полнота нулевая",
          code: "const actual = [true, false, false, false, false, false, false, false, false, false]; const result = metrics(actual, actual.map(() => false)); expect(result.accuracy).toBe(0.9); expect(result.recall).toBe(0); expect(result.precision).toBe(0);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Как алгоритм k ближайших соседей определяет категорию нового объекта?",
      options: [
        "Выбирает категорию, которая чаще встречается среди k самых похожих обучающих объектов",
        "Подбирает прямую через все точки",
        "Выбирает случайную категорию",
        "Берёт самую редкую категорию",
      ],
      correct: 0,
      explanation:
        "«Скажи мне, кто твои соседи, и я скажу, кто ты». Обучения как такового нет: алгоритм просто хранит примеры.",
    },
    {
      prompt: "Почему перед k-NN признаки нужно приводить к одному масштабу?",
      options: [
        "Чтобы признак с большими числами не доминировал в расстоянии",
        "Чтобы данные занимали меньше места",
        "Чтобы все категории стали одинаковыми",
        "Это нужно только для регрессии",
      ],
      correct: 0,
      explanation:
        "Если рост измерять в сантиметрах, а вес в тоннах, расстояние почти целиком определит рост. Нормализация уравнивает вклад признаков.",
    },
    {
      prompt:
        "Классификатор спама правильно называет 990 из 1000 писем, потому что просто всегда отвечает «не спам», а спама в данных 1%. Что это значит?",
      options: [
        "Модель отличная: 99% точности",
        "Аккуратность обманчива: полнота нулевая, ни одно спам-письмо не найдено",
        "Модель переобучилась",
        "Данные нужно удалить",
      ],
      correct: 1,
      explanation:
        "При несбалансированных классах доля верных ответов почти ничего не говорит. Нужно смотреть на точность и полноту по редкому классу.",
    },
    {
      prompt: "Что измеряет полнота (recall)?",
      options: [
        "Какую долю настоящих положительных случаев модель нашла",
        "Какую долю из названных моделью положительных случаев составляют настоящие",
        "Сколько всего ответов было верными",
        "Как быстро работает модель",
      ],
      correct: 0,
      explanation:
        "Полнота отвечает на вопрос «сколько настоящего спама мы поймали?». Важна, когда пропуск обходится дорого, например при поиске болезни.",
    },
    {
      prompt: "Когда особенно важна высокая точность (precision)?",
      options: [
        "Когда ложная тревога обходится дорого: например, настоящее письмо удалится как спам",
        "Когда данных мало",
        "Когда нужно ускорить обучение",
        "Никогда: достаточно аккуратности",
      ],
      correct: 0,
      explanation:
        "Высокая точность означает, что названное «спамом» почти всегда и есть спам. Между точностью и полнотой обычно приходится искать компромисс.",
    },
  ],
};
