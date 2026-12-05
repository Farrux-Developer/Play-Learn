import type { Lesson } from "@/content/schema";

const helpers = `// Картинка 5×5: «#» — закрашенный пиксель, «.» — пустой.
function toVector(bitmap) {
  return bitmap.join("").split("").map((symbol) => (symbol === "#" ? 1 : 0));
}

function hammingDistance(a, b) {
  let different = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) different += 1;
  }

  return different;
}
`;

const templates = `const templates = {
  "0": [".###.", "#...#", "#...#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", "..#.."],
};
`;

export const digitRecognition: Lesson = {
  id: "ai-digit-recognition",
  slug: "digit-recognition",
  title: "Проект: распознавание цифр",
  summary: "Как компьютер «видит» картинку и находит на ней знакомую цифру.",
  minutes: 55,
  tasks: [
    {
      id: "ai-digit-recognition-1",
      type: "code",
      language: "javascript",
      title: "Картинка в числа",
      prompt: `Компьютер видит картинку как таблицу чисел. Наша картинка — сетка 5×5, заданная пятью строками по пять символов:
«\`#\`» — закрашенный пиксель, «\`.\`» — пустой. Напишите \`toVector(bitmap)\`: она превращает такой список строк в **один
плоский массив** из 25 чисел (1 для «#», 0 для «.») — строка за строкой.`,
      hints: [
        'Склейте строки в одну: `bitmap.join("")`.',
        'Разбейте на символы: `.split("")` и превратите каждый в число через `map`.',
      ],
      starter: "function toVector(bitmap) {\n  // Ваш код\n}\n",
      solution: `function toVector(bitmap) {
  return bitmap.join("").split("").map((symbol) => (symbol === "#" ? 1 : 0));
}
`,
      tests: [
        {
          name: "Картинка 3×3 превращается в девять чисел",
          code: 'expect(toVector(["#.#", ".#.", "#.#"])).toEqual([1, 0, 1, 0, 1, 0, 1, 0, 1]);',
        },
        {
          name: "Пустая картинка — одни нули",
          code: 'expect(toVector(["...", "..."])).toEqual([0, 0, 0, 0, 0, 0]);',
        },
        {
          name: "Размер картинки 5×5 — 25 чисел",
          code: 'expect(toVector([".###.", "#...#", "#...#", "#...#", ".###."])).toHaveLength(25);',
        },
      ],
    },
    {
      id: "ai-digit-recognition-2",
      type: "code",
      language: "javascript",
      title: "Сколько пикселей различается",
      prompt: `Чтобы сравнить две картинки, считают, в скольких пикселях они **отличаются**. Такое число называют
**расстоянием Хэмминга**. Напишите \`hammingDistance(a, b)\`: \`a\` и \`b\` — массивы одинаковой длины; верните количество
позиций, где значения не совпадают.`,
      hints: ["Пройдите по индексам и увеличивайте счётчик, когда `a[i] !== b[i]`."],
      starter: "function hammingDistance(a, b) {\n  // Ваш код\n}\n",
      solution: `function hammingDistance(a, b) {
  let different = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) different += 1;
  }

  return different;
}
`,
      tests: [
        {
          name: "Одинаковые картинки: 0",
          code: "expect(hammingDistance([1, 0, 1], [1, 0, 1])).toBe(0);",
        },
        {
          name: "Отличаются два пикселя",
          code: "expect(hammingDistance([1, 0, 1, 1], [1, 1, 1, 0])).toBe(2);",
        },
        {
          name: "Полностью противоположные",
          code: "expect(hammingDistance([0, 0, 0], [1, 1, 1])).toBe(3);",
        },
      ],
    },
    {
      id: "ai-digit-recognition-3",
      type: "code",
      language: "javascript",
      title: "Узнаём цифру",
      prompt: `Функции \`toVector\` и \`hammingDistance\` уже написаны, а объект \`templates\` содержит эталонные картинки цифр 0, 1 и 7.
Напишите \`recognize(templates, bitmap)\`: она сравнивает рисунок \`bitmap\` с каждым эталоном и возвращает **название**
(ключ) самого похожего, то есть с наименьшим расстоянием. При равенстве — тот, что стоит раньше.`,
      hints: [
        "Переберите эталоны: `for (const [digit, template] of Object.entries(templates))`.",
        "Для каждого найдите `hammingDistance(toVector(template), toVector(bitmap))` и запоминайте лучший.",
      ],
      starter: `${helpers}
${templates}
function recognize(templates, bitmap) {
  // Верните ключ самого похожего эталона
}
`,
      solution: `${helpers}
${templates}
function recognize(templates, bitmap) {
  const drawing = toVector(bitmap);
  let best;
  let bestDistance = Infinity;

  for (const [digit, template] of Object.entries(templates)) {
    const distance = hammingDistance(toVector(template), drawing);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = digit;
    }
  }

  return best;
}
`,
      tests: [
        {
          name: "Нулю не хватает одного пикселя — это всё равно ноль",
          code: 'expect(recognize(templates, [".###.", "#...#", "#...#", "#....", ".###."])).toBe("0");',
        },
        {
          name: "Единица с лишним пикселем — единица",
          code: 'expect(recognize(templates, ["..#..", ".##..", "..#..", "..##.", ".###."])).toBe("1");',
        },
        {
          name: "Семёрка с лишним пикселем — семёрка",
          code: 'expect(recognize(templates, ["#####", "....#", "...#.", ".##..", "..#.."])).toBe("7");',
        },
        {
          name: "Идеальные эталоны узнаются",
          code: "for (const digit of Object.keys(templates)) { expect(recognize(templates, templates[digit])).toBe(digit); }",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Как компьютер представляет чёрно-белую картинку?",
      options: [
        "Таблицей чисел: яркость каждого пикселя",
        "Набором слов, описывающих картинку",
        "Одним числом — средней яркостью",
        "Звуковой дорожкой",
      ],
      correct: 0,
      explanation:
        "Картинка — это сетка пикселей, а каждый пиксель — число. Поэтому к картинкам применимы те же алгоритмы, что и к любым числам.",
    },
    {
      prompt: "Что делает сравнение с эталоном по расстоянию Хэмминга?",
      options: [
        "Считает, в скольких пикселях картинка отличается от эталона, и выбирает наименьшее",
        "Складывает все пиксели",
        "Находит самый яркий пиксель",
        "Определяет размер картинки",
      ],
      correct: 0,
      explanation:
        "Чем меньше пикселей отличается, тем больше картинка похожа на эталон. Это частный случай идеи ближайшего соседа.",
    },
    {
      prompt:
        "Что случится с нашим распознавателем, если нарисовать ту же цифру, но сдвинутую на два пикселя вправо?",
      options: [
        "Он может ошибиться: пиксели не совпадут с эталоном, хотя цифра та же",
        "Он всё равно узнает её безошибочно",
        "Он выдаст сообщение «картинка сдвинута»",
        "Он сам сдвинет картинку обратно",
      ],
      correct: 0,
      explanation:
        "Попиксельное сравнение хрупкое: небольшой сдвиг, поворот или другой стиль почерка его сбивают. Именно поэтому для настоящих картинок нужны нейросети.",
    },
    {
      prompt: "Чем сверточная нейросеть лучше попиксельного сравнения?",
      options: [
        "Она ищет в картинке узоры (края, изгибы) независимо от места, где они расположены",
        "Она работает без обучения",
        "Она сравнивает пиксели быстрее",
        "Она не нуждается в данных",
      ],
      correct: 0,
      explanation:
        "Свёрточные слои «скользят» по картинке небольшими окошками и находят одинаковые элементы в разных местах: сдвиг картинки их почти не смущает.",
    },
    {
      prompt: "Что такое аугментация данных для картинок?",
      options: [
        "Создание новых обучающих примеров из старых: сдвиги, повороты, шум, изменение яркости",
        "Удаление плохих картинок",
        "Сжатие картинок в архив",
        "Раскрашивание чёрно-белых картинок",
      ],
      correct: 0,
      explanation:
        "Модель, видевшая цифру в разных положениях, учится отличать главное от случайного. Это дешёвый способ получить больше разнообразных данных.",
    },
  ],
};
