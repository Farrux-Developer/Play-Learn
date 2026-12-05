import type { Lesson } from "@/content/schema";

const distanceCode = `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }

  return Math.sqrt(sum);
}
`;

const nearestCode = `function nearestCentroid(point, centroids) {
  let best = 0;
  for (let i = 1; i < centroids.length; i++) {
    if (distance(point, centroids[i]) < distance(point, centroids[best])) best = i;
  }

  return best;
}
`;

const moveCode = `function moveCentroids(points, assignments, centroids) {
  return centroids.map((old, index) => {
    const members = points.filter((_, i) => assignments[i] === index);
    if (members.length === 0) return old;

    return old.map((_, dimension) =>
      members.reduce((sum, point) => sum + point[dimension], 0) / members.length,
    );
  });
}
`;

export const clustering: Lesson = {
  id: "ai-clustering",
  slug: "clustering",
  title: "Проект: кластеризация",
  summary: "Как найти группы похожих объектов, когда никто не подсказывает правильных ответов.",
  minutes: 55,
  tasks: [
    {
      id: "ai-clustering-1",
      type: "code",
      language: "javascript",
      title: "К какому центру ближе",
      prompt: `Кластеры описываются своими «центрами» (центроидами) — точками. Функция \`distance(a, b)\` уже написана.
Напишите \`nearestCentroid(point, centroids)\`: она возвращает **номер** (индекс) центра из списка \`centroids\`, ближайшего
к точке \`point\`. При равенстве расстояний — центр с меньшим номером.`,
      hints: [
        "Запоминайте индекс лучшего центра: `let best = 0;` и сравнивайте расстояния в цикле.",
      ],
      starter: `${distanceCode}
function nearestCentroid(point, centroids) {
  // Верните индекс ближайшего центра
}
`,
      solution: `${distanceCode}
${nearestCode}`,
      tests: [
        {
          name: "Точка рядом со вторым центром",
          code: "expect(nearestCentroid([9, 9], [[0, 0], [10, 10]])).toBe(1);",
        },
        {
          name: "Точка рядом с первым центром",
          code: "expect(nearestCentroid([1, 2], [[0, 0], [10, 10], [5, 5]])).toBe(0);",
        },
        {
          name: "Центр совпадает с точкой",
          code: "expect(nearestCentroid([5, 5], [[0, 0], [10, 10], [5, 5]])).toBe(2);",
        },
        {
          name: "При равенстве — меньший номер",
          code: "expect(nearestCentroid([5, 0], [[0, 0], [10, 0]])).toBe(0);",
        },
      ],
    },
    {
      id: "ai-clustering-2",
      type: "code",
      language: "javascript",
      title: "Сдвигаем центры",
      prompt: `Когда точки распределены по кластерам, центр кластера переезжает в **среднее положение** его точек. Напишите
\`moveCentroids(points, assignments, centroids)\`: \`assignments[i]\` — номер центра, к которому относится \`points[i]\`.
Верните **новый** список центров: каждый — среднее по каждой координате всех точек этого кластера. Если у кластера
нет точек, центр остаётся прежним.`,
      hints: [
        "Для центра `index` выберите точки: `points.filter((_, i) => assignments[i] === index)`.",
        "Для каждой координаты (`dimension`) посчитайте среднее: сумма значений, делённая на число точек.",
      ],
      starter:
        "function moveCentroids(points, assignments, centroids) {\n  // Верните новые центры\n}\n",
      solution: moveCode,
      tests: [
        {
          name: "Центры переезжают в средние точки",
          code: "expect(moveCentroids([[0, 0], [2, 2], [10, 10], [12, 14]], [0, 0, 1, 1], [[5, 5], [5, 5]])).toEqual([[1, 1], [11, 12]]);",
        },
        {
          name: "Пустой кластер остаётся на месте",
          code: "expect(moveCentroids([[1, 1], [3, 3]], [0, 0], [[0, 0], [100, 100]])).toEqual([[2, 2], [100, 100]]);",
        },
        {
          name: "Исходный список центров не изменяется",
          code: "const centroids = [[5, 5]]; moveCentroids([[1, 1]], [0], centroids); expect(centroids).toEqual([[5, 5]]);",
        },
      ],
    },
    {
      id: "ai-clustering-3",
      type: "code",
      language: "javascript",
      title: "Алгоритм k-средних",
      prompt: `Функции \`distance\`, \`nearestCentroid\` и \`moveCentroids\` готовы. Соберите алгоритм **k-средних**:
\`kMeans(points, centroids, iterations)\`. Повторите \`iterations\` раз: 1) отнесите каждую точку к ближайшему центру,
2) переместите центры в средние точки своих групп. Верните \`{ centroids, assignments }\` — итоговые центры и
номера центров для каждой точки.`,
      hints: [
        "Заведите `let current = centroids;` и `let assignments = [];`.",
        "В цикле: `assignments = points.map((point) => nearestCentroid(point, current));`, затем `current = moveCentroids(points, assignments, current);`.",
        "Номера точек после последнего сдвига центров могли устареть — пересчитайте их в конце одним `map`.",
      ],
      starter: `${distanceCode}
${nearestCode}
${moveCode}
function kMeans(points, centroids, iterations) {
  // Верните { centroids, assignments }
}
`,
      solution: `${distanceCode}
${nearestCode}
${moveCode}
function kMeans(points, centroids, iterations) {
  let current = centroids;

  for (let step = 0; step < iterations; step++) {
    const assignments = points.map((point) => nearestCentroid(point, current));
    current = moveCentroids(points, assignments, current);
  }

  return {
    centroids: current,
    assignments: points.map((point) => nearestCentroid(point, current)),
  };
}
`,
      tests: [
        {
          name: "Находит две группы точек",
          code: "const points = [[1, 1], [1.5, 2], [1, 0.5], [8, 8], [9, 8.5], [8.5, 9]]; const result = kMeans(points, [[0, 0], [10, 10]], 5); expect(result.assignments).toEqual([0, 0, 0, 1, 1, 1]); expect(result.centroids[0][0]).toBeCloseTo(1.1667, 3); expect(result.centroids[1][1]).toBeCloseTo(8.5, 3);",
        },
        {
          name: "Плохие стартовые центры исправляются по ходу дела",
          code: "const points = [[0, 0], [1, 0], [0, 1], [20, 20], [21, 20], [20, 21]]; const result = kMeans(points, [[0, 0], [1, 1]], 10); expect(new Set(result.assignments.slice(0, 3)).size).toBe(1); expect(new Set(result.assignments.slice(3)).size).toBe(1); expect(result.assignments[0]).not.toBe(result.assignments[3]);",
        },
        {
          name: "Без итераций центры не двигаются",
          code: "const result = kMeans([[1, 1], [9, 9]], [[0, 0], [10, 10]], 0); expect(result.centroids).toEqual([[0, 0], [10, 10]]); expect(result.assignments).toEqual([0, 1]);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Чем кластеризация отличается от классификации?",
      options: [
        "В кластеризации нет готовых ответов: алгоритм сам находит группы похожих объектов",
        "Кластеризация предсказывает числа",
        "Кластеризации не нужны данные",
        "Это одно и то же",
      ],
      correct: 0,
      explanation:
        "Классификация учится на примерах с ответами (обучение с учителем), а кластеризация ищет структуру в данных без ответов (обучение без учителя).",
    },
    {
      prompt: "Что делает алгоритм k-средних на каждом шаге?",
      options: [
        "Относит точки к ближайшим центрам, а затем сдвигает центры в среднее положение своих точек",
        "Сортирует точки по длине",
        "Удаляет самые далёкие точки",
        "Обучает нейросеть",
      ],
      correct: 0,
      explanation:
        "Два шага повторяются: распределить точки по центрам и пересчитать центры. Центры постепенно «оседают» в середины групп.",
    },
    {
      prompt: "Что означает буква k в «k-средних»?",
      options: [
        "Количество кластеров, которое нужно найти — его задаёт человек",
        "Количество точек",
        "Скорость обучения",
        "Размерность данных",
      ],
      correct: 0,
      explanation:
        "Алгоритм не знает, сколько групп в данных. Число k выбирают заранее: пробуют разные значения и смотрят, при каком получаются осмысленные группы.",
    },
    {
      prompt: "Для чего в магазине может понадобиться кластеризация покупателей?",
      options: [
        "Чтобы найти сегменты со схожим поведением и предлагать им подходящие акции",
        "Чтобы предсказывать погоду",
        "Чтобы переводить тексты",
        "Чтобы хранить данные в архиве",
      ],
      correct: 0,
      explanation:
        "Кластеры показывают группы, о существовании которых мы могли не догадываться: «семьи по выходным», «ночные покупатели» и так далее.",
    },
    {
      prompt: "Что может испортить результат k-средних?",
      options: [
        "Признаки в разном масштабе и неудачные стартовые центры",
        "Слишком красивые данные",
        "Наличие точек",
        "Слишком быстрые компьютеры",
      ],
      correct: 0,
      explanation:
        "Алгоритм использует расстояния, поэтому признаки нужно нормализовать. А результат зависит от стартовых центров, поэтому его обычно запускают несколько раз.",
    },
  ],
};
