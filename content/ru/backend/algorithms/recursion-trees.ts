import type { Lesson } from "@/content/schema";

export const recursionTrees: Lesson = {
  id: "backend-recursion-trees",
  slug: "recursion-trees",
  title: "Рекурсия, деревья и графы",
  summary:
    "Как функция вызывает сама себя, как устроены деревья и сети связей и как найти кратчайший путь.",
  minutes: 60,
  tasks: [
    {
      id: "backend-recursion-trees-1",
      type: "code",
      language: "javascript",
      title: "Факториал",
      prompt: `Факториал числа \`n\` (запись \`n!\`) — произведение всех целых чисел от 1 до \`n\`: \`5! = 5 · 4 · 3 · 2 · 1 = 120\`.
Считается он удобно **рекурсивно**: \`n! = n · (n − 1)!\`, а \`0! = 1\` и \`1! = 1\`. Напишите \`factorial(n)\` без циклов:
функция должна вызывать саму себя.`,
      hints: [
        "Сначала напишите **базовый случай**, при котором рекурсия останавливается: `if (n <= 1) return 1;`.",
        "Затем **шаг рекурсии**: `return n * factorial(n - 1);`.",
      ],
      starter: "function factorial(n) {\n  // Ваш код\n}\n",
      solution: `function factorial(n) {
  if (n <= 1) return 1;

  return n * factorial(n - 1);
}
`,
      tests: [
        { name: "5! = 120", code: "expect(factorial(5)).toBe(120);" },
        {
          name: "0! и 1! равны 1",
          code: "expect(factorial(0)).toBe(1); expect(factorial(1)).toBe(1);",
        },
        { name: "10! = 3 628 800", code: "expect(factorial(10)).toBe(3628800);" },
      ],
    },
    {
      id: "backend-recursion-trees-2",
      type: "code",
      language: "javascript",
      title: "Разворачиваем вложенные списки",
      prompt: `Напишите \`flatten(nested)\`: она превращает массив с любой глубиной вложенности в плоский. Например,
\`flatten([1, [2, [3, [4]], 5]])\` даёт \`[1, 2, 3, 4, 5]\`. Готовыми методами \`flat\` и \`flat(Infinity)\` пользоваться нельзя:
решите рекурсией — если элемент сам является массивом, разверните его той же функцией.`,
      hints: [
        "Проверить, массив ли элемент: `Array.isArray(item)`.",
        "Накапливайте результат в массиве: для вложенного элемента добавляйте `...flatten(item)`, для обычного — сам элемент.",
      ],
      starter: "function flatten(nested) {\n  // Ваш код\n}\n",
      solution: `function flatten(nested) {
  const result = [];
  for (const item of nested) {
    if (Array.isArray(item)) result.push(...flatten(item));
    else result.push(item);
  }

  return result;
}
`,
      tests: [
        {
          name: "Разворачивает любую глубину",
          code: "expect(flatten([1, [2, [3, [4]], 5]])).toEqual([1, 2, 3, 4, 5]);",
        },
        {
          name: "Плоский массив не меняется",
          code: "expect(flatten([1, 2, 3])).toEqual([1, 2, 3]);",
        },
        {
          name: "Пустые вложенные массивы исчезают",
          code: "expect(flatten([[], [[]], 7])).toEqual([7]);",
        },
        {
          name: "Строки не разбиваются на буквы",
          code: 'expect(flatten(["ab", ["cd"]])).toEqual(["ab", "cd"]);',
        },
      ],
    },
    {
      id: "backend-recursion-trees-3",
      type: "code",
      language: "javascript",
      title: "Дерево: глубина и сумма",
      prompt: `Бинарное дерево — это узлы вида \`{ value, left, right }\`, где \`left\` и \`right\` — такие же узлы или \`null\` (нет ветки).
Напишите две рекурсивные функции:
- \`treeDepth(node)\` — глубина дерева: сколько узлов на самом длинном пути от корня вниз (у пустого дерева \`null\` — 0);
- \`sumTree(node)\` — сумма всех значений \`value\` в дереве (у пустого — 0).`,
      hints: [
        "Базовый случай для обеих: `if (node === null) return 0;`.",
        "Глубина — это 1 плюс большая из глубин левой и правой веток: `1 + Math.max(treeDepth(node.left), treeDepth(node.right))`.",
        "Сумма — значение узла плюс суммы обеих веток.",
      ],
      starter:
        "function treeDepth(node) {\n  // Ваш код\n}\n\nfunction sumTree(node) {\n  // Ваш код\n}\n",
      solution: `function treeDepth(node) {
  if (node === null) return 0;

  return 1 + Math.max(treeDepth(node.left), treeDepth(node.right));
}

function sumTree(node) {
  if (node === null) return 0;

  return node.value + sumTree(node.left) + sumTree(node.right);
}
`,
      tests: [
        {
          name: "Глубина и сумма дерева из пяти узлов",
          code: "const tree = { value: 1, left: { value: 2, left: { value: 4, left: null, right: null }, right: null }, right: { value: 3, left: null, right: { value: 5, left: null, right: null } } }; expect(treeDepth(tree)).toBe(3); expect(sumTree(tree)).toBe(15);",
        },
        {
          name: "Одиночный узел",
          code: "const leaf = { value: 7, left: null, right: null }; expect(treeDepth(leaf)).toBe(1); expect(sumTree(leaf)).toBe(7);",
        },
        {
          name: "Пустое дерево",
          code: "expect(treeDepth(null)).toBe(0); expect(sumTree(null)).toBe(0);",
        },
      ],
    },
    {
      id: "backend-recursion-trees-4",
      type: "code",
      language: "javascript",
      title: "Кратчайший путь в сети",
      prompt: `Граф описывает связи: ключи — узлы, а значения — массивы соседей. Например,
\`{ A: ["B", "C"], B: ["D"], C: ["D"], D: [] }\`. Напишите \`shortestPath(graph, from, to)\`: верните **наименьшее число рёбер**
между узлами \`from\` и \`to\`, а если пути нет — \`-1\`. Используйте обход **в ширину**: очередь из пар «узел и расстояние»
и множество уже посещённых узлов.`,
      hints: [
        "Очередь — обычный массив: берите первый элемент методом `shift()`, добавляйте в конец `push`.",
        "Начните с `queue = [[from, 0]]` и `visited = new Set([from])`.",
        "Для каждого соседа, которого ещё не посещали, добавьте его в `visited` и в очередь с расстоянием на 1 больше.",
      ],
      starter: "function shortestPath(graph, from, to) {\n  // Верните число рёбер или -1\n}\n",
      solution: `function shortestPath(graph, from, to) {
  const queue = [[from, 0]];
  const visited = new Set([from]);

  while (queue.length > 0) {
    const [node, distance] = queue.shift();
    if (node === to) return distance;

    for (const neighbour of graph[node] ?? []) {
      if (!visited.has(neighbour)) {
        visited.add(neighbour);
        queue.push([neighbour, distance + 1]);
      }
    }
  }

  return -1;
}
`,
      tests: [
        {
          name: "Путь через промежуточный узел",
          code: 'const graph = { A: ["B", "C"], B: ["D"], C: ["D"], D: [] }; expect(shortestPath(graph, "A", "D")).toBe(2);',
        },
        {
          name: "Выбирает самый короткий из нескольких путей",
          code: 'const graph = { A: ["B", "E"], B: ["C"], C: ["D"], D: [], E: ["D"] }; expect(shortestPath(graph, "A", "D")).toBe(2);',
        },
        {
          name: "Путь до самого себя — 0",
          code: 'expect(shortestPath({ A: ["B"], B: [] }, "A", "A")).toBe(0);',
        },
        {
          name: "Пути нет — минус один",
          code: 'expect(shortestPath({ A: ["B"], B: [], C: [] }, "A", "C")).toBe(-1);',
        },
        {
          name: "Циклы не зацикливают поиск",
          code: 'const graph = { A: ["B"], B: ["A", "C"], C: ["A"] }; expect(shortestPath(graph, "A", "C")).toBe(2); expect(shortestPath(graph, "C", "X")).toBe(-1);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что такое рекурсия?",
      options: [
        "Приём, когда функция решает задачу, вызывая саму себя для более простой её части",
        "Особый вид цикла `for`",
        "Ошибка, при которой программа зависает",
        "Способ хранить данные в дереве",
      ],
      correct: 0,
      explanation:
        "Рекурсия сводит задачу к такой же, но меньшей: факториал n выражается через факториал n − 1, пока не дойдём до самого простого случая.",
    },
    {
      prompt: "Что обязательно должно быть в любой рекурсивной функции?",
      options: [
        "Базовый случай, при котором функция перестаёт вызывать саму себя",
        "Цикл `while`",
        "Глобальная переменная",
        "Второй параметр",
      ],
      correct: 0,
      explanation:
        "Без базового случая вызовы продолжаются бесконечно, пока не закончится память стека вызовов (ошибка «переполнение стека»).",
    },
    {
      prompt: "Чем дерево отличается от списка?",
      options: [
        "У узла могут быть несколько потомков, и данные ветвятся",
        "В дереве нельзя хранить числа",
        "Дерево всегда отсортировано",
        "В дереве нет корня",
      ],
      correct: 0,
      explanation:
        "Дерево — это иерархия: файловая система, структура HTML-страницы, оглавление. Рекурсия идеально подходит для обхода деревьев.",
    },
    {
      prompt: "Какая структура данных используется для обхода графа в ширину?",
      options: ["Очередь", "Стек", "Хеш-таблица вместо графа", "Сортированный массив"],
      correct: 0,
      explanation:
        "Очередь обрабатывает узлы в порядке поступления, поэтому ближайшие соседи обходятся раньше дальних. Для обхода в глубину берут стек (или рекурсию).",
    },
    {
      prompt: "Зачем при обходе графа хранят множество посещённых узлов?",
      options: [
        "Чтобы не ходить по кругу бесконечно и не обрабатывать узел дважды",
        "Чтобы сортировать узлы",
        "Чтобы уменьшить расстояния",
        "Чтобы посчитать количество рёбер",
      ],
      correct: 0,
      explanation:
        "В графах бывают циклы (A → B → A). Без отметки о посещённых узлах обход ходил бы по кругу вечно.",
    },
  ],
};
