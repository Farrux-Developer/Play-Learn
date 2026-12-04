import type { Lesson } from "@/content/schema";

export const search: Lesson = {
  id: "backend-search",
  slug: "search",
  title: "Поиск: линейный и бинарный",
  summary:
    "Как найти значение в списке: перебором и делением пополам, и почему второй способ несравнимо быстрее.",
  minutes: 50,
  tasks: [
    {
      id: "backend-search-1",
      type: "code",
      language: "javascript",
      title: "Линейный поиск",
      prompt: `Напишите \`linearSearch(items, target)\`: пройдите по массиву слева направо и верните **индекс** первого элемента,
строго равного \`target\`. Если такого нет, верните \`-1\`.`,
      hints: [
        "Простой цикл по индексам: `for (let i = 0; i < items.length; i++)`.",
        "Нашли — сразу `return i`. Цикл закончился без находки — `return -1`.",
      ],
      starter: "function linearSearch(items, target) {\n  // Ваш код\n}\n",
      solution: `function linearSearch(items, target) {
  for (let i = 0; i < items.length; i++) {
    if (items[i] === target) return i;
  }

  return -1;
}
`,
      tests: [
        {
          name: "Находит элемент",
          code: 'expect(linearSearch(["кот", "пёс", "рыба"], "пёс")).toBe(1);',
        },
        { name: "Первое вхождение", code: "expect(linearSearch([5, 7, 7, 9], 7)).toBe(1);" },
        { name: "Нет такого — минус один", code: "expect(linearSearch([1, 2, 3], 10)).toBe(-1);" },
        { name: "Пустой массив", code: "expect(linearSearch([], 1)).toBe(-1);" },
      ],
    },
    {
      id: "backend-search-2",
      type: "code",
      language: "javascript",
      title: "Бинарный поиск",
      prompt: `Массив \`sorted\` **уже отсортирован** по возрастанию. Напишите \`binarySearch(sorted, target)\`: он возвращает индекс
\`target\` или \`-1\`. На каждом шаге смотрите на средний элемент диапазона и отбрасывайте половину, где искомого быть не может.
Для тысячи элементов тест допускает не больше 50 обращений к массиву.`,
      hints: [
        "Границы диапазона: `let low = 0; let high = sorted.length - 1;`. Пока `low <= high`, ищем.",
        "Середина: `const middle = Math.floor((low + high) / 2);`. Если `sorted[middle] < target`, искомое справа: `low = middle + 1`. Если больше — слева: `high = middle - 1`.",
        "Если середина равна искомому, верните `middle`.",
      ],
      starter: "function binarySearch(sorted, target) {\n  // Ваш код\n}\n",
      solution: `function binarySearch(sorted, target) {
  let low = 0;
  let high = sorted.length - 1;

  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    const value = sorted[middle];
    if (value === target) return middle;
    if (value < target) low = middle + 1;
    else high = middle - 1;
  }

  return -1;
}
`,
      tests: [
        { name: "Находит в середине", code: "expect(binarySearch([1, 3, 5, 7, 9], 5)).toBe(2);" },
        {
          name: "Находит первый и последний",
          code: "expect(binarySearch([1, 3, 5, 7, 9], 1)).toBe(0); expect(binarySearch([1, 3, 5, 7, 9], 9)).toBe(4);",
        },
        {
          name: "Нет такого элемента",
          code: "expect(binarySearch([1, 3, 5, 7, 9], 4)).toBe(-1); expect(binarySearch([], 4)).toBe(-1);",
        },
        {
          name: "Не просматривает весь массив: около десяти шагов на тысячу элементов",
          code: "const data = Array.from({ length: 1000 }, (_, i) => i * 2); let reads = 0; const watched = new Proxy(data, { get(target, key, receiver) { reads += 1; return Reflect.get(target, key, receiver); } }); expect(binarySearch(watched, 998)).toBe(499); expect(binarySearch(watched, 999)).toBe(-1); expect(reads, 'Слишком много обращений: делите диапазон пополам').toBeLessThan(100);",
        },
      ],
    },
    {
      id: "backend-search-3",
      type: "code",
      language: "javascript",
      title: "Куда вставить число",
      prompt: `Часто нужно не просто найти значение, а узнать, **с какого места** оно начинается или куда его вставить, чтобы массив
остался отсортированным. Напишите \`lowerBound(sorted, target)\`: индекс **первого** элемента, который не меньше
\`target\`. Если все элементы меньше, верните длину массива. Алгоритм такой же, как у бинарного поиска.`,
      hints: [
        "Начните с `low = 0`, `high = sorted.length` (граница **не включена**) и повторяйте, пока `low < high`.",
        "Если `sorted[middle] < target`, ответ правее: `low = middle + 1`; иначе середина может быть ответом: `high = middle`.",
        "Когда цикл закончится, `low` — искомый индекс.",
      ],
      starter: "function lowerBound(sorted, target) {\n  // Ваш код\n}\n",
      solution: `function lowerBound(sorted, target) {
  let low = 0;
  let high = sorted.length;

  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (sorted[middle] < target) low = middle + 1;
    else high = middle;
  }

  return low;
}
`,
      tests: [
        {
          name: "Начало повторяющихся значений",
          code: "expect(lowerBound([1, 2, 2, 2, 5], 2)).toBe(1);",
        },
        {
          name: "Значения нет: место для вставки",
          code: "expect(lowerBound([1, 2, 2, 2, 5], 3)).toBe(4);",
        },
        { name: "Меньше всех — в начало", code: "expect(lowerBound([10, 20, 30], 5)).toBe(0);" },
        { name: "Больше всех — в конец", code: "expect(lowerBound([10, 20, 30], 99)).toBe(3);" },
        { name: "Пустой массив", code: "expect(lowerBound([], 1)).toBe(0);" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Какая сложность у линейного поиска в худшем случае?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n²)"],
      correct: 2,
      explanation:
        "Если искомого нет или оно стоит последним, придётся просмотреть все n элементов.",
    },
    {
      prompt: "Что обязательно нужно для бинарного поиска?",
      options: [
        "Чтобы данные были отсортированы",
        "Чтобы в данных не было повторов",
        "Чтобы данных было меньше тысячи",
        "Чтобы все значения были числами",
      ],
      correct: 0,
      explanation:
        "Метод основан на том, что по среднему элементу можно понять, в какой половине искать. Для неупорядоченных данных это не сработает.",
    },
    {
      prompt:
        "Сколько примерно шагов потребует бинарный поиск в отсортированном списке из миллиона элементов?",
      options: ["Около 20", "Около 1000", "Около 500 000", "Миллион"],
      correct: 0,
      explanation:
        "Каждый шаг отбрасывает половину: миллион → 500 тысяч → 250 тысяч… Всего около двадцати делений (2²⁰ ≈ миллион). Это и есть O(log n).",
    },
    {
      prompt: "Что вернёт бинарный поиск, если искомого значения в массиве нет?",
      options: ["`-1`, как принято в таких функциях", "Случайный индекс", "`0`", "Он зациклится"],
      correct: 0,
      explanation:
        "Значение `-1` — общепринятый признак «не найдено»: настоящих индексов отрицательных не бывает.",
    },
    {
      prompt: "Когда выгоднее использовать линейный поиск, а не бинарный?",
      options: [
        "Когда данных мало или они не отсортированы и вы ищете один раз",
        "Когда данных миллиарды",
        "Когда данные отсортированы и поиск повторяется часто",
        "Никогда",
      ],
      correct: 0,
      explanation:
        "Сортировка стоит O(n log n). Если искать нужно один раз, дешевле просто пройтись по списку. А если поиск повторяется тысячи раз, сортировка один раз окупится.",
    },
  ],
};
