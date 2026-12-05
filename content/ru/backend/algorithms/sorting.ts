import type { Lesson } from "@/content/schema";

const mergeCode = `function merge(left, right) {
  const result = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) result.push(left[i++]);
    else result.push(right[j++]);
  }

  return [...result, ...left.slice(i), ...right.slice(j)];
}
`;

export const sorting: Lesson = {
  id: "backend-sorting",
  slug: "sorting",
  title: "Сортировка",
  summary:
    "Как упорядочить данные: медленный пузырёк, быстрое слияние и встроенная сортировка с компаратором.",
  minutes: 55,
  tasks: [
    {
      id: "backend-sorting-1",
      type: "code",
      language: "javascript",
      title: "Сортировка пузырьком",
      prompt: `Напишите \`bubbleSort(items)\`: она возвращает **новый** массив чисел по возрастанию, не изменяя исходный.
Идея: проходите по массиву, сравнивая соседей, и меняйте их местами, если левый больше правого. После каждого прохода
самое большое число «всплывает» в конец. Повторяйте, пока обмены происходят.`,
      hints: [
        "Сначала скопируйте массив: `const result = [...items];`, и работайте с копией.",
        "Обмен соседей: `[result[i], result[i + 1]] = [result[i + 1], result[i]];`.",
        "Заведите `let swapped = true;` и повторяйте внешний цикл, пока `swapped` истинно: перед проходом ставьте `false`, при обмене — `true`.",
      ],
      starter: "function bubbleSort(items) {\n  // Верните новый отсортированный массив\n}\n",
      solution: `function bubbleSort(items) {
  const result = [...items];
  let swapped = true;

  while (swapped) {
    swapped = false;
    for (let i = 0; i < result.length - 1; i++) {
      if (result[i] > result[i + 1]) {
        [result[i], result[i + 1]] = [result[i + 1], result[i]];
        swapped = true;
      }
    }
  }

  return result;
}
`,
      tests: [
        {
          name: "Сортирует по возрастанию",
          code: "expect(bubbleSort([5, 2, 9, 1, 5, 6])).toEqual([1, 2, 5, 5, 6, 9]);",
        },
        {
          name: "Уже отсортированный массив не меняется",
          code: "expect(bubbleSort([1, 2, 3])).toEqual([1, 2, 3]);",
        },
        {
          name: "Пустой и одноэлементный массивы",
          code: "expect(bubbleSort([])).toEqual([]); expect(bubbleSort([7])).toEqual([7]);",
        },
        {
          name: "Исходный массив не изменяется",
          code: "const data = [3, 1, 2]; bubbleSort(data); expect(data).toEqual([3, 1, 2]);",
        },
      ],
    },
    {
      id: "backend-sorting-2",
      type: "code",
      language: "javascript",
      title: "Слияние двух отсортированных списков",
      prompt: `Быстрые сортировки опираются на простую операцию: слить два **уже отсортированных** массива в один отсортированный.
Напишите \`merge(left, right)\`: заведите по указателю на каждый массив, на каждом шаге берите меньший из двух текущих
элементов и сдвигайте соответствующий указатель; когда один массив закончится, допишите остаток другого.
При равенстве берите элемент из \`left\`.`,
      hints: [
        "Указатели: `let i = 0; let j = 0;`. Цикл идёт, пока оба меньше длины своих массивов.",
        "Остатки: `left.slice(i)` и `right.slice(j)` — один из них будет пустым.",
      ],
      starter: "function merge(left, right) {\n  // Верните новый отсортированный массив\n}\n",
      solution: mergeCode,
      tests: [
        {
          name: "Чередующиеся значения",
          code: "expect(merge([1, 4, 7], [2, 3, 9])).toEqual([1, 2, 3, 4, 7, 9]);",
        },
        {
          name: "Один из списков пуст",
          code: "expect(merge([], [1, 2])).toEqual([1, 2]); expect(merge([5], [])).toEqual([5]);",
        },
        {
          name: "Повторяющиеся значения",
          code: "expect(merge([1, 2, 2], [2, 3])).toEqual([1, 2, 2, 2, 3]);",
        },
        {
          name: "Исходные массивы не меняются",
          code: "const a = [1, 3]; const b = [2]; merge(a, b); expect(a).toEqual([1, 3]); expect(b).toEqual([2]);",
        },
      ],
    },
    {
      id: "backend-sorting-3",
      type: "code",
      language: "javascript",
      title: "Сортировка слиянием",
      prompt: `Функция \`merge\` готова. Напишите \`mergeSort(items)\`: если элементов не больше одного, верните копию массива;
иначе **разделите** массив пополам, **отсортируйте** каждую половину этой же функцией (рекурсия), а результаты
**слейте** через \`merge\`. Сложность — O(n log n): разделений около log n, а слияние на каждом уровне стоит O(n).`,
      hints: [
        "Середина: `const middle = Math.floor(items.length / 2);`, половины: `items.slice(0, middle)` и `items.slice(middle)`.",
        "Базовый случай (когда рекурсия останавливается): массив из 0 или 1 элемента уже отсортирован.",
      ],
      starter: `${mergeCode}
function mergeSort(items) {
  // Верните новый отсортированный массив
}
`,
      solution: `${mergeCode}
function mergeSort(items) {
  if (items.length <= 1) return [...items];

  const middle = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, middle));
  const right = mergeSort(items.slice(middle));

  return merge(left, right);
}
`,
      tests: [
        {
          name: "Сортирует небольшой массив",
          code: "expect(mergeSort([8, 3, 5, 1, 9, 2])).toEqual([1, 2, 3, 5, 8, 9]);",
        },
        {
          name: "Пустой и одноэлементный массивы",
          code: "expect(mergeSort([])).toEqual([]); expect(mergeSort([4])).toEqual([4]);",
        },
        {
          name: "Справляется с тысячей чисел и совпадает со встроенной сортировкой",
          code: "let seed = 7; const data = Array.from({ length: 1000 }, () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % 500; }); expect(mergeSort(data)).toEqual([...data].sort((a, b) => a - b));",
        },
        {
          name: "Исходный массив не изменяется",
          code: "const data = [3, 1, 2]; mergeSort(data); expect(data).toEqual([3, 1, 2]);",
        },
      ],
    },
    {
      id: "backend-sorting-4",
      type: "code",
      language: "javascript",
      title: "Сортировка людей",
      prompt: `В реальных программах сортируют не числа, а записи. Напишите \`sortPeople(people)\`: из массива объектов
\`{ name, age }\` верните **новый** массив, упорядоченный по возрасту от младших к старшим, а людей одного возраста —
по имени в алфавитном порядке. Используйте встроенный метод \`sort\` с функцией сравнения.`,
      hints: [
        "Функция сравнения получает два элемента и возвращает отрицательное число, ноль или положительное: `(a, b) => a.age - b.age`.",
        "Если возраст одинаковый (разность 0), сравните имена: `a.name.localeCompare(b.name)`. Объединить можно через `||`.",
        "Метод `sort` изменяет массив на месте, поэтому сначала сделайте копию: `[...people]`.",
      ],
      starter: "function sortPeople(people) {\n  // Верните новый отсортированный массив\n}\n",
      solution: `function sortPeople(people) {
  return [...people].sort((a, b) => a.age - b.age || a.name.localeCompare(b.name));
}
`,
      tests: [
        {
          name: "Сначала по возрасту, затем по имени",
          code: 'const people = [{ name: "Вера", age: 30 }, { name: "Анна", age: 25 }, { name: "Борис", age: 30 }, { name: "Глеб", age: 20 }]; expect(sortPeople(people).map((p) => p.name)).toEqual(["Глеб", "Анна", "Борис", "Вера"]);',
        },
        {
          name: "Исходный массив не меняется",
          code: 'const people = [{ name: "Б", age: 2 }, { name: "А", age: 1 }]; sortPeople(people); expect(people[0].name).toBe("Б");',
        },
        { name: "Пустой массив", code: "expect(sortPeople([])).toEqual([]);" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Какая сложность у сортировки пузырьком в худшем случае?",
      options: ["O(n)", "O(n log n)", "O(n²)", "O(log n)"],
      correct: 2,
      explanation:
        "Для каждого из n элементов может понадобиться почти n сравнений. Поэтому пузырёк годится для учебы и крошечных массивов, но не для больших данных.",
    },
    {
      prompt: "Что делает слияние (merge) двух отсортированных массивов?",
      options: [
        "Берёт меньший из двух текущих элементов, пока не закончит оба массива",
        "Сортирует массив заново с нуля",
        "Удаляет повторы",
        "Меняет массивы местами",
      ],
      correct: 0,
      explanation:
        "Благодаря тому что оба списка упорядочены, достаточно сравнивать только их «головы». Слияние занимает O(n) шагов.",
    },
    {
      prompt: "Почему сортировка слиянием работает за O(n log n)?",
      options: [
        "Массив делят пополам около log n раз, а на каждом уровне слияния обрабатывают n элементов",
        "Потому что она использует Set",
        "Потому что она не сравнивает элементы",
        "Потому что она работает только с числами",
      ],
      correct: 0,
      explanation:
        "Это та же логика, что и у бинарного поиска (деление пополам), помноженная на линейную работу при слиянии.",
    },
    {
      prompt: "Что произойдёт при `[10, 9, 1].sort()` без функции сравнения?",
      options: [
        "Получится `[1, 10, 9]`: числа сравниваются как строки",
        "Получится `[1, 9, 10]`",
        "Получится `[10, 9, 1]`",
        "Будет ошибка",
      ],
      correct: 0,
      explanation:
        "По умолчанию `sort` приводит значения к строкам и сравнивает по алфавиту, а «10» меньше «9», потому что «1» меньше «9». Для чисел всегда передавайте `(a, b) => a - b`.",
    },
    {
      prompt: "Что значит «устойчивая» сортировка?",
      options: [
        "Элементы с равными ключами сохраняют прежний относительный порядок",
        "Сортировка никогда не падает с ошибкой",
        "Сортировка не использует память",
        "Сортировка всегда одинаково быстра",
      ],
      correct: 0,
      explanation:
        "Это важно при сортировке по нескольким признакам: сначала по имени, потом (устойчиво) по возрасту — люди одного возраста останутся упорядоченными по имени. Встроенная `sort` в современных браузерах устойчива.",
    },
  ],
};
