import type { Lesson } from "@/content/schema";

export const functions: Lesson = {
  id: "web-functions",
  slug: "functions",
  title: "Функции",
  summary: "Как собрать повторяющиеся действия в именованный блок и пользоваться им снова и снова.",
  minutes: 45,
  tasks: [
    {
      id: "web-functions-1",
      type: "code",
      language: "javascript",
      title: "Площадь прямоугольника",
      prompt: `Напишите функцию \`rectangleArea(width, height)\`: она получает ширину и высоту и
**возвращает** площадь — их произведение.`,
      hints: [
        "Слово `return` отдаёт результат наружу: `return width * height;`.",
        "Результат нужно вернуть, а не напечатать в консоль.",
      ],
      starter: "function rectangleArea(width, height) {\n  // Ваш код\n}\n",
      solution: "function rectangleArea(width, height) {\n  return width * height;\n}\n",
      tests: [
        { name: "Площадь 3 на 4 равна 12", code: "expect(rectangleArea(3, 4)).toBe(12);" },
        { name: "Площадь 2.5 на 2 равна 5", code: "expect(rectangleArea(2.5, 2)).toBe(5);" },
        { name: "Если сторона нулевая, площадь 0", code: "expect(rectangleArea(0, 10)).toBe(0);" },
      ],
    },
    {
      id: "web-functions-2",
      type: "code",
      language: "javascript",
      title: "Приветствие с запасным именем",
      prompt: `Функция \`greet(name)\` возвращает строку «Привет, <имя>!».
Если имя не передали, пусть подставится слово «друг»: \`greet()\` вернёт «Привет, друг!».
Для этого дайте параметру значение по умолчанию.`,
      hints: [
        "Значение по умолчанию записывают в скобках функции: `function f(x = 5) { … }`.",
        "Строку удобно собрать шаблоном: `` `Привет, ${name}!` ``.",
      ],
      starter: "function greet(name) {\n  return `Привет, ${name}!`;\n}\n",
      solution: 'function greet(name = "друг") {\n  return `Привет, ${name}!`;\n}\n',
      tests: [
        {
          name: 'greet("Аня") приветствует Аню',
          code: 'expect(greet("Аня")).toBe("Привет, Аня!");',
        },
        { name: "greet() обращается к другу", code: 'expect(greet()).toBe("Привет, друг!");' },
      ],
    },
    {
      id: "web-functions-3",
      type: "code",
      language: "javascript",
      title: "Стрелочные функции и функции-помощники",
      prompt: `Допишите две функции:
1. Стрелочную \`isAdult\`: получает возраст и возвращает \`true\`, если ему 18 или больше.
2. \`applyTwice(fn, value)\`: получает **функцию** \`fn\` и значение, применяет \`fn\` к значению
два раза подряд и возвращает результат. Например, \`applyTwice(x => x + 3, 1)\` даёт 7.`,
      hints: [
        "Стрелочная функция: `const double = (n) => n * 2;`. Сравнение уже даёт `true` или `false`, `if` не нужен.",
        "Функцию можно передать как обычное значение и вызвать внутри: `fn(value)`. Дважды: `fn(fn(value))`.",
      ],
      starter:
        "const isAdult = (age) => {\n  // Ваш код\n};\n\nfunction applyTwice(fn, value) {\n  // Ваш код\n}\n",
      solution: `const isAdult = (age) => age >= 18;

function applyTwice(fn, value) {
  return fn(fn(value));
}
`,
      tests: [
        { name: "17 лет — ещё не взрослый", code: "expect(isAdult(17)).toBe(false);" },
        { name: "18 лет — уже взрослый", code: "expect(isAdult(18)).toBe(true);" },
        {
          name: "applyTwice складывает числа",
          code: "expect(applyTwice((x) => x + 3, 1)).toBe(7);",
        },
        {
          name: "applyTwice работает и со строками",
          code: 'expect(applyTwice((s) => s + "!", "Эй")).toBe("Эй!!");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Зачем нужны функции?",
      options: [
        "Чтобы оформить текст на странице",
        "Чтобы один раз описать действие и использовать его много раз",
        "Чтобы код выполнялся быстрее",
        "Чтобы хранить значения в браузере",
      ],
      correct: 1,
      explanation:
        "Функция — это именованный блок кода. Он избавляет от копирования и позволяет менять поведение в одном месте.",
    },
    {
      prompt: "Что вернёт функция без слова `return`?",
      options: ["`0`", "Пустую строку", "`undefined`", "`null`"],
      correct: 2,
      explanation:
        "Если результат не задан явно, функция возвращает особое значение `undefined`, то есть «ничего».",
    },
    {
      prompt: "Что такое параметр функции?",
      options: [
        "Имя функции",
        "Переменная в скобках, куда попадает переданное значение",
        "Результат, который вернёт функция",
        "Комментарий к функции",
      ],
      correct: 1,
      explanation:
        "В `function add(a, b)` слова `a` и `b` — параметры. Когда вызываете `add(2, 3)`, параметрам достаются значения 2 и 3 (их называют аргументами).",
    },
    {
      prompt:
        "Что выведет код?\n```\nfunction f() {\n  const secret = 5;\n}\nf();\nconsole.log(secret);\n```",
      options: ["`5`", "`undefined`", "Ошибку: имя `secret` не найдено", "`null`"],
      correct: 2,
      explanation:
        "Переменная, объявленная внутри функции, живёт только внутри неё. Снаружи её не видно: это называется областью видимости.",
    },
    {
      prompt: "Какая запись — стрелочная функция, которая удваивает число?",
      options: [
        "`const double = n => n * 2;`",
        "`const double = n -> n * 2;`",
        "`function => double(n) { n * 2 }`",
        "`double(n) => return n * 2;`",
      ],
      correct: 0,
      explanation:
        "Параметры, затем стрелка `=>`, затем результат. Если в теле одно выражение, `return` писать не нужно.",
    },
  ],
};
