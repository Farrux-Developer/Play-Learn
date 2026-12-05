import type { Lesson } from "@/content/schema";

export const props: Lesson = {
  id: "web-props",
  slug: "props",
  title: "Свойства (props) и вложенное содержимое",
  summary:
    "Как передавать данные из одного компонента в другой и делать компоненты универсальными.",
  minutes: 40,
  tasks: [
    {
      id: "web-props-1",
      type: "code",
      language: "jsx",
      title: "Персональное приветствие",
      prompt: `Компонент \`Greeting\` получает свойство \`name\` и показывает заголовок \`h2\`
с текстом «Привет, <имя>!». Например, для \`name="Аня"\` — «Привет, Аня!».`,
      hints: [
        "Свойства приходят в функцию одним объектом: `function Greeting(props) { … props.name … }`.",
        "Удобнее сразу достать нужное в скобках: `function Greeting({ name }) { … }`.",
      ],
      starter: "function Greeting() {\n  // Покажите «Привет, <имя>!»\n}\n",
      solution: "function Greeting({ name }) {\n  return <h2>Привет, {name}!</h2>;\n}\n",
      tests: [
        {
          name: "Приветствует Аню",
          code: 'const view = await render(Greeting, { name: "Аня" }); expect(view.text("h2")).toBe("Привет, Аня!");',
        },
        {
          name: "Приветствует другого человека",
          code: 'const view = await render(Greeting, { name: "Лев" }); expect(view.text("h2")).toBe("Привет, Лев!");',
        },
      ],
    },
    {
      id: "web-props-2",
      type: "code",
      language: "jsx",
      title: "Карточка товара",
      prompt: `Напишите компонент \`ProductCard\` со свойствами \`title\` и \`price\`. Он возвращает
\`div\` с классом \`product\`, в котором:
- заголовок \`h3\` с названием;
- абзац \`p\` с ценой в виде «1200 руб.».

Если цену не передали, покажите «цена по запросу» (значение по умолчанию у свойства).`,
      hints: [
        'Значение по умолчанию задают при разборе: `function ProductCard({ title, price = "цена по запросу" })`.',
        "Цена с рублями: `<p>{price} руб.</p>`. Но для «цена по запросу» слово «руб.» не нужно: подумайте, как вернуть разный текст.",
      ],
      starter: "function ProductCard() {\n  // Ваш код\n}\n",
      solution: `function ProductCard({ title, price }) {
  const label = price === undefined ? "цена по запросу" : \`\${price} руб.\`;

  return (
    <div className="product">
      <h3>{title}</h3>
      <p>{label}</p>
    </div>
  );
}
`,
      tests: [
        {
          name: "Показывает название и цену",
          code: 'const view = await render(ProductCard, { title: "Чайник", price: 1200 }); expect(view.text(".product h3")).toBe("Чайник"); expect(view.text(".product p")).toBe("1200 руб.");',
        },
        {
          name: "Без цены — «цена по запросу»",
          code: 'const view = await render(ProductCard, { title: "Чайник" }); expect(view.text(".product p")).toBe("цена по запросу");',
        },
      ],
    },
    {
      id: "web-props-3",
      type: "code",
      language: "jsx",
      title: "Панель с содержимым",
      prompt: `Сделайте универсальную обёртку \`Panel\`. Она принимает \`title\` и **вложенное содержимое**
(\`children\`) и возвращает \`section\` с классом \`panel\`: сначала заголовок \`h2\` с \`title\`,
а под ним — всё, что положили внутрь панели.`,
      hints: [
        "Всё, что записано между тегами `<Panel>…</Panel>`, приходит в специальное свойство `children`.",
        "Выведите его фигурными скобками: `{children}`.",
      ],
      starter: "function Panel() {\n  // Ваш код\n}\n",
      solution: `function Panel({ title, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
`,
      tests: [
        {
          name: "Заголовок панели показан",
          code: 'const view = await render(Panel, { title: "Новости" }); expect(view.text("section.panel > h2")).toBe("Новости");',
        },
        {
          name: "Вложенное содержимое лежит внутри панели",
          code: 'const inner = React.createElement("p", null, "Внутри панели"); const view = await render(Panel, { title: "Новости", children: inner }); expect(view.text("section.panel p")).toBe("Внутри панели");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Как компонент получает данные от родителя?",
      options: [
        "Через свойства (props)",
        "Через глобальные переменные",
        "Через CSS-классы",
        "Никак: компонент знает всё сам",
      ],
      correct: 0,
      explanation:
        "Свойства — это «аргументы» компонента. Родитель записывает их как атрибуты в разметке, а компонент получает объектом.",
    },
    {
      prompt: 'Что означает запись `<Avatar size={48} name="Аня" />`?',
      options: [
        "Компонент `Avatar` получит свойства `size` (число 48) и `name` (строка «Аня»)",
        "Компонент получит два одинаковых текста",
        "Это ошибка: числа нельзя передавать",
        "Это создаст два компонента",
      ],
      correct: 0,
      explanation:
        "Строки можно писать в кавычках, а всё остальное — числа, массивы, функции — в фигурных скобках.",
    },
    {
      prompt: 'Можно ли менять свойства внутри компонента (`props.name = "Лев"`)?',
      options: [
        "Да, это основной способ менять данные",
        "Нет: свойства только для чтения, их меняет родитель",
        "Да, но только числа",
        "Да, но только в стрелочных функциях",
      ],
      correct: 1,
      explanation:
        "Данные в React текут сверху вниз и только для чтения. Чтобы значение менялось, его хранят в состоянии (об этом — в следующих уроках).",
    },
    {
      prompt: "Что такое `children`?",
      options: [
        "Список дочерних файлов проекта",
        "Содержимое, записанное между открывающим и закрывающим тегом компонента",
        "Название стиля",
        "Количество свойств у компонента",
      ],
      correct: 1,
      explanation:
        "В `<Panel>текст</Panel>` слово «текст» попадёт в `props.children`. Так делают обёртки для произвольного содержимого.",
    },
    {
      prompt: "Что произойдёт, если свойство не передали?",
      options: [
        "React сам подставит пустую строку",
        "Свойство будет равно `undefined`, если у него нет значения по умолчанию",
        "Приложение сломается целиком",
        "React возьмёт значение у соседнего компонента",
      ],
      correct: 1,
      explanation:
        "Пропущенное свойство — `undefined`. Поэтому для необязательных свойств задают значение по умолчанию: `function Card({ size = 16 })`.",
    },
  ],
};
