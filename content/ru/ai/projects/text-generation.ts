import type { Lesson } from "@/content/schema";

const nextWordCode = `function nextWord(bigrams, word, random) {
  const options = bigrams[word];
  if (!options || options.length === 0) return undefined;

  return options[Math.floor(random() * options.length)];
}
`;

const bigramsData = `const bigrams = {
  "я": ["люблю", "люблю", "люблю"],
  "люблю": ["чай", "кофе", "горы"],
  "чай": ["я"],
  "кофе": ["я"],
};
`;

export const textGeneration: Lesson = {
  id: "ai-text-generation",
  slug: "text-generation",
  title: "Проект: генератор текста и устройство больших моделей",
  summary:
    "Учим программу продолжать фразу, а заодно разбираемся, как работают ChatGPT-подобные системы.",
  minutes: 55,
  tasks: [
    {
      id: "ai-text-generation-1",
      type: "code",
      language: "javascript",
      title: "Кто за кем идёт",
      prompt: `Простейшая языковая модель запоминает, какие слова **следуют за каждым словом** в тексте. Напишите
\`buildBigrams(words)\`: по массиву слов она возвращает объект, где ключ — слово, а значение — массив слов, которые
шли непосредственно за ним (в порядке появления, **с повторами**). У слова, за которым в тексте больше ничего нет,
ключа не будет.`,
      hints: [
        "Пройдите по индексам от 0 до `words.length - 2` и для пары `words[i]`, `words[i + 1]` добавьте следующее слово в список.",
        "Если списка ещё нет, создайте: `bigrams[word] = bigrams[word] ?? [];`.",
      ],
      starter: "function buildBigrams(words) {\n  // Ваш код\n}\n",
      solution: `function buildBigrams(words) {
  const bigrams = {};
  for (let i = 0; i < words.length - 1; i++) {
    const word = words[i];
    bigrams[word] = bigrams[word] ?? [];
    bigrams[word].push(words[i + 1]);
  }

  return bigrams;
}
`,
      tests: [
        {
          name: "Слова и их продолжения",
          code: 'expect(buildBigrams(["а", "б", "а", "в"])).toEqual({ "а": ["б", "в"], "б": ["а"] });',
        },
        {
          name: "Повторы сохраняются: так видно, что продолжение частое",
          code: 'expect(buildBigrams(["я", "люблю", "чай", "я", "люблю", "кофе"])).toEqual({ "я": ["люблю", "люблю"], "люблю": ["чай", "кофе"], "чай": ["я"] });',
        },
        { name: "Одно слово — нет пар", code: 'expect(buildBigrams(["один"])).toEqual({});' },
        { name: "Пустой текст — нет пар", code: "expect(buildBigrams([])).toEqual({});" },
      ],
    },
    {
      id: "ai-text-generation-2",
      type: "code",
      language: "javascript",
      title: "Выбираем следующее слово",
      prompt: `Напишите \`nextWord(bigrams, word, random)\`: она выбирает случайное слово из списка продолжений для \`word\`.
\`random\` — функция без аргументов, возвращающая число от 0 (включительно) до 1 (не включая), как \`Math.random\`.
Позицию в списке получите как \`Math.floor(random() · длина списка)\`. Если у слова нет продолжений, верните \`undefined\`.`,
      hints: [
        "Сначала возьмите список: `const options = bigrams[word];` и проверьте, что он есть и не пуст.",
        "Индекс: `Math.floor(random() * options.length)`.",
      ],
      starter: "function nextWord(bigrams, word, random) {\n  // Ваш код\n}\n",
      solution: nextWordCode,
      tests: [
        {
          name: "random = 0 даёт первое продолжение",
          code: 'expect(nextWord({ "а": ["б", "в", "г"] }, "а", () => 0)).toBe("б");',
        },
        {
          name: "random близко к 1 даёт последнее",
          code: 'expect(nextWord({ "а": ["б", "в", "г"] }, "а", () => 0.99)).toBe("г");',
        },
        {
          name: "Середина диапазона — среднее продолжение",
          code: 'expect(nextWord({ "а": ["б", "в", "г"] }, "а", () => 0.5)).toBe("в");',
        },
        {
          name: "Нет продолжений — undefined",
          code: 'expect(nextWord({ "а": ["б"] }, "я", () => 0)).toBeUndefined();',
        },
      ],
    },
    {
      id: "ai-text-generation-3",
      type: "code",
      language: "javascript",
      title: "Пишем текст",
      prompt: `Функция \`nextWord\` и таблица \`bigrams\` (из текста про любимые напитки) уже есть. Напишите
\`generate(bigrams, start, length, random)\`: начните со слова \`start\` и добавляйте слова, выбирая каждое по предыдущему,
пока их не станет \`length\` или пока не кончатся продолжения. Верните слова одной строкой через пробел.`,
      hints: [
        "Заведите `const result = [start];` и `let current = start;`.",
        "В цикле получите `const next = nextWord(bigrams, current, random);`. Если `next === undefined`, выйдите из цикла командой `break`.",
        'В конце соберите: `result.join(" ")`.',
      ],
      starter: `${nextWordCode}
${bigramsData}
function generate(bigrams, start, length, random) {
  // Верните строку
}
`,
      solution: `${nextWordCode}
${bigramsData}
function generate(bigrams, start, length, random) {
  const result = [start];
  let current = start;

  while (result.length < length) {
    const next = nextWord(bigrams, current, random);
    if (next === undefined) break;
    result.push(next);
    current = next;
  }

  return result.join(" ");
}
`,
      tests: [
        {
          name: "Всегда первый вариант",
          code: 'expect(generate(bigrams, "я", 5, () => 0)).toBe("я люблю чай я люблю");',
        },
        {
          name: "Другой выбор — другой текст",
          code: 'expect(generate(bigrams, "я", 3, () => 0.99)).toBe("я люблю горы");',
        },
        {
          name: "Останавливается, когда продолжений нет",
          code: 'expect(generate(bigrams, "я", 10, () => 0.99)).toBe("я люблю горы");',
        },
        {
          name: "Длина один — только начало",
          code: 'expect(generate(bigrams, "кофе", 1, () => 0)).toBe("кофе");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что делает языковая модель?",
      options: [
        "Оценивает, какое слово (или токен) вероятнее всего идёт следующим после данного текста",
        "Переводит слова в картинки",
        "Проверяет орфографию",
        "Хранит базу данных предложений",
      ],
      correct: 0,
      explanation:
        "Вся «магия» больших моделей: предсказание следующего токена. Ответ строится по одному кусочку: предсказали, добавили к тексту, предсказали снова.",
    },
    {
      prompt:
        "Чем большая языковая модель (LLM) принципиально отличается от нашей таблицы пар слов?",
      options: [
        "Она учитывает весь предыдущий текст и использует огромную нейросеть с миллиардами параметров",
        "Она запоминает только одно слово",
        "В ней нет математики",
        "Она просто ищет ответ в интернете",
      ],
      correct: 0,
      explanation:
        "Таблица пар смотрит лишь на одно предыдущее слово и забывает всё остальное. Современные модели (трансформеры) через механизм внимания учитывают тысячи предыдущих токенов.",
    },
    {
      prompt: "Что такое токен?",
      options: [
        "Кусочек текста — слово или его часть, с которым работает модель",
        "Пароль для входа в систему",
        "Один символ Unicode",
        "Одно предложение",
      ],
      correct: 0,
      explanation:
        "Модели разбивают текст на токены: частые слова — одним токеном, редкие — несколькими. Количество токенов определяет и стоимость запроса, и длину «памяти» модели.",
    },
    {
      prompt: "Что означает «температура» при генерации текста?",
      options: [
        "Степень случайности выбора следующего слова: низкая — предсказуемо, высокая — разнообразнее и рискованнее",
        "Нагрев процессора во время работы",
        "Скорость генерации",
        "Размер модели",
      ],
      correct: 0,
      explanation:
        "При нулевой температуре всегда берётся самое вероятное слово, и ответы однообразны. Чем выше температура, тем чаще выбираются менее вероятные слова, и текст становится творческим, но легче ошибается.",
    },
    {
      prompt:
        "Почему большие языковые модели иногда «галлюцинируют», то есть уверенно выдают неправду?",
      options: [
        "Они подбирают правдоподобное продолжение текста, а не проверяют факты",
        "Они специально обманывают",
        "У них слишком мало памяти для одной фразы",
        "Они не используют математику",
      ],
      correct: 0,
      explanation:
        "Цель модели — продолжить текст так, как обычно пишут люди. Это не то же самое, что сказать истину. Важные факты всегда нужно проверять по надёжным источникам.",
    },
  ],
};
