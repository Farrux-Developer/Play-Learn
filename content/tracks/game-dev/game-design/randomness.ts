import type { Lesson } from "@/content/schema";

export const randomness: Lesson = {
  id: "game-randomness",
  slug: "randomness",
  title: "Случайность и вероятности",
  summary: "Как бросать кубики в коде, выбирать добычу с весами и сделать удачу честной.",
  minutes: 50,
  tasks: [
    {
      id: "game-randomness-1",
      type: "code",
      language: "javascript",
      title: "Бросок кубика",
      prompt: `В коде удачу берут из функции \`random()\`, которая возвращает число от 0 (включительно) до 1 (не включая). Напишите
\`rollDie(sides, random)\`: она возвращает **целое число от 1 до \`sides\`**, где каждое значение равновероятно. Функцию \`random\`
передают аргументом (в игре — \`Math.random\`, в тестах — подставная).`,
      hints: [
        "Умножьте случайное число на количество граней и отбросьте дробную часть: `Math.floor(random() * sides)` даст число от 0 до `sides - 1`.",
        "Прибавьте единицу, чтобы получилось от 1 до `sides`.",
      ],
      starter: "function rollDie(sides, random) {\n  // Верните число от 1 до sides\n}\n",
      solution: `function rollDie(sides, random) {
  return Math.floor(random() * sides) + 1;
}
`,
      tests: [
        {
          name: "Самое малое случайное число — единица",
          code: "expect(rollDie(6, () => 0)).toBe(1);",
        },
        {
          name: "Почти единица — максимальная грань",
          code: "expect(rollDie(6, () => 0.999)).toBe(6); expect(rollDie(20, () => 0.9999)).toBe(20);",
        },
        { name: "Середина диапазона", code: "expect(rollDie(6, () => 0.5)).toBe(4);" },
        {
          name: "Все грани выпадают одинаково часто",
          code: "const counts = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 600; i++) { counts[rollDie(6, () => (i + 0.5) / 600) - 1] += 1; } expect(counts).toEqual([100, 100, 100, 100, 100, 100]);",
        },
      ],
    },
    {
      id: "game-randomness-2",
      type: "code",
      language: "javascript",
      title: "Таблица добычи",
      prompt: `Из сундука выпадают предметы разной редкости: обычные падают часто, редкие — редко. Каждому предмету задан **вес**.
Напишите \`weightedPick(items, random)\`: \`items\` — массив \`{ name, weight }\`, функция возвращает \`name\` выбранного предмета.
Шанс предмета — его вес, делённый на сумму всех весов. Алгоритм: найдите сумму весов, умножьте на него \`random()\`, а затем идите по предметам,
накапливая вес, и верните первый, чей накопленный вес **больше** этого числа.`,
      hints: [
        "Общий вес: `items.reduce((sum, item) => sum + item.weight, 0)`.",
        "Бросок: `const roll = random() * total;`. Затем `let passed = 0;` и для каждого предмета `passed += item.weight; if (roll < passed) return item.name;`.",
      ],
      starter: "function weightedPick(items, random) {\n  // Верните название предмета\n}\n",
      solution: `function weightedPick(items, random) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  const roll = random() * total;

  let passed = 0;
  for (const item of items) {
    passed += item.weight;
    if (roll < passed) return item.name;
  }

  return items[items.length - 1].name;
}
`,
      tests: [
        {
          name: "Границы между предметами",
          code: 'const loot = [{ name: "обычный", weight: 70 }, { name: "редкий", weight: 25 }, { name: "эпический", weight: 5 }]; expect(weightedPick(loot, () => 0)).toBe("обычный"); expect(weightedPick(loot, () => 0.69)).toBe("обычный"); expect(weightedPick(loot, () => 0.7)).toBe("редкий"); expect(weightedPick(loot, () => 0.94)).toBe("редкий"); expect(weightedPick(loot, () => 0.95)).toBe("эпический"); expect(weightedPick(loot, () => 0.999)).toBe("эпический");',
        },
        {
          name: "Частоты соответствуют весам",
          code: 'const loot = [{ name: "a", weight: 3 }, { name: "b", weight: 1 }]; const counts = { a: 0, b: 0 }; for (let i = 0; i < 400; i++) { counts[weightedPick(loot, () => (i + 0.5) / 400)] += 1; } expect(counts).toEqual({ a: 300, b: 100 });',
        },
        {
          name: "Вес не обязан быть целым или давать в сумме 100",
          code: 'expect(weightedPick([{ name: "x", weight: 0.5 }, { name: "y", weight: 0.5 }], () => 0.6)).toBe("y");',
        },
      ],
    },
    {
      id: "game-randomness-3",
      type: "code",
      language: "javascript",
      title: "Защита от невезения",
      prompt: `Ничто так не злит игрока, как долгое невезение: сто попыток подряд — и ничего. Поэтому дизайнеры добавляют «защиту от невезения»:
после определённого числа неудач шанс начинает расти. Напишите \`dropChance(failures, baseChance, pityStart, step)\` — шанс успеха
после \`failures\` неудач подряд:
- пока \`failures < pityStart\` — шанс равен \`baseChance\`;
- начиная с \`pityStart\` шанс растёт на \`step\` с каждой следующей неудачей: \`baseChance + (failures − pityStart + 1) × step\`;
- но не выше 1 (то есть 100%).`,
      hints: [
        "Сначала проверьте `if (failures < pityStart) return baseChance;`.",
        "Иначе посчитайте надбавку `(failures - pityStart + 1) * step` и ограничьте результат через `Math.min(1, …)`.",
      ],
      starter:
        "function dropChance(failures, baseChance, pityStart, step) {\n  // Верните шанс от 0 до 1\n}\n",
      solution: `function dropChance(failures, baseChance, pityStart, step) {
  if (failures < pityStart) return baseChance;

  return Math.min(1, baseChance + (failures - pityStart + 1) * step);
}
`,
      tests: [
        {
          name: "До порога шанс обычный",
          code: "expect(dropChance(0, 0.02, 50, 0.05)).toBeCloseTo(0.02, 10); expect(dropChance(49, 0.02, 50, 0.05)).toBeCloseTo(0.02, 10);",
        },
        {
          name: "С порога шанс начинает расти",
          code: "expect(dropChance(50, 0.02, 50, 0.05)).toBeCloseTo(0.07, 10); expect(dropChance(51, 0.02, 50, 0.05)).toBeCloseTo(0.12, 10); expect(dropChance(59, 0.02, 50, 0.05)).toBeCloseTo(0.52, 10);",
        },
        {
          name: "Шанс не превышает 100%",
          code: "expect(dropChance(69, 0.02, 50, 0.05)).toBe(1); expect(dropChance(500, 0.02, 50, 0.05)).toBe(1);",
        },
      ],
    },
    {
      id: "game-randomness-4",
      type: "code",
      language: "javascript",
      title: "Повторяемая случайность",
      prompt: `Иногда нужна «случайность», которую можно повторить: ежедневное задание у всех игроков одно и то же, запись игры воспроизводится, ошибку
легко найти. Для этого есть **генераторы с зерном** (*seed*): по одному и тому же числу-зерну они выдают одну и ту же последовательность.
Напишите \`createRng(seed)\` — линейный конгруэнтный генератор: он хранит состояние \`state = seed\`; при каждом вызове
вычисляет \`state = (state * 1664525 + 1013904223) % 4294967296\` и возвращает \`state / 4294967296\` (число от 0 до 1).
Возвращает функцию без аргументов.`,
      hints: [
        "Состояние хранится в переменной внутри `createRng`, а возвращаемая функция его обновляет (замыкание).",
        "Числа здесь достаточно малы для точного расчёта в `number`: умножение `state * 1664525` не превышает `2⁵³`.",
      ],
      starter: "function createRng(seed) {\n  // Верните функцию-генератор\n}\n",
      solution: `function createRng(seed) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;

    return state / 4294967296;
  };
}
`,
      tests: [
        {
          name: "Первое число совпадает с формулой",
          code: "const random = createRng(1); expect(random()).toBe(((1 * 1664525 + 1013904223) % 4294967296) / 4294967296);",
        },
        {
          name: "Одинаковое зерно — одинаковая последовательность",
          code: "const a = createRng(42); const b = createRng(42); const first = [a(), a(), a(), a()]; const second = [b(), b(), b(), b()]; expect(first).toEqual(second);",
        },
        {
          name: "Разные зёрна — разные последовательности",
          code: "expect(createRng(1)()).not.toBe(createRng(2)());",
        },
        {
          name: "Числа лежат в диапазоне от 0 до 1 и не повторяются подряд",
          code: "const random = createRng(7); let previous = -1; for (let i = 0; i < 1000; i++) { const value = random(); expect(value >= 0 && value < 1).toBe(true); expect(value).not.toBe(previous); previous = value; }",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Как получить случайное целое число от 1 до 6 из `Math.random()`?",
      options: [
        "`Math.floor(Math.random() * 6) + 1`",
        "`Math.random() * 6`",
        "`Math.round(Math.random() + 6)`",
        "`Math.floor(Math.random() * 7)`",
      ],
      correct: 0,
      explanation:
        "`Math.random() * 6` даёт число от 0 до почти 6, `Math.floor` отбрасывает дробную часть (0…5), а `+ 1` сдвигает диапазон на 1…6.",
    },
    {
      prompt:
        "Игрок бросил кубик пять раз подряд и каждый раз получил 6. Какой шанс шестёрки на шестой раз?",
      options: [
        "Такой же, как всегда: 1/6, у кубика нет памяти",
        "Меньше: «пора сменить число»",
        "Больше: «шестёрки идут полосой»",
        "Ноль",
      ],
      correct: 0,
      explanation:
        "Независимые события не помнят прошлого. Мысль «теперь точно выпадет другое» — ошибка игрока (gambler's fallacy), и многие верят в неё, поэтому дизайнеры считаются с таким восприятием.",
    },
    {
      prompt: "Что такое «защита от невезения» (pity timer)?",
      options: [
        "Механика, повышающая шанс награды после серии неудач, чтобы длинная полоса невезения не расстраивала игрока",
        "Кнопка отмены покупки",
        "Таймер, останавливающий игру",
        "Ускоренный режим игры",
      ],
      correct: 0,
      explanation:
        "Случайность честна «в среднем», но отдельному человеку серия неудач кажется несправедливой. Защита гарантирует награду не позже определённой попытки.",
    },
    {
      prompt: "Зачем нужен генератор случайных чисел с «зерном» (seed)?",
      options: [
        "Чтобы получать повторяемую «случайную» последовательность: для ежедневных заданий, записей и поиска ошибок",
        "Чтобы числа были более случайными",
        "Чтобы ускорить игру",
        "Чтобы хранить пароли",
      ],
      correct: 0,
      explanation:
        "Компьютер не может быть по-настоящему случайным: он считает по формуле. Это не недостаток, а возможность повторить розыгрыш, зная начальное число.",
    },
    {
      prompt:
        "Что считается честной практикой, если в игре есть платные «ящики» со случайной добычей?",
      options: [
        "Открыто показывать шансы выпадения и не давить на игрока, особенно на детей",
        "Скрывать шансы, чтобы покупали чаще",
        "Менять шансы незаметно для игрока",
        "Предлагать покупку сразу после проигрыша",
      ],
      correct: 0,
      explanation:
        "Платные случайные награды близки к азартным играм. Во многих странах за скрытые шансы или давление на несовершеннолетних уже вводят ограничения; этичный дизайнер идёт на шаг впереди закона.",
    },
  ],
};
