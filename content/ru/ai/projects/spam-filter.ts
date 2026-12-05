import type { Lesson } from "@/content/schema";

const tokenizeCode = `function tokenize(text) {
  return text
    .toLowerCase()
    .split(/[^\\p{L}\\p{N}]+/u)
    .filter((word) => word !== "");
}
`;

const trainCode = `function trainModel(messages) {
  const counts = { spam: {}, ham: {} };
  const words = { spam: 0, ham: 0 };
  const count = { spam: 0, ham: 0 };
  const vocabulary = new Set();

  for (const { text, label } of messages) {
    count[label] += 1;
    for (const word of tokenize(text)) {
      counts[label][word] = (counts[label][word] ?? 0) + 1;
      words[label] += 1;
      vocabulary.add(word);
    }
  }

  return { counts, words, messages: count, vocabulary: vocabulary.size };
}
`;

const dataset = `const training = [
  { text: "выиграй приз бесплатно", label: "spam" },
  { text: "бесплатно получи деньги сейчас", label: "spam" },
  { text: "срочно получи приз", label: "spam" },
  { text: "акция только сегодня бесплатно", label: "spam" },
  { text: "встреча завтра в офисе", label: "ham" },
  { text: "привет как дела", label: "ham" },
  { text: "отправь отчёт до вечера", label: "ham" },
  { text: "завтра обед в офисе", label: "ham" },
];
`;

export const spamFilter: Lesson = {
  id: "ai-spam-filter",
  slug: "spam-filter",
  title: "Проект: фильтр спама",
  summary: "Собираем настоящий классификатор текстов: наивный байесовский алгоритм с нуля.",
  minutes: 55,
  tasks: [
    {
      id: "ai-spam-filter-1",
      type: "code",
      language: "javascript",
      title: "Разбиваем текст на слова",
      prompt: `Первый шаг любой обработки текста — **токенизация**: превращение строки в список слов.
Напишите \`tokenize(text)\`: приведите текст к нижнему регистру и верните массив слов — последовательностей
букв и цифр. Знаки препинания и пробелы — разделители; пустых слов в ответе быть не должно.`,
      hints: [
        "Разбить строку по разделителям умеет `split`. Подойдёт регулярное выражение `/[^\\p{L}\\p{N}]+/u` — «всё, что не буква и не цифра».",
        'После `split` на краях могут остаться пустые строки: уберите их через `.filter((word) => word !== "")`.',
      ],
      starter: "function tokenize(text) {\n  // Ваш код\n}\n",
      solution: tokenizeCode,
      tests: [
        {
          name: "Слова в нижнем регистре без знаков препинания",
          code: 'expect(tokenize("Привет, Мир! 2 раза")).toEqual(["привет", "мир", "2", "раза"]);',
        },
        {
          name: "Лишние пробелы и знаки по краям",
          code: 'expect(tokenize("  ...Выиграй   приз!!!  ")).toEqual(["выиграй", "приз"]);',
        },
        { name: "Пустая строка — нет слов", code: 'expect(tokenize("")).toEqual([]);' },
      ],
    },
    {
      id: "ai-spam-filter-2",
      type: "code",
      language: "javascript",
      title: "Обучение: считаем слова",
      prompt: `Функция \`tokenize\` уже есть. Напишите \`trainModel(messages)\`. Сообщение — объект \`{ text, label }\`,
где \`label\` — \`"spam"\` или \`"ham"\` (не спам). Функция возвращает «модель» — объект из четырёх частей:
- \`counts\` — для каждого класса объект «слово → сколько раз оно встретилось в сообщениях этого класса»;
- \`words\` — сколько всего слов (с повторами) в сообщениях каждого класса;
- \`messages\` — сколько сообщений каждого класса;
- \`vocabulary\` — сколько разных слов во всех сообщениях вместе.

Форма: \`{ counts: { spam: {…}, ham: {…} }, words: { spam, ham }, messages: { spam, ham }, vocabulary }\`.`,
      hints: [
        "Начните с пустых счётчиков: `counts = { spam: {}, ham: {} }`, `words = { spam: 0, ham: 0 }` и так далее.",
        "Разные слова удобно собирать в `new Set()` и в конце взять `set.size`.",
      ],
      starter: `${tokenizeCode}
function trainModel(messages) {
  // Верните { counts, words, messages, vocabulary }
}
`,
      solution: `${tokenizeCode}
${trainCode}`,
      tests: [
        {
          name: "Модель на двух коротких сообщениях",
          code: 'const model = trainModel([{ text: "Бесплатно приз", label: "spam" }, { text: "Привет, приз", label: "ham" }]); expect(model).toEqual({ counts: { spam: { "бесплатно": 1, "приз": 1 }, ham: { "привет": 1, "приз": 1 } }, words: { spam: 2, ham: 2 }, messages: { spam: 1, ham: 1 }, vocabulary: 3 });',
        },
        {
          name: "Повторы слов считаются",
          code: 'const model = trainModel([{ text: "ура ура ура", label: "ham" }]); expect(model.counts.ham["ура"]).toBe(3); expect(model.words.ham).toBe(3); expect(model.vocabulary).toBe(1);',
        },
      ],
    },
    {
      id: "ai-spam-filter-3",
      type: "code",
      language: "javascript",
      title: "Классификация по Байесу",
      prompt: `Функции \`tokenize\` и \`trainModel\` готовы, а переменная \`training\` содержит учебные письма. Напишите
\`classify(model, text)\`, которая возвращает \`"spam"\` или \`"ham"\`.

Для каждого класса посчитайте «оценку» — сумму логарифмов:
- \`ln(доля сообщений этого класса среди всех)\`;
- плюс для **каждого слова** текста: \`ln((сколько раз слово встречалось в классе + 1) / (всего слов в классе + vocabulary))\`.

Прибавка единицы (сглаживание Лапласа) нужна, чтобы незнакомое слово не обнуляло всё. Верните класс с большей оценкой;
при равенстве — \`"ham"\`.`,
      hints: [
        "Для каждого класса `label` заведите `let score = Math.log(model.messages[label] / (model.messages.spam + model.messages.ham));`.",
        "Количество слова в классе: `model.counts[label][word] ?? 0`.",
        "Логарифмы складывают вместо перемножения вероятностей: так числа не станут слишком малыми.",
      ],
      starter: `${tokenizeCode}
${trainCode}
${dataset}
const model = trainModel(training);

function classify(model, text) {
  // Верните "spam" или "ham"
}
`,
      solution: `${tokenizeCode}
${trainCode}
${dataset}
const model = trainModel(training);

function classify(model, text) {
  const total = model.messages.spam + model.messages.ham;
  const scores = {};

  for (const label of ["spam", "ham"]) {
    let score = Math.log(model.messages[label] / total);
    for (const word of tokenize(text)) {
      const seen = model.counts[label][word] ?? 0;
      score += Math.log((seen + 1) / (model.words[label] + model.vocabulary));
    }
    scores[label] = score;
  }

  return scores.spam > scores.ham ? "spam" : "ham";
}
`,
      tests: [
        {
          name: "Письмо про приз — спам",
          code: 'expect(classify(model, "бесплатно получи приз")).toBe("spam");',
        },
        {
          name: "Деловое письмо — не спам",
          code: 'expect(classify(model, "отчёт завтра в офисе")).toBe("ham");',
        },
        {
          name: "Побеждает класс, у которого слова встречаются чаще",
          code: 'expect(classify(model, "акция сегодня приз")).toBe("spam"); expect(classify(model, "привет обед")).toBe("ham");',
        },
        {
          name: "Незнакомые слова не мешают: решают известные слова",
          code: 'expect(classify(model, "абракадабра бесплатно приз")).toBe("spam"); expect(classify(model, "абракадабра привет офисе")).toBe("ham");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Как «мешок слов» представляет текст?",
      options: [
        "Как набор слов и их количеств, без учёта порядка",
        "Как последовательность букв с учётом порядка",
        "Как одно число — длину текста",
        "Как картинку",
      ],
      correct: 0,
      explanation:
        "Модель «мешок слов» забывает порядок и смотрит только, какие слова есть и сколько раз. Это грубо, но для классификации текстов часто достаточно.",
    },
    {
      prompt: "Чем «наивен» наивный байесовский алгоритм?",
      options: [
        "Он считает слова независимыми друг от друга, что в реальности не так",
        "Он не умеет считать вероятности",
        "Он работает только на очень маленьких текстах",
        "Он ничему не обучается",
      ],
      correct: 0,
      explanation:
        "На самом деле слова связаны («бесплатно» и «приз» часто идут вместе), но упрощение позволяет считать вероятности очень быстро — и, как ни странно, работает хорошо.",
    },
    {
      prompt: "Зачем к количеству слова прибавляют единицу (сглаживание Лапласа)?",
      options: [
        "Чтобы слово, не встречавшееся в классе, не превращало всю вероятность в ноль",
        "Чтобы все слова встречались ровно по разу",
        "Чтобы ускорить обучение",
        "Чтобы не использовать логарифмы",
      ],
      correct: 0,
      explanation:
        "Вероятность письма — произведение вероятностей слов. Один нулевой множитель обнулил бы всё, хотя незнакомое слово ещё не означает, что письмо принадлежит другому классу.",
    },
    {
      prompt: "Почему вероятности слов складывают в логарифмах, а не перемножают?",
      options: [
        "Произведение многих малых чисел станет настолько маленьким, что компьютер округлит его до нуля",
        "Логарифмы точнее умножения",
        "Это просто красивее",
        "Так требует теорема Байеса",
      ],
      correct: 0,
      explanation:
        "Перемножьте сотню чисел вида 0.001 — и получится значение, которое компьютер не отличит от нуля. Логарифм превращает произведение в сумму, а сумма безопасна.",
    },
    {
      prompt:
        "Что произойдёт, если обучить фильтр только на письмах на английском, а затем подать ему русское?",
      options: [
        "Он почти всё будет относить к одному классу: слов он не знает, и решает только исходная доля писем",
        "Он автоматически переведёт письмо",
        "Он выдаст ошибку и остановится",
        "Он станет точнее",
      ],
      correct: 0,
      explanation:
        "Модель знает только то, чему её научили. На незнакомых данных у неё нет оснований для выбора, и она полагается на общие доли классов.",
    },
  ],
};
