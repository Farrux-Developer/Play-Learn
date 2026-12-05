import type { Lesson } from "@/content/schema";

export const cssBasics: Lesson = {
  id: "web-css-basics",
  slug: "css-basics",
  title: "CSS: селекторы, цвета и коробочная модель",
  summary: "Как оформить страницу: выбрать элементы, задать цвета, шрифты и отступы.",
  minutes: 45,
  tasks: [
    {
      id: "web-css-basics-1",
      type: "web",
      title: "Цвет и выравнивание",
      prompt: `В окне CSS напишите правила для готовой разметки:
- заголовок \`h1\` — цвета \`tomato\` и по центру (\`text-align: center\`);
- абзац \`p\` — размер шрифта \`20px\`.`,
      hints: [
        "Правило выглядит так: `h1 { color: tomato; }`. Несколько свойств пишут друг под другом, каждое заканчивается точкой с запятой.",
        "Выравнивание текста задаёт свойство `text-align`, размер букв — `font-size`.",
      ],
      starter: {
        html: "<h1>Кофейня «Зерно»</h1>\n<p>Свежая обжарка каждый день.</p>\n",
        css: "/* Здесь пишут правила */\n",
      },
      solution: {
        html: "<h1>Кофейня «Зерно»</h1>\n<p>Свежая обжарка каждый день.</p>\n",
        css: "h1 {\n  color: tomato;\n  text-align: center;\n}\n\np {\n  font-size: 20px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Заголовок цвета tomato",
          selector: "h1",
          property: "color",
          value: "tomato",
        },
        {
          type: "style",
          label: "Заголовок по центру",
          selector: "h1",
          property: "text-align",
          value: "center",
        },
        {
          type: "style",
          label: "Шрифт абзаца 20px",
          selector: "p",
          property: "font-size",
          value: "20px",
        },
      ],
    },
    {
      id: "web-css-basics-2",
      type: "web",
      title: "Заметка с классом",
      prompt: `Оформите только абзац с классом \`note\` (в CSS класс пишется с точкой: \`.note\`):
- фон \`#fef3c7\`;
- внутренний отступ \`16px\`;
- левая граница толщиной \`4px\`, сплошная (\`solid\`).

Обычный абзац должен остаться без фона.`,
      hints: [
        "Селектор класса — точка и название: `.note { … }`.",
        "Границу можно задать одной строкой: `border-left: 4px solid #f59e0b;`.",
      ],
      starter: {
        html: '<p>Обычный абзац.</p>\n<p class="note">Важная заметка про расписание.</p>\n',
        css: "",
      },
      solution: {
        html: '<p>Обычный абзац.</p>\n<p class="note">Важная заметка про расписание.</p>\n',
        css: ".note {\n  background-color: #fef3c7;\n  padding: 16px;\n  border-left: 4px solid #f59e0b;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "У заметки фон #fef3c7",
          selector: ".note",
          property: "background-color",
          value: "#fef3c7",
        },
        {
          type: "style",
          label: "Внутренний отступ 16px",
          selector: ".note",
          property: "padding-top",
          value: "16px",
        },
        {
          type: "style",
          label: "Левая граница 4px",
          selector: ".note",
          property: "border-left-width",
          value: "4px",
        },
        {
          type: "style",
          label: "Граница сплошная",
          selector: ".note",
          property: "border-left-style",
          value: "solid",
        },
        {
          type: "style",
          label: "Обычный абзац остался без фона",
          selector: "p:not(.note)",
          property: "background-color",
          value: "transparent",
        },
      ],
    },
    {
      id: "web-css-basics-3",
      type: "web",
      title: "Карточка по размерам",
      prompt: `Оформите блок \`.card\`:
- \`box-sizing: border-box\`, чтобы ширина включала отступы и рамку;
- ширина \`280px\`;
- внутренний отступ \`20px\`;
- рамка \`2px solid #1f2937\`;
- скругление углов \`12px\`;
- внешний отступ \`24px\`.`,
      hints: [
        "Общая запись рамки: `border: 2px solid #1f2937;`.",
        "`padding` — внутри рамки, `margin` — снаружи, между блоками.",
      ],
      starter: {
        html: '<div class="card">\n  <h2>Абонемент</h2>\n  <p>Десять занятий за месяц.</p>\n</div>\n',
        css: "",
      },
      solution: {
        html: '<div class="card">\n  <h2>Абонемент</h2>\n  <p>Десять занятий за месяц.</p>\n</div>\n',
        css: ".card {\n  box-sizing: border-box;\n  width: 280px;\n  padding: 20px;\n  border: 2px solid #1f2937;\n  border-radius: 12px;\n  margin: 24px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Ширина включает отступы и рамку",
          selector: ".card",
          property: "box-sizing",
          value: "border-box",
        },
        {
          type: "style",
          label: "Ширина 280px",
          selector: ".card",
          property: "width",
          value: "280px",
        },
        {
          type: "style",
          label: "Внутренний отступ 20px",
          selector: ".card",
          property: "padding-top",
          value: "20px",
        },
        {
          type: "style",
          label: "Рамка 2px",
          selector: ".card",
          property: "border-top-width",
          value: "2px",
        },
        {
          type: "style",
          label: "Рамка сплошная",
          selector: ".card",
          property: "border-top-style",
          value: "solid",
        },
        {
          type: "style",
          label: "Скругление 12px",
          selector: ".card",
          property: "border-top-left-radius",
          value: "12px",
        },
        {
          type: "style",
          label: "Внешний отступ 24px",
          selector: ".card",
          property: "margin-top",
          value: "24px",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что делает правило `p { color: green; }`?",
      options: [
        "Делает текст всех абзацев зелёным",
        "Создаёт новый абзац зелёного цвета",
        "Закрашивает всю страницу в зелёный",
        "Ничего: цвет задают только в HTML",
      ],
      correct: 0,
      explanation:
        "Селектор `p` выбирает все абзацы, а в фигурных скобках перечислены свойства, которые к ним применяются.",
    },
    {
      prompt: "Как записывается селектор класса `menu`?",
      options: ["`menu { … }`", "`#menu { … }`", "`.menu { … }`", "`class menu { … }`"],
      correct: 2,
      explanation:
        "Класс выбирают через точку, `id` — через решётку `#`, а имя тега пишут как есть.",
    },
    {
      prompt: "Из чего складывается полная ширина блока при `box-sizing: content-box`?",
      options: [
        "Только из `width`",
        "Из `width`, внутренних отступов `padding` и рамки `border`",
        "Из `margin` и `padding`",
        "Из `width` и `margin`",
      ],
      correct: 1,
      explanation:
        "По умолчанию `width` задаёт только размер содержимого, а отступы и рамка добавляются сверху. С `border-box` они входят в заданную ширину.",
    },
    {
      prompt: "Чем `padding` отличается от `margin`?",
      options: [
        "Ничем",
        "`padding` — отступ снаружи блока, `margin` — внутри",
        "`padding` — отступ между рамкой и содержимым, `margin` — расстояние до соседних блоков",
        "`padding` работает только по горизонтали",
      ],
      correct: 2,
      explanation:
        "Если представить коробку, `padding` — это мягкая набивка внутри, а `margin` — свободное место вокруг коробки на полке.",
    },
    {
      prompt: "У двух правил одинаковая сила, они спорят за один цвет. Какое сработает?",
      options: [
        "То, что написано раньше",
        "То, что написано позже",
        "Короткое",
        "Браузер выберет случайно",
      ],
      correct: 1,
      explanation:
        "При равной специфичности побеждает правило, которое стоит ниже. Отсюда слово «каскад» в названии CSS.",
    },
  ],
};
