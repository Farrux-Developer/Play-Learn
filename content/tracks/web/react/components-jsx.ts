import type { Lesson } from "@/content/schema";

export const componentsJsx: Lesson = {
  id: "web-components-jsx",
  slug: "components-jsx",
  title: "Компоненты и JSX",
  summary: "Зачем нужен React, как описать интерфейс функцией и собрать его из частей.",
  minutes: 40,
  tasks: [
    {
      id: "web-components-jsx-1",
      type: "code",
      language: "jsx",
      title: "Первый компонент",
      prompt: `Напишите компонент \`Welcome\`, который показывает заголовок \`h1\`
с текстом «Добро пожаловать!».`,
      hints: [
        "Компонент — это функция с именем с большой буквы, которая возвращает разметку через `return`.",
        "Разметка пишется прямо в коде: `return <h1>Текст</h1>;`.",
      ],
      starter: "function Welcome() {\n  // Верните разметку\n}\n",
      solution: "function Welcome() {\n  return <h1>Добро пожаловать!</h1>;\n}\n",
      tests: [
        {
          name: "Welcome показывает заголовок «Добро пожаловать!»",
          code: 'const view = await render(Welcome); expect(view.text("h1")).toBe("Добро пожаловать!");',
        },
      ],
    },
    {
      id: "web-components-jsx-2",
      type: "code",
      language: "jsx",
      title: "Значения внутри разметки",
      prompt: `Компонент \`Receipt\` должен показать абзац с текстом «Всего: 360 руб.»
Сумму вычислите из переменных \`price\` и \`count\` прямо внутри компонента и подставьте в
разметку фигурными скобками.`,
      hints: [
        "Внутри разметки выражение пишут в фигурных скобках: `<p>Сумма: {price * count}</p>`.",
        "Следите за пробелами и точкой: текст должен совпасть полностью.",
      ],
      starter: "const price = 120;\nconst count = 3;\n\nfunction Receipt() {\n  // Ваш код\n}\n",
      solution:
        "const price = 120;\nconst count = 3;\n\nfunction Receipt() {\n  const total = price * count;\n\n  return <p>Всего: {total} руб.</p>;\n}\n",
      tests: [
        {
          name: "Показана сумма «Всего: 360 руб.»",
          code: 'const view = await render(Receipt); expect(view.text("p")).toBe("Всего: 360 руб.");',
        },
      ],
    },
    {
      id: "web-components-jsx-3",
      type: "code",
      language: "jsx",
      title: "Сборка из деталей",
      prompt: `Есть компонент \`Star\`. Напишите компонент \`Rating\`, который выводит
блок \`div\` с классом \`rating\`, а внутри него — три компонента \`Star\`.`,
      hints: [
        "Свой компонент используют как тег: `<Star />`.",
        "Вместо `class` в JSX пишут `className`.",
        "Компонент возвращает один общий элемент, а всё остальное вложено в него.",
      ],
      starter:
        'function Star() {\n  return <span className="star">★</span>;\n}\n\nfunction Rating() {\n  // Ваш код\n}\n',
      solution:
        'function Star() {\n  return <span className="star">★</span>;\n}\n\nfunction Rating() {\n  return (\n    <div className="rating">\n      <Star />\n      <Star />\n      <Star />\n    </div>\n  );\n}\n',
      tests: [
        {
          name: "Есть блок с классом rating",
          code: 'const view = await render(Rating); expect(view.findAll("div.rating")).toHaveLength(1);',
        },
        {
          name: "Внутри три звезды",
          code: 'const view = await render(Rating); expect(view.findAll(".rating .star")).toHaveLength(3);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что такое компонент в React?",
      options: [
        "Функция, которая возвращает описание части интерфейса",
        "Отдельный сайт внутри сайта",
        "Файл со стилями",
        "Таблица в базе данных",
      ],
      correct: 0,
      explanation:
        "Компонент — обычная функция: получает данные и возвращает разметку, которую React показывает на странице.",
    },
    {
      prompt: "Почему название компонента пишут с большой буквы?",
      options: [
        "Так красивее, это не влияет на работу",
        "Иначе React примет `<welcome />` за обычный HTML-тег",
        "Функции с маленькой буквы запрещены в JavaScript",
        "Чтобы компонент загружался быстрее",
      ],
      correct: 1,
      explanation:
        "В JSX тег с маленькой буквы считается элементом HTML, а с большой — вашим компонентом.",
    },
    {
      prompt: "Как вставить значение переменной `title` в разметку?",
      options: [
        "`<h1>$title</h1>`",
        "`<h1>{{title}}</h1>`",
        "`<h1>{title}</h1>`",
        "`<h1>title</h1>`",
      ],
      correct: 2,
      explanation: "Фигурные скобки открывают «окно» в JavaScript внутри разметки.",
    },
    {
      prompt: "Какой атрибут задаёт CSS-класс в JSX?",
      options: ["`class`", "`className`", "`cssClass`", "`styleName`"],
      correct: 1,
      explanation: "`class` — зарезервированное слово JavaScript, поэтому в JSX пишут `className`.",
    },
    {
      prompt:
        "Что не так с этим компонентом?\n```\nfunction Info() {\n  return (\n    <h1>Имя</h1>\n    <p>Описание</p>\n  );\n}\n```",
      options: [
        "Нельзя использовать `h1` и `p` вместе",
        "Компонент должен вернуть один корневой элемент",
        "Не хватает точки с запятой после `h1`",
        "Название функции должно быть длиннее",
      ],
      correct: 1,
      explanation: "Соседние элементы нужно обернуть в общий: `div` или пустой фрагмент `<>…</>`.",
    },
  ],
};
