import type { Lesson } from "@/content/schema";

const cosine = `function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] ** 2;
    normB += b[i] ** 2;
  }
  if (normA === 0 || normB === 0) return 0;

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}
`;

export const recommendations: Lesson = {
  id: "ai-recommendations",
  slug: "recommendations",
  title: "Проект: рекомендации",
  summary: "Как сервисы угадывают, что вам понравится: сходство вкусов и косинусная мера.",
  minutes: 55,
  tasks: [
    {
      id: "ai-recommendations-1",
      type: "code",
      language: "javascript",
      title: "Сходство направлений",
      prompt: `Вкусы человека можно записать списком оценок — **вектором**. Чтобы сравнить двух людей, смотрят на угол между их
векторами: если «направления» совпадают, вкусы похожи. Мера называется **косинусным сходством**:

\`скалярное произведение / (длина a · длина b)\`.

Длина вектора — корень из суммы квадратов его чисел. Результат от −1 (противоположные вкусы) до 1 (совпадают). Если
у одного из векторов нулевая длина, верните 0. Напишите \`cosineSimilarity(a, b)\`.`,
      hints: [
        "За один проход цикла накапливайте три суммы: `dot`, `normA` и `normB`.",
        "В конце: `dot / (Math.sqrt(normA) * Math.sqrt(normB))`, но сначала проверьте нулевые длины.",
      ],
      starter: "function cosineSimilarity(a, b) {\n  // Ваш код\n}\n",
      solution: cosine,
      tests: [
        {
          name: "Совпадающие направления — 1",
          code: "expect(cosineSimilarity([1, 2], [2, 4])).toBeCloseTo(1, 10);",
        },
        {
          name: "Перпендикулярные — 0",
          code: "expect(cosineSimilarity([1, 0], [0, 1])).toBeCloseTo(0, 10);",
        },
        {
          name: "Противоположные — −1",
          code: "expect(cosineSimilarity([1, 2, 3], [-1, -2, -3])).toBeCloseTo(-1, 10);",
        },
        {
          name: "Нулевой вектор — 0, без NaN",
          code: "expect(cosineSimilarity([0, 0], [3, 4])).toBe(0);",
        },
      ],
    },
    {
      id: "ai-recommendations-2",
      type: "code",
      language: "javascript",
      title: "Самый похожий",
      prompt: `Функция \`cosineSimilarity\` уже есть. Напишите \`mostSimilar(target, candidates)\`: \`target\` — вектор,
\`candidates\` — объект «имя → вектор». Верните **имя** кандидата, чей вектор имеет наибольшее сходство с \`target\`.`,
      hints: [
        "Перебрать пары «имя — вектор» можно так: `for (const [name, vector] of Object.entries(candidates))`.",
        "Следите за лучшим результатом: `let bestName`, `let bestScore = -Infinity`.",
      ],
      starter: `${cosine}
function mostSimilar(target, candidates) {
  // Верните имя самого похожего кандидата
}
`,
      solution: `${cosine}
function mostSimilar(target, candidates) {
  let bestName;
  let bestScore = -Infinity;
  for (const [name, vector] of Object.entries(candidates)) {
    const score = cosineSimilarity(target, vector);
    if (score > bestScore) {
      bestScore = score;
      bestName = name;
    }
  }

  return bestName;
}
`,
      tests: [
        {
          name: "Находит вкусы, близкие к заданным",
          code: 'expect(mostSimilar([5, 1, 0], { Аня: [4, 2, 0], Боря: [0, 1, 5], Вера: [1, 5, 1] })).toBe("Аня");',
        },
        {
          name: "Длина вектора не важна, важно направление",
          code: 'expect(mostSimilar([1, 1], { маленький: [1, 1.1], большой: [100, 100] })).toBe("большой");',
        },
      ],
    },
    {
      id: "ai-recommendations-3",
      type: "code",
      language: "javascript",
      title: "Советуем фильм",
      prompt: `Соберём рекомендательную систему. Оценки хранятся так: \`{ имя: { фильм: оценка от 1 до 5 } }\`,
непросмотренный фильм просто отсутствует. Функция \`cosineSimilarity\` написана. Допишите
\`recommend(ratings, user, limit)\`:
1. составьте общий список всех фильмов (без повторов) и для каждого человека — вектор оценок по этому списку
(нет оценки — 0);
2. найдите **другого** человека с наибольшим сходством с \`user\`;
3. верните не больше \`limit\` фильмов, которые \`user\` ещё не оценивал, а этот «двойник» оценил на 4 и выше, —
по убыванию оценки двойника (при равных — по алфавиту).`,
      hints: [
        "Список фильмов: `[...new Set(Object.values(ratings).flatMap((film) => Object.keys(film)))]`.",
        "Вектор человека: `films.map((title) => ratings[name][title] ?? 0)`.",
        "Отбор и сортировка: `filter`, затем `sort((a, b) => b.rating - a.rating || a.title.localeCompare(b.title))`.",
      ],
      starter: `${cosine}
function recommend(ratings, user, limit) {
  // Верните массив названий
}
`,
      solution: `${cosine}
function recommend(ratings, user, limit) {
  const films = [...new Set(Object.values(ratings).flatMap((own) => Object.keys(own)))];
  const vectorOf = (name) => films.map((title) => ratings[name][title] ?? 0);
  const mine = vectorOf(user);

  let twin;
  let bestScore = -Infinity;
  for (const name of Object.keys(ratings)) {
    if (name === user) continue;
    const score = cosineSimilarity(mine, vectorOf(name));
    if (score > bestScore) {
      bestScore = score;
      twin = name;
    }
  }
  if (twin === undefined) return [];

  return Object.entries(ratings[twin])
    .filter(([title, rating]) => rating >= 4 && ratings[user][title] === undefined)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([title]) => title);
}
`,
      tests: [
        {
          name: "Советует то, что понравилось двойнику",
          code: 'const ratings = { Аня: { "Звёздный путь": 5, "Тихий дом": 1, "Летний бриз": 4 }, Боря: { "Звёздный путь": 5, "Тихий дом": 1, "Луна-9": 5, "Тайна башни": 4 }, Вера: { "Тихий дом": 5, "Летний бриз": 2, "Тайна башни": 1 } }; expect(recommend(ratings, "Аня", 5)).toEqual(["Луна-9", "Тайна башни"]);',
        },
        {
          name: "Ограничивает количество",
          code: 'const ratings = { Аня: { "Звёздный путь": 5, "Тихий дом": 1, "Летний бриз": 4 }, Боря: { "Звёздный путь": 5, "Тихий дом": 1, "Луна-9": 5, "Тайна башни": 4 }, Вера: { "Тихий дом": 5, "Летний бриз": 2, "Тайна башни": 1 } }; expect(recommend(ratings, "Аня", 1)).toEqual(["Луна-9"]);',
        },
        {
          name: "Не советует уже оценённое и невысоко оценённое",
          code: 'const ratings = { Аня: { а: 5, б: 4 }, Боря: { а: 5, б: 5, в: 3, г: 4 } }; expect(recommend(ratings, "Аня", 5)).toEqual(["г"]);',
        },
        {
          name: "Единственный пользователь: советовать некому",
          code: 'expect(recommend({ Аня: { а: 5 } }, "Аня", 3)).toEqual([]);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Как работает рекомендация «людям с похожими вкусами понравилось»?",
      options: [
        "Находят пользователей, чьи оценки похожи на ваши, и советуют то, что понравилось им",
        "Советуют самое популярное для всех",
        "Выбирают случайный товар",
        "Читают ваши мысли",
      ],
      correct: 0,
      explanation:
        "Этот подход называют коллаборативной фильтрацией: рекомендации строятся на совпадении вкусов людей, а не на содержании самих фильмов.",
    },
    {
      prompt: "Что измеряет косинусное сходство?",
      options: [
        "Угол между векторами: совпадение направлений, а не длины",
        "Сумму значений векторов",
        "Количество общих элементов",
        "Расстояние между точками на карте",
      ],
      correct: 0,
      explanation:
        "Если один человек ставит оценки строже другого, но «в ту же сторону», угол мал, и вкусы признаются похожими.",
    },
    {
      prompt: "Чему равно косинусное сходство векторов [1, 0] и [0, 1]?",
      options: ["1", "0", "−1", "0.5"],
      correct: 1,
      explanation:
        "Векторы перпендикулярны: у них нет ничего общего. Результат 1 означает полное совпадение направлений, −1 — противоположные.",
    },
    {
      prompt: "Что такое проблема «холодного старта» в рекомендациях?",
      options: [
        "У нового пользователя или товара нет оценок, поэтому сравнивать не с чем",
        "Система слишком медленно запускается зимой",
        "Слишком много оценок",
        "Система советует только холодные напитки",
      ],
      correct: 0,
      explanation:
        "Для новичка нет данных. Тогда используют общие подборки популярного или спрашивают предпочтения в начале.",
    },
    {
      prompt: "Какая опасность есть у рекомендаций, которые всегда подсовывают «похожее»?",
      options: [
        "«Пузырь фильтров»: человек видит всё меньше нового и разного",
        "Они работают слишком быстро",
        "Они перестают использовать векторы",
        "Они требуют интернет-соединения",
      ],
      correct: 0,
      explanation:
        "Если система показывает только то, что вам уже нравится, круг интересов сужается. Хорошие сервисы специально подмешивают неожиданные варианты.",
    },
  ],
};
