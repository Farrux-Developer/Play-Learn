import type { Lesson } from "@/content/schema";

export const dataFeatures: Lesson = {
  id: "ai-data-features",
  slug: "data-features",
  title: "Данные и признаки",
  summary:
    "Из чего состоит набор данных, как привести числа в порядок и как честно проверить модель.",
  minutes: 45,
  tasks: [
    {
      id: "ai-data-features-1",
      type: "code",
      language: "javascript",
      title: "Среднее и медиана",
      prompt: `Напишите две функции для массива чисел:
- \`mean(values)\` — среднее арифметическое;
- \`median(values)\` — медиана: средний элемент отсортированного массива (для чётного количества — среднее двух средних).

Исходный массив менять нельзя.`,
      hints: [
        "Среднее: сумма, делённая на количество. Сумму удобно найти через `reduce`.",
        "Отсортировать копию: `[...values].sort((a, b) => a - b)`. Без функции сравнения `sort` сортирует как строки.",
      ],
      starter:
        "function mean(values) {\n  // Ваш код\n}\n\nfunction median(values) {\n  // Ваш код\n}\n",
      solution: `function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
`,
      tests: [
        { name: "Среднее", code: "expect(mean([2, 4, 9])).toBe(5);" },
        { name: "Медиана нечётного количества", code: "expect(median([9, 1, 5])).toBe(5);" },
        { name: "Медиана чётного количества", code: "expect(median([8, 1, 4, 2])).toBe(3);" },
        {
          name: "Медиана не страдает от выбросов, а среднее — страдает",
          code: "const salaries = [40, 45, 50, 55, 1000]; expect(median(salaries)).toBe(50); expect(mean(salaries)).toBe(238);",
        },
        {
          name: "Исходный массив не изменён",
          code: "const data = [3, 1, 2]; median(data); expect(data).toEqual([3, 1, 2]);",
        },
      ],
    },
    {
      id: "ai-data-features-2",
      type: "code",
      language: "javascript",
      title: "Приведение к единому масштабу",
      prompt: `Признаки с разным масштабом (рост в сантиметрах и вес в тоннах) мешают моделям. Напишите
\`minMaxScale(values)\`: функция приводит числа к промежутку от 0 до 1 по формуле
\`(x − min) / (max − min)\`. Если все числа одинаковы (делить на ноль нельзя), верните нули.`,
      hints: [
        "Найдите границы: `Math.min(...values)` и `Math.max(...values)`.",
        "Сначала проверьте случай `max === min` и верните массив из нулей: `values.map(() => 0)`.",
      ],
      starter: "function minMaxScale(values) {\n  // Ваш код\n}\n",
      solution: `function minMaxScale(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  if (max === min) return values.map(() => 0);

  return values.map((value) => (value - min) / (max - min));
}
`,
      tests: [
        {
          name: "Числа 10, 20, 30 становятся 0, 0.5, 1",
          code: "expect(minMaxScale([10, 20, 30])).toEqual([0, 0.5, 1]);",
        },
        {
          name: "Порядок сохраняется",
          code: "expect(minMaxScale([5, 1, 3])).toEqual([1, 0, 0.5]);",
        },
        {
          name: "Одинаковые числа дают нули",
          code: "expect(minMaxScale([7, 7, 7])).toEqual([0, 0, 0]);",
        },
      ],
    },
    {
      id: "ai-data-features-3",
      type: "code",
      language: "javascript",
      title: "Обучающая и проверочная части",
      prompt: `Модель нельзя проверять на тех же примерах, на которых она училась: это как принимать экзамен
по уже известным билетам. Напишите \`trainTestSplit(items, testShare)\`: она возвращает объект
\`{ train, test }\`. В \`test\` попадает доля \`testShare\` **последних** элементов (округлённая вниз),
остальные — в \`train\`. Порядок сохраняется. (На практике массив сначала перемешивают.)`,
      hints: [
        "Размер проверочной части: `Math.floor(items.length * testShare)`.",
        "Разделить массив на две части умеет `slice`: `items.slice(0, boundary)` и `items.slice(boundary)`.",
      ],
      starter: "function trainTestSplit(items, testShare) {\n  // Ваш код\n}\n",
      solution: `function trainTestSplit(items, testShare) {
  const testSize = Math.floor(items.length * testShare);
  const boundary = items.length - testSize;

  return { train: items.slice(0, boundary), test: items.slice(boundary) };
}
`,
      tests: [
        {
          name: "Десять примеров, двадцать процентов на проверку",
          code: "const { train, test } = trainTestSplit([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.2); expect(train).toEqual([1, 2, 3, 4, 5, 6, 7, 8]); expect(test).toEqual([9, 10]);",
        },
        {
          name: "Части не пересекаются и вместе дают все примеры",
          code: "const items = [1, 2, 3, 4, 5, 6, 7]; const { train, test } = trainTestSplit(items, 0.3); expect([...train, ...test]).toEqual(items);",
        },
        {
          name: "Нулевая доля — всё идёт на обучение",
          code: "const { train, test } = trainTestSplit([1, 2, 3], 0); expect(train).toEqual([1, 2, 3]); expect(test).toEqual([]);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что в наборе данных называют признаками (features)?",
      options: [
        "Свойства объекта, по которым модель делает предсказание: площадь, возраст, количество ссылок",
        "Правильные ответы к примерам",
        "Названия моделей",
        "Ошибки в данных",
      ],
      correct: 0,
      explanation:
        "Признаки — это входные данные модели, а правильный ответ называют меткой (*label*) или целевой переменной.",
    },
    {
      prompt: "Зачем данные делят на обучающую и проверочную части?",
      options: [
        "Чтобы ускорить обучение вдвое",
        "Чтобы честно проверить модель на примерах, которых она не видела",
        "Чтобы удалить повторяющиеся примеры",
        "Это формальность без смысла",
      ],
      correct: 1,
      explanation:
        "Если проверять модель на обучающих примерах, она может просто «выучить» их наизусть. Проверка на новых данных показывает, как она поведёт себя в жизни.",
    },
    {
      prompt:
        "Какой способ нужен, чтобы использовать признак «город» (Москва, Казань, Омск) в числовой модели?",
      options: [
        "Заменить города номерами 1, 2, 3 и считать, что Омск «больше» Москвы",
        "Для каждого города завести столбец 0/1: «этот город или нет» (one-hot-кодирование)",
        "Удалить признак навсегда",
        "Записать город в виде текста и подать его модели как есть",
      ],
      correct: 1,
      explanation:
        "Номера выдумывают несуществующий порядок. One-hot-столбцы описывают категорию честно: Казань — это `[0, 1, 0]`.",
    },
    {
      prompt:
        "В зарплатах [40, 45, 50, 55, 1000] какая характеристика лучше описывает «типичную» зарплату?",
      options: ["Среднее: 238", "Медиана: 50", "Максимум: 1000", "Сумма: 1190"],
      correct: 1,
      explanation: "Единственный выброс сильно тянет среднее вверх, а медиана остаётся устойчивой.",
    },
    {
      prompt: "Что происходит при масштабировании признаков методом min-max?",
      options: [
        "Все значения превращаются в нули",
        "Числа линейно переносятся в диапазон от 0 до 1",
        "Из данных удаляются самые большие значения",
        "Числа округляются до целых",
      ],
      correct: 1,
      explanation:
        "Наименьшее значение становится 0, наибольшее — 1, остальные располагаются между ними. Так признаки с разным масштабом становятся сравнимыми.",
    },
  ],
};
