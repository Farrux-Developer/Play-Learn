import type { Lesson } from "@/content/schema";

export const complexity: Lesson = {
  id: "backend-complexity",
  slug: "complexity",
  title: "Алгоритмы и их скорость",
  summary: "Что такое алгоритм и как оценить, насколько он быстр, не запуская его с секундомером.",
  minutes: 50,
  tasks: [
    {
      id: "backend-complexity-1",
      type: "code",
      language: "javascript",
      title: "Есть ли повторы",
      prompt: `Напишите \`hasDuplicates(items)\`: она возвращает \`true\`, если в массиве есть хотя бы два одинаковых значения.

Условие: решение должно быть **быстрым**. Сравнивать каждый элемент со всеми остальными двойным циклом нельзя — на
большом массиве это займёт вечность. Запоминайте уже виденные значения в множестве \`Set\`: проверка «есть ли значение»
в нём почти мгновенна. Тест подсчитает, сколько раз вы обращались к массиву.`,
      hints: [
        "Заведите `const seen = new Set();` и пройдите по массиву один раз.",
        "Для каждого значения: если оно уже в `seen`, верните `true`; иначе добавьте его командой `seen.add(value)`.",
        "Если цикл закончился без находки, верните `false`.",
      ],
      starter: "function hasDuplicates(items) {\n  // Ваш код\n}\n",
      solution: `function hasDuplicates(items) {
  const seen = new Set();
  for (const value of items) {
    if (seen.has(value)) return true;
    seen.add(value);
  }

  return false;
}
`,
      tests: [
        {
          name: "Находит повтор",
          code: "expect(hasDuplicates([4, 8, 15, 16, 23, 4])).toBe(true);",
        },
        { name: "Без повторов — false", code: "expect(hasDuplicates([1, 2, 3])).toBe(false);" },
        { name: "Пустой массив — false", code: "expect(hasDuplicates([])).toBe(false);" },
        {
          name: "Работает за один проход: на тысяче чисел — не больше десяти обращений на число",
          code: "const data = Array.from({ length: 1000 }, (_, i) => i); let reads = 0; const watched = new Proxy(data, { get(target, key, receiver) { reads += 1; return Reflect.get(target, key, receiver); } }); expect(hasDuplicates(watched)).toBe(false); expect(reads, 'Слишком много обращений к массиву: ищите решение за один проход').toBeLessThan(10000);",
        },
      ],
    },
    {
      id: "backend-complexity-2",
      type: "code",
      language: "javascript",
      title: "Пара с нужной суммой",
      prompt: `Напишите \`twoSum(numbers, target)\`: найдите две **разные позиции** \`i < j\`, для которых
\`numbers[i] + numbers[j] === target\`, и верните \`[i, j]\`. Если такой пары нет, верните \`null\`.

Снова нужен быстрый способ: идите по массиву один раз и запоминайте в \`Map\`, **на какой позиции** встретилось каждое число.
Для текущего числа \`x\` нужное парное — это \`target - x\`: посмотрите, видели ли вы его раньше.`,
      hints: [
        "Заведите `const positions = new Map();`.",
        "На позиции `i`: `const need = target - numbers[i];` — если `positions.has(need)`, верните `[positions.get(need), i]`.",
        "Иначе запомните текущее число: `positions.set(numbers[i], i)`.",
      ],
      starter: "function twoSum(numbers, target) {\n  // Ваш код\n}\n",
      solution: `function twoSum(numbers, target) {
  const positions = new Map();
  for (let i = 0; i < numbers.length; i++) {
    const need = target - numbers[i];
    if (positions.has(need)) return [positions.get(need), i];
    positions.set(numbers[i], i);
  }

  return null;
}
`,
      tests: [
        { name: "Классический пример", code: "expect(twoSum([2, 7, 11, 15], 9)).toEqual([0, 1]);" },
        { name: "Пара в середине", code: "expect(twoSum([3, 2, 4], 6)).toEqual([1, 2]);" },
        { name: "Одинаковые числа", code: "expect(twoSum([3, 3], 6)).toEqual([0, 1]);" },
        { name: "Пары нет — null", code: "expect(twoSum([1, 2, 3], 100)).toBeNull();" },
        {
          name: "Работает за один проход",
          code: "const data = Array.from({ length: 1000 }, (_, i) => i * 2); let reads = 0; const watched = new Proxy(data, { get(target, key, receiver) { reads += 1; return Reflect.get(target, key, receiver); } }); expect(twoSum(watched, 1)).toBeNull(); expect(reads, 'Слишком много обращений к массиву').toBeLessThan(10000);",
        },
      ],
    },
    {
      id: "backend-complexity-3",
      type: "order",
      title: "От быстрого к медленному",
      prompt:
        "Расположите классы сложности по росту времени работы: сначала самый быстрый, в конце самый медленный.",
      items: [
        "O(1) — константная",
        "O(log n) — логарифмическая",
        "O(n) — линейная",
        "O(n log n) — линеарифмическая",
        "O(n²) — квадратичная",
        "O(2ⁿ) — экспоненциальная",
      ],
      explanation:
        "С ростом n время O(1) не меняется, O(log n) растёт чуть-чуть, O(n) — пропорционально, O(n log n) — чуть быстрее линейного, O(n²) — взрывным образом, а O(2ⁿ) делает задачу нерешаемой уже при n около 50.",
    },
    {
      id: "backend-complexity-4",
      type: "number",
      title: "Сколько раз выполнится тело",
      prompt: `Сколько раз будет вызвана функция \`compare\` в таком коде?

\`\`\`
for (let i = 0; i < 100; i++) {
  for (let j = 0; j < 100; j++) {
    compare(i, j);
  }
}
\`\`\``,
      answer: 10000,
      explanation:
        "Внешний цикл делает 100 шагов, и на каждом внутренний делает ещё 100: итого 100 × 100 = 10 000. Это O(n²): при n = 1000 будет уже миллион.",
    },
  ],
  quiz: [
    {
      prompt: "Что такое алгоритм?",
      options: [
        "Чёткая последовательность шагов, решающая задачу",
        "Название языка программирования",
        "Файл с исходным кодом",
        "Скорость интернета",
      ],
      correct: 0,
      explanation:
        "Рецепт борща — тоже алгоритм: однозначные шаги, приводящие к результату. Один и тот же результат можно получить разными алгоритмами, и они различаются скоростью.",
    },
    {
      prompt: "Почему скорость алгоритма принято описывать не секундами, а ростом числа шагов?",
      options: [
        "Секунды зависят от компьютера, а рост числа шагов с ростом данных — свойство самого алгоритма",
        "Секунды нельзя измерить",
        "Компьютеры всегда работают одинаково",
        "Так короче записывать",
      ],
      correct: 0,
      explanation:
        "На быстром компьютере любой алгоритм работает быстрее. Но если алгоритму с ростом данных требуется квадратно больше шагов, никакой компьютер не спасёт.",
    },
    {
      prompt: "Что означает запись O(n)?",
      options: [
        "Время работы растёт пропорционально размеру данных",
        "Алгоритм выполняется за n секунд",
        "У алгоритма n шагов ровно",
        "Алгоритм использует n переменных",
      ],
      correct: 0,
      explanation:
        "Если данных вдвое больше, шагов тоже примерно вдвое больше. Точные константы (2n или 3n) в O-нотации отбрасывают: важен характер роста.",
    },
    {
      prompt:
        "Какая сложность у такого кода?\n```\nfor (const a of items) {\n  for (const b of items) {\n    check(a, b);\n  }\n}\n```",
      options: ["O(1)", "O(n)", "O(n²)", "O(log n)"],
      correct: 2,
      explanation:
        "Вложенные циклы по одним и тем же данным дают n × n шагов. Для миллиона элементов это уже триллион проверок.",
    },
    {
      prompt: "Как ускорить поиск повторов в массиве с O(n²) до O(n)?",
      options: [
        "Запоминать виденные значения в Set или Map и проверять по ним",
        "Заменить `for` на `while`",
        "Сделать массив короче",
        "Использовать больше переменных",
      ],
      correct: 0,
      explanation:
        "Множество проверяет «есть ли значение» почти мгновенно, поэтому двойной цикл не нужен. Часто скорость покупают памятью: хранение виденных значений — расходы памяти ради времени.",
    },
  ],
};
