import type { Lesson } from "@/content/schema";

export const domEvents: Lesson = {
  id: "web-dom-events",
  slug: "dom-events",
  title: "DOM и события",
  summary: "Как JavaScript меняет страницу и реагирует на действия посетителя.",
  minutes: 50,
  tasks: [
    {
      id: "web-dom-events-1",
      type: "code",
      language: "javascript",
      title: "Новый заголовок",
      html: '<h1 id="title">Старый заголовок</h1>',
      prompt: `На странице есть заголовок с \`id="title"\`. Найдите его и:
- поменяйте текст на «Новый заголовок»;
- добавьте ему класс \`active\`.

Страницу, с которой работает код, можно посмотреть под заданием (раздел «Страница, с которой работает ваш код»).`,
      hints: [
        'Найти элемент: `const title = document.querySelector("#title");`.',
        'Текст меняет свойство `title.textContent`, класс добавляет `title.classList.add("active")`.',
      ],
      starter:
        'const title = document.querySelector("#title");\n\n// Поменяйте текст и добавьте класс\n',
      solution: `const title = document.querySelector("#title");

title.textContent = "Новый заголовок";
title.classList.add("active");
`,
      tests: [
        {
          name: "Текст заголовка изменился",
          code: 'expect(text("#title")).toBe("Новый заголовок");',
        },
        {
          name: "У заголовка есть класс active",
          code: 'expect($("#title").classList.contains("active")).toBe(true);',
        },
      ],
    },
    {
      id: "web-dom-events-2",
      type: "code",
      language: "javascript",
      title: "Счётчик кликов",
      html: '<p>Счёт: <span id="count">0</span></p>\n<button id="plus">+1</button>',
      prompt: `Оживите счётчик: при каждом нажатии на кнопку \`#plus\` число в элементе \`#count\` должно
увеличиваться на единицу. Не забудьте хранить текущее значение в переменной.`,
      hints: [
        'Подпишитесь на нажатие: `button.addEventListener("click", () => { … });`.',
        "Увеличьте переменную и запишите её в страницу: `output.textContent = count;`.",
      ],
      starter: `const button = document.querySelector("#plus");
const output = document.querySelector("#count");
let count = 0;

// Подпишитесь на нажатие кнопки
`,
      solution: `const button = document.querySelector("#plus");
const output = document.querySelector("#count");
let count = 0;

button.addEventListener("click", () => {
  count += 1;
  output.textContent = count;
});
`,
      tests: [
        {
          name: "После двух нажатий — 2",
          code: 'await click("#plus"); await click("#plus"); expect(text("#count")).toBe("2");',
        },
        {
          name: "После пяти нажатий — 5",
          code: 'for (let i = 0; i < 5; i++) await click("#plus"); expect(text("#count")).toBe("5");',
        },
        { name: "До нажатий — 0", code: 'expect(text("#count")).toBe("0");' },
      ],
    },
    {
      id: "web-dom-events-3",
      type: "code",
      language: "javascript",
      title: "Список дел",
      html: '<form id="todo">\n  <input id="task" type="text">\n  <button type="submit">Добавить</button>\n</form>\n<ul id="list"></ul>',
      prompt: `Сделайте список дел. Когда отправляется форма \`#todo\`:
- отмените стандартное поведение (\`event.preventDefault()\`), иначе страница перезагрузится;
- возьмите текст из поля \`#task\` без пробелов по краям (\`trim()\`);
- если текст не пустой, добавьте в список \`#list\` новый пункт \`li\` с этим текстом;
- очистите поле ввода.`,
      hints: [
        'Событие отправки: `form.addEventListener("submit", (event) => { … });`.',
        'Новый элемент: `const li = document.createElement("li"); li.textContent = text; list.append(li);`.',
        'Поле очищают так: `input.value = "";`.',
      ],
      starter: `const form = document.querySelector("#todo");
const input = document.querySelector("#task");
const list = document.querySelector("#list");

// Обработайте отправку формы
`,
      solution: `const form = document.querySelector("#todo");
const input = document.querySelector("#task");
const list = document.querySelector("#list");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text === "") return;

  const item = document.createElement("li");
  item.textContent = text;
  list.append(item);
  input.value = "";
});
`,
      tests: [
        {
          name: "Дело попадает в список, а поле очищается",
          code: 'await type("#task", "  Купить хлеб "); await submit("#todo"); expect($$("#list li").map((li) => li.textContent)).toEqual(["Купить хлеб"]); expect($("#task").value).toBe("");',
        },
        {
          name: "Дела добавляются по порядку",
          code: 'await type("#task", "Раз"); await submit("#todo"); await type("#task", "Два"); await submit("#todo"); expect($$("#list li").map((li) => li.textContent)).toEqual(["Раз", "Два"]);',
        },
        {
          name: "Пустое дело не добавляется",
          code: 'await type("#task", "   "); await submit("#todo"); expect($$("#list li")).toHaveLength(0);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что такое DOM?",
      options: [
        "Язык для оформления страницы",
        "Дерево объектов, в которое браузер превращает HTML и которым управляет JavaScript",
        "Сервер, на котором хранится сайт",
        "Файл с картинками",
      ],
      correct: 1,
      explanation:
        "DOM (*Document Object Model*) — страница в виде дерева элементов. Через него JavaScript находит и меняет всё, что вы видите.",
    },
    {
      prompt: "Какой код найдёт первый элемент с классом `card`?",
      options: [
        '`document.querySelector(".card")`',
        '`document.find("card")`',
        '`document.querySelector("card")`',
        '`document.getClass(".card")`',
      ],
      correct: 0,
      explanation:
        "`querySelector` принимает CSS-селектор. Класс в нём пишут с точкой, как в стилях.",
    },
    {
      prompt: "Чем `textContent` отличается от `innerHTML` при записи текста от пользователя?",
      options: [
        "Ничем",
        "`textContent` вставляет просто текст и безопасен, а `innerHTML` разберёт строку как разметку и может выполнить чужой код",
        "`innerHTML` работает быстрее и безопаснее",
        "`textContent` нельзя изменить",
      ],
      correct: 1,
      explanation:
        "Если вставить в `innerHTML` чужую строку, в страницу может попасть вредоносный тег. Для обычного текста всегда берите `textContent`.",
    },
    {
      prompt: "Что нужно, чтобы функция вызывалась при нажатии на кнопку?",
      options: [
        '`button.addEventListener("click", функция)`',
        "`button.click = функция()`",
        "`button.run(функция)`",
        "`while (button) { функция(); }`",
      ],
      correct: 0,
      explanation:
        "Вы не вызываете функцию сами, а отдаёте её браузеру: он вызовет её, когда произойдёт событие.",
    },
    {
      prompt: "Зачем в обработчике отправки формы вызывают `event.preventDefault()`?",
      options: [
        "Чтобы форма отправилась быстрее",
        "Чтобы страница не перезагрузилась и JavaScript мог сам обработать данные",
        "Чтобы удалить поля формы",
        "Чтобы запретить вводить текст",
      ],
      correct: 1,
      explanation:
        "По умолчанию браузер отправляет форму на сервер и перезагружает страницу. `preventDefault` отменяет это стандартное поведение.",
    },
  ],
};
