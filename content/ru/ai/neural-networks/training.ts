import type { Lesson } from "@/content/schema";

export const training: Lesson = {
  id: "ai-training",
  slug: "training",
  title: "Обучение сети: потери, переобучение, регуляризация",
  summary: "Как следить за обучением, не дать сети зазубрить данные и вовремя остановиться.",
  minutes: 50,
  tasks: [
    {
      id: "ai-training-1",
      type: "code",
      language: "javascript",
      title: "Перекрёстная энтропия",
      prompt: `Для классификации ошибку чаще считают не как MSE, а как **перекрёстную энтропию**: чем меньше вероятность,
которую сеть дала верному классу, тем больше штраф. Формула: \`−ln(p)\`, где \`p\` — вероятность верного класса.

Напишите \`crossEntropy(probs, targetIndex)\`: \`probs\` — вероятности по классам, \`targetIndex\` — номер верного класса.
Чтобы не получить бесконечность при нулевой вероятности, берите не меньше \`1e-12\`.`,
      hints: [
        "Натуральный логарифм — `Math.log`.",
        "Ограничьте вероятность снизу: `Math.max(probs[targetIndex], 1e-12)`.",
      ],
      starter: "function crossEntropy(probs, targetIndex) {\n  // Ваш код\n}\n",
      solution: `function crossEntropy(probs, targetIndex) {
  const p = Math.max(probs[targetIndex], 1e-12);

  return -Math.log(p);
}
`,
      tests: [
        {
          name: "Неуверенная сеть: вероятность 0.5 даёт ln 2",
          code: "expect(crossEntropy([0.5, 0.5], 0)).toBeCloseTo(0.6931, 3);",
        },
        {
          name: "Уверенная верная сеть почти не штрафуется",
          code: "expect(crossEntropy([0.99, 0.01], 0)).toBeCloseTo(0.01005, 4);",
        },
        {
          name: "Уверенная неверная сеть штрафуется сильно",
          code: "expect(crossEntropy([0.01, 0.99], 0)).toBeGreaterThan(4);",
        },
        {
          name: "Нулевая вероятность не даёт бесконечность",
          code: "expect(Number.isFinite(crossEntropy([0, 1], 0))).toBe(true);",
        },
      ],
    },
    {
      id: "ai-training-2",
      type: "code",
      language: "javascript",
      title: "Пакеты примеров",
      prompt: `Данные подают сети **пакетами** (*batches*), а не по одному. Напишите \`toBatches(items, size)\`: она делит массив
на части по \`size\` элементов, сохраняя порядок. Последний пакет может быть короче.`,
      hints: [
        "Идите по массиву с шагом `size`: `for (let i = 0; i < items.length; i += size)`.",
        "Каждый пакет — `items.slice(i, i + size)`.",
      ],
      starter: "function toBatches(items, size) {\n  // Верните массив пакетов\n}\n",
      solution: `function toBatches(items, size) {
  const batches = [];
  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size));
  }

  return batches;
}
`,
      tests: [
        {
          name: "Делится нацело",
          code: "expect(toBatches([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]]);",
        },
        {
          name: "Последний пакет короче",
          code: "expect(toBatches([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);",
        },
        {
          name: "Пакет больше массива — один пакет",
          code: "expect(toBatches([1, 2], 10)).toEqual([[1, 2]]);",
        },
        { name: "Пустой массив — нет пакетов", code: "expect(toBatches([], 3)).toEqual([]);" },
      ],
    },
    {
      id: "ai-training-3",
      type: "code",
      language: "javascript",
      title: "Ранняя остановка",
      prompt: `Пока ошибка на проверочных данных уменьшается, обучение идёт на пользу. Когда она перестаёт улучшаться,
сеть начинает зубрить обучающие примеры. Правило **ранней остановки**: если ошибка не становилась лучше \`patience\`
эпох подряд, остановить обучение.

Напишите \`earlyStopping(valLosses, patience)\`. \`valLosses\` — ошибка на проверке после каждой эпохи (номера с нуля).
Идите по эпохам: если ошибка **строго меньше** лучшей прежней, запомните её эпоху как лучшую и обнулите счётчик ожидания;
иначе увеличьте счётчик. Как только счётчик достигнет \`patience\`, остановитесь. Верните \`{ bestEpoch, stopEpoch }\`.
Если остановка не наступила, \`stopEpoch\` — номер последней эпохи.`,
      hints: [
        "Заведите `let best = Infinity`, `let bestEpoch = 0`, `let waited = 0`.",
        "При остановке сразу делайте `return { bestEpoch, stopEpoch: epoch };`.",
        "Если цикл закончился без остановки, верните `stopEpoch: valLosses.length - 1`.",
      ],
      starter:
        "function earlyStopping(valLosses, patience) {\n  // Верните { bestEpoch, stopEpoch }\n}\n",
      solution: `function earlyStopping(valLosses, patience) {
  let best = Infinity;
  let bestEpoch = 0;
  let waited = 0;

  for (let epoch = 0; epoch < valLosses.length; epoch++) {
    if (valLosses[epoch] < best) {
      best = valLosses[epoch];
      bestEpoch = epoch;
      waited = 0;
    } else {
      waited += 1;
      if (waited >= patience) return { bestEpoch, stopEpoch: epoch };
    }
  }

  return { bestEpoch, stopEpoch: valLosses.length - 1 };
}
`,
      tests: [
        {
          name: "Ошибка перестала падать на эпохе 2",
          code: "expect(earlyStopping([1.0, 0.8, 0.7, 0.72, 0.75, 0.74, 0.6], 3)).toEqual({ bestEpoch: 2, stopEpoch: 5 });",
        },
        {
          name: "Ошибка всё время падает: останавливаться не нужно",
          code: "expect(earlyStopping([1, 0.9, 0.8, 0.7], 2)).toEqual({ bestEpoch: 3, stopEpoch: 3 });",
        },
        {
          name: "Терпение 1: остановка при первом ухудшении",
          code: "expect(earlyStopping([0.5, 0.4, 0.45, 0.3], 1)).toEqual({ bestEpoch: 1, stopEpoch: 2 });",
        },
        {
          name: "Одинаковая ошибка не считается улучшением",
          code: "expect(earlyStopping([0.5, 0.5, 0.5], 2)).toEqual({ bestEpoch: 0, stopEpoch: 2 });",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что такое переобучение?",
      options: [
        "Сеть отлично работает на обучающих данных, но плохо — на новых, потому что выучила примеры наизусть",
        "Сеть слишком долго обучается и устаёт",
        "Сеть обучена на слишком малой выборке и вообще ничего не умеет",
        "Сеть получила слишком много слоёв и не запускается",
      ],
      correct: 0,
      explanation:
        "Это ученик, который зазубрил билеты: на знакомых вопросах пятёрка, на новых — провал. Признак переобучения: ошибка на обучении падает, а на проверке растёт.",
    },
    {
      prompt: "Как заметить переобучение, следя за графиками ошибки?",
      options: [
        "Ошибка на обучающих данных продолжает падать, а на проверочных начинает расти",
        "Обе ошибки одинаково растут",
        "Ошибка на обучающих данных растёт",
        "Графики совпадают точь-в-точь",
      ],
      correct: 0,
      explanation:
        "Расхождение графиков — главный сигнал: сеть улучшается на знакомом и ухудшается на незнакомом.",
    },
    {
      prompt: "Какие способы помогают бороться с переобучением?",
      options: [
        "Больше данных, регуляризация (штраф за большие веса), dropout, ранняя остановка",
        "Увеличить скорость обучения до максимума",
        "Показывать сети только одни и те же примеры",
        "Убрать проверочные данные",
      ],
      correct: 0,
      explanation:
        "Все эти приёмы мешают сети зубрить: больше разнообразных примеров, штрафы за сложность, случайное «отключение» нейронов (dropout) и остановка вовремя.",
    },
    {
      prompt: "Что означает недообучение?",
      options: [
        "Модель слишком проста или мало училась и плохо работает даже на обучающих данных",
        "Модель отлично работает на всём",
        "Модель выучила данные наизусть",
        "Модель работает только на проверочных данных",
      ],
      correct: 0,
      explanation:
        "Это обратная проблема: ошибка велика и на обучении, и на проверке. Помогает более гибкая модель или более долгое обучение.",
    },
    {
      prompt: "Зачем данные делят на три части: обучающую, валидационную и тестовую?",
      options: [
        "Обучающая — для подбора весов, валидационная — для выбора настроек и ранней остановки, тестовая — для итоговой честной оценки",
        "Чтобы получить в три раза больше данных",
        "Чтобы обучать три сети одновременно",
        "Это нужно только для красоты отчёта",
      ],
      correct: 0,
      explanation:
        "Если настраивать сеть по тестовым данным, они перестают быть «неизвестными». Поэтому для настроек используют валидационные, а тестовые берегут для финальной проверки.",
    },
  ],
};
