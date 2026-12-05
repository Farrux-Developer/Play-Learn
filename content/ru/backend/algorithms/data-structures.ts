import type { Lesson } from "@/content/schema";

const stackCode = `class Stack {
  #items = [];

  push(value) {
    this.#items.push(value);
  }

  pop() {
    return this.#items.pop();
  }

  peek() {
    return this.#items[this.#items.length - 1];
  }

  get size() {
    return this.#items.length;
  }
}
`;

export const dataStructures: Lesson = {
  id: "backend-data-structures",
  slug: "data-structures",
  title: "Стек, очередь и хеш-таблица",
  summary:
    "Три структуры, которые встречаются в каждом серверном приложении, и задачи, ради которых их придумали.",
  minutes: 55,
  tasks: [
    {
      id: "backend-data-structures-1",
      type: "code",
      language: "javascript",
      title: "Стек своими руками",
      prompt: `**Стек** работает по принципу «последним пришёл — первым вышел», как стопка тарелок. Напишите класс \`Stack\` с методами:
- \`push(value)\` — положить значение сверху;
- \`pop()\` — снять и вернуть верхнее значение (для пустого стека — \`undefined\`);
- \`peek()\` — вернуть верхнее значение, не снимая (для пустого — \`undefined\`);
- и свойство \`size\` — сколько значений в стеке.

Хранить значения можно в обычном массиве внутри класса.`,
      hints: [
        "В конструкторе или как поле класса заведите массив: `#items = [];` (решётка делает поле приватным).",
        "У массива уже есть нужные методы: `push` и `pop` работают с концом массива.",
        "Свойство `size` объявляют как геттер: `get size() { return … }`.",
      ],
      starter: "class Stack {\n  // Ваш код\n}\n",
      solution: stackCode,
      tests: [
        {
          name: "Последним пришёл — первым вышел",
          code: "const stack = new Stack(); stack.push(1); stack.push(2); stack.push(3); expect(stack.pop()).toBe(3); expect(stack.pop()).toBe(2); expect(stack.pop()).toBe(1);",
        },
        {
          name: "peek показывает верх, не снимая",
          code: "const stack = new Stack(); stack.push('a'); stack.push('b'); expect(stack.peek()).toBe('b'); expect(stack.size).toBe(2);",
        },
        {
          name: "Пустой стек: pop и peek дают undefined, size равен нулю",
          code: "const stack = new Stack(); expect(stack.pop()).toBeUndefined(); expect(stack.peek()).toBeUndefined(); expect(stack.size).toBe(0);",
        },
      ],
    },
    {
      id: "backend-data-structures-2",
      type: "code",
      language: "javascript",
      title: "Правильные скобки",
      prompt: `Класс \`Stack\` уже есть. Напишите \`isBalanced(text)\`: функция возвращает \`true\`, если все скобки \`()\`, \`[]\`, \`{}\`
в тексте закрыты правильно и в правильном порядке, и \`false\` в противном случае. Остальные символы игнорируйте.
Подсказка: открывающие скобки кладите в стек, а на закрывающей проверяйте, что на вершине лежит парная ей.`,
      hints: [
        'Пары: `const pairs = { ")": "(", "]": "[", "}": "{" };`.',
        "Открывающая скобка — `stack.push(symbol)`. Закрывающая — `stack.pop()` должен вернуть парную; иначе сразу `return false`.",
        "В конце стек должен быть пуст: `stack.size === 0`.",
      ],
      starter: `${stackCode}
function isBalanced(text) {
  // Верните true или false
}
`,
      solution: `${stackCode}
function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const stack = new Stack();

  for (const symbol of text) {
    if (symbol === "(" || symbol === "[" || symbol === "{") {
      stack.push(symbol);
    } else if (symbol in pairs) {
      if (stack.pop() !== pairs[symbol]) return false;
    }
  }

  return stack.size === 0;
}
`,
      tests: [
        { name: "Правильная вложенность", code: 'expect(isBalanced("(a[b]{c})")).toBe(true);' },
        {
          name: "Скобки перепутаны",
          code: 'expect(isBalanced("(]")).toBe(false); expect(isBalanced("{[}]")).toBe(false);',
        },
        {
          name: "Не хватает закрывающей или лишняя закрывающая",
          code: 'expect(isBalanced("((")).toBe(false); expect(isBalanced("())")).toBe(false); expect(isBalanced(")(")).toBe(false);',
        },
        {
          name: "Текст без скобок и пустая строка",
          code: 'expect(isBalanced("привет")).toBe(true); expect(isBalanced("")).toBe(true);',
        },
      ],
    },
    {
      id: "backend-data-structures-3",
      type: "code",
      language: "javascript",
      title: "Очередь на обслуживание",
      prompt: `**Очередь** работает по принципу «первым пришёл — первым вышел», как в кассу. Напишите класс \`Queue\` с методами:
- \`enqueue(value)\` — встать в конец очереди;
- \`dequeue()\` — вернуть первого из очереди и убрать его (для пустой — \`undefined\`);
- \`peek()\` — посмотреть первого, не убирая (для пустой — \`undefined\`);
- свойством \`size\` — сколько в очереди элементов.`,
      hints: [
        "Подойдёт массив: добавлять в конец `push`, забирать с начала `shift`.",
        "Для пустого массива `shift()` вернёт `undefined` сам, а первого без снятия показывает `items[0]`.",
      ],
      starter: "class Queue {\n  // Ваш код\n}\n",
      solution: `class Queue {
  #items = [];

  enqueue(value) {
    this.#items.push(value);
  }

  dequeue() {
    return this.#items.shift();
  }

  peek() {
    return this.#items[0];
  }

  get size() {
    return this.#items.length;
  }
}
`,
      tests: [
        {
          name: "Первым пришёл — первым вышел",
          code: "const queue = new Queue(); queue.enqueue('a'); queue.enqueue('b'); queue.enqueue('c'); expect(queue.dequeue()).toBe('a'); expect(queue.dequeue()).toBe('b'); expect(queue.size).toBe(1);",
        },
        {
          name: "peek показывает первого, не убирая",
          code: "const queue = new Queue(); queue.enqueue(10); queue.enqueue(20); expect(queue.peek()).toBe(10); expect(queue.size).toBe(2);",
        },
        {
          name: "Пустая очередь",
          code: "const queue = new Queue(); expect(queue.dequeue()).toBeUndefined(); expect(queue.peek()).toBeUndefined(); expect(queue.size).toBe(0);",
        },
      ],
    },
    {
      id: "backend-data-structures-4",
      type: "code",
      language: "javascript",
      title: "Частота слов",
      prompt: `Напишите \`wordFrequency(text)\`: она считает, сколько раз встречается каждое слово (без учёта регистра; слово — последовательность букв
и цифр), и возвращает массив пар \`[слово, количество]\`, отсортированный по убыванию количества, а при равенстве —
по алфавиту. Для подсчёта используйте \`Map\`: ключ — слово, значение — счётчик.`,
      hints: [
        "Слова: `text.toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean)`.",
        "Счётчик: `counts.set(word, (counts.get(word) ?? 0) + 1);`.",
        "Пары из `Map`: `[...counts]` или `Array.from(counts)`. Сортировка: `(a, b) => b[1] - a[1] || a[0].localeCompare(b[0])`.",
      ],
      starter: "function wordFrequency(text) {\n  // Верните массив пар [слово, количество]\n}\n",
      solution: `function wordFrequency(text) {
  const words = text.toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean);
  const counts = new Map();
  for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }

  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}
`,
      tests: [
        {
          name: "Считает слова и сортирует по частоте",
          code: 'expect(wordFrequency("Кот и пёс. Кот и ёж! Кот")).toEqual([["кот", 3], ["и", 2], ["ёж", 1], ["пёс", 1]]);',
        },
        {
          name: "Регистр не важен",
          code: 'expect(wordFrequency("Да да ДА нет")).toEqual([["да", 3], ["нет", 1]]);',
        },
        { name: "Пустой текст", code: 'expect(wordFrequency("")).toEqual([]);' },
      ],
    },
  ],
  quiz: [
    {
      prompt: "По какому принципу работает стек?",
      options: [
        "Последним пришёл — первым вышел",
        "Первым пришёл — первым вышел",
        "Случайный элемент выходит первым",
        "Элементы выходят по возрастанию",
      ],
      correct: 0,
      explanation:
        "Как стопка тарелок: кладёте сверху, берёте тоже сверху. Стек используют, например, для кнопки «Назад» и для отслеживания вызовов функций.",
    },
    {
      prompt: "Для чего нужна очередь в серверных системах?",
      options: [
        "Чтобы обрабатывать задания в порядке поступления, не теряя их при всплеске нагрузки",
        "Чтобы быстро искать данные",
        "Чтобы хранить пароли",
        "Чтобы сортировать массивы",
      ],
      correct: 0,
      explanation:
        "Очередь заданий (например, на отправку писем или обработку видео) сглаживает нагрузку: заявки не теряются, а воркеры берут их по одной.",
    },
    {
      prompt: "Какая сложность у проверки «есть ли ключ» в Map или Set?",
      options: ["В среднем O(1)", "O(n)", "O(n²)", "O(log n)"],
      correct: 0,
      explanation:
        "Хеш-таблица по ключу сразу вычисляет, где лежит значение, и не перебирает всё подряд. Поэтому Map и Set так часто ускоряют решения.",
    },
    {
      prompt: "Как работает хеш-таблица?",
      options: [
        "Функция превращает ключ в число, которое указывает, в какой «ячейке» лежит значение",
        "Все значения лежат в отсортированном списке",
        "Ключи хранятся в алфавитном порядке в дереве",
        "Значения ищутся перебором",
      ],
      correct: 0,
      explanation:
        "Хеш-функция «сжимает» ключ в номер ячейки. Если два ключа попали в одну ячейку (коллизия), их хранят рядом списком.",
    },
    {
      prompt: 'Что произойдёт при проверке `isBalanced("(()")` через стек?',
      options: [
        "В конце в стеке останется одна открывающая скобка, значит, ответ `false`",
        "Ответ `true`",
        "Будет ошибка выполнения",
        "Стек переполнится",
      ],
      correct: 0,
      explanation:
        "Две открывающих положили, одну закрыли: одна осталась без пары. Пустой стек в конце — условие правильных скобок.",
    },
  ],
};
