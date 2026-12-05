import type { Lesson } from "@/content/schema";

export const arraysObjects: Lesson = {
  id: "web-arrays-objects",
  slug: "arrays-objects",
  title: "Массивы и объекты",
  summary: "Как хранить списки значений и описывать вещи с несколькими свойствами.",
  minutes: 50,
  tasks: [
    {
      id: "web-arrays-objects-1",
      type: "code",
      language: "javascript",
      title: "Стоимость корзины",
      prompt: `Корзина — это массив товаров. У каждого товара есть \`title\` (название), \`price\` (цена за штуку)
и \`count\` (сколько штук). Напишите функцию \`cartTotal(cart)\`, которая возвращает общую стоимость:
сумму \`price * count\` по всем товарам. Для пустой корзины ответ — 0.`,
      hints: [
        "Заведите `let total = 0;` и пройдите по корзине циклом `for (const item of cart)`.",
        "Свойства товара читают через точку: `item.price`, `item.count`.",
      ],
      starter: "function cartTotal(cart) {\n  // Ваш код\n}\n",
      solution: `function cartTotal(cart) {
  let total = 0;
  for (const item of cart) {
    total += item.price * item.count;
  }
  return total;
}
`,
      tests: [
        {
          name: "Считает стоимость нескольких товаров",
          code: 'expect(cartTotal([{ title: "Хлеб", price: 40, count: 2 }, { title: "Молоко", price: 90, count: 1 }])).toBe(170);',
        },
        { name: "Пустая корзина стоит 0", code: "expect(cartTotal([])).toBe(0);" },
        {
          name: "Учитывает количество",
          code: 'expect(cartTotal([{ title: "Ручка", price: 15, count: 10 }])).toBe(150);',
        },
      ],
    },
    {
      id: "web-arrays-objects-2",
      type: "code",
      language: "javascript",
      title: "Имена совершеннолетних",
      prompt: `Дан массив людей, у каждого есть \`name\` и \`age\`. Напишите функцию \`adultNames(people)\`:
она возвращает массив **имён** тех, кому 18 лет или больше, в том же порядке.

Подсказка для любителей: справится связка методов \`filter\` и \`map\`, но подойдёт и обычный цикл.`,
      hints: [
        "`people.filter((p) => p.age >= 18)` оставит только взрослых.",
        "`.map((p) => p.name)` превратит массив людей в массив имён. Методы можно цеплять друг за другом.",
      ],
      starter: "function adultNames(people) {\n  // Ваш код\n}\n",
      solution: `function adultNames(people) {
  return people.filter((person) => person.age >= 18).map((person) => person.name);
}
`,
      tests: [
        {
          name: "Возвращает имена взрослых по порядку",
          code: 'expect(adultNames([{ name: "Аня", age: 25 }, { name: "Боря", age: 12 }, { name: "Вера", age: 18 }])).toEqual(["Аня", "Вера"]);',
        },
        {
          name: "Если взрослых нет, массив пуст",
          code: 'expect(adultNames([{ name: "Гриша", age: 7 }])).toEqual([]);',
        },
        {
          name: "Исходный массив не меняется",
          code: 'const people = [{ name: "Аня", age: 30 }, { name: "Боря", age: 5 }]; adultNames(people); expect(people).toHaveLength(2);',
        },
      ],
    },
    {
      id: "web-arrays-objects-3",
      type: "code",
      language: "javascript",
      title: "Частота букв",
      prompt: `Напишите функцию \`countLetters(word)\`: она возвращает **объект**, в котором ключ — буква,
а значение — сколько раз эта буква встретилась в слове. Например, для «мама» результат
\`{ м: 2, а: 2 }\`. Для пустой строки — пустой объект \`{}\`.`,
      hints: [
        "Заведите пустой объект `const counts = {};` и проходите по буквам через `for (const letter of word)`.",
        "Если буквы в объекте ещё нет, `counts[letter]` равно `undefined`. Поэтому используйте запись `counts[letter] = (counts[letter] ?? 0) + 1;`.",
      ],
      starter: "function countLetters(word) {\n  // Ваш код\n}\n",
      solution: `function countLetters(word) {
  const counts = {};
  for (const letter of word) {
    counts[letter] = (counts[letter] ?? 0) + 1;
  }
  return counts;
}
`,
      tests: [
        { name: "Слово «мама»", code: 'expect(countLetters("мама")).toEqual({ м: 2, а: 2 });' },
        {
          name: "Слово «банан»",
          code: 'expect(countLetters("банан")).toEqual({ б: 1, а: 2, н: 2 });',
        },
        { name: "Пустая строка", code: 'expect(countLetters("")).toEqual({});' },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Как получить первый элемент массива `colors`?",
      options: ["`colors[1]`", "`colors[0]`", "`colors.first`", "`colors(0)`"],
      correct: 1,
      explanation:
        "Нумерация элементов массива начинается с нуля: первый — `colors[0]`, второй — `colors[1]`.",
    },
    {
      prompt: "Что делает метод `push`?",
      options: [
        "Удаляет последний элемент",
        "Добавляет элемент в конец массива",
        "Сортирует массив",
        "Копирует массив",
      ],
      correct: 1,
      explanation: "`list.push(5)` дописывает 5 в конец списка и меняет сам массив.",
    },
    {
      prompt: "Что вернёт `[1, 2, 3].map((n) => n * 2)`?",
      options: ["`[1, 2, 3]`", "`6`", "`[2, 4, 6]`", "`[1, 4, 9]`"],
      correct: 2,
      explanation:
        "`map` применяет функцию к каждому элементу и возвращает **новый** массив из результатов.",
    },
    {
      prompt: "Как прочитать свойство `city` у объекта `user`?",
      options: ["`user.city`", "`user->city`", "`user(city)`", "`city.user`"],
      correct: 0,
      explanation:
        "Свойство читают через точку: `user.city`. Если имя хранится в переменной, пишут `user[имя]`.",
    },
    {
      prompt: "Что вернёт `[5, 12, 8, 3].filter((n) => n > 4)`?",
      options: ["`[5, 12, 8]`", "`[12]`", "`[5, 12, 8, 3]`", "`3`"],
      correct: 0,
      explanation:
        "`filter` оставляет только те элементы, для которых функция вернула `true`, порядок сохраняется.",
    },
  ],
};
