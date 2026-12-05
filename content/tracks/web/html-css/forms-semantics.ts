import type { Lesson } from "@/content/schema";

export const formsSemantics: Lesson = {
  id: "web-forms-semantics",
  slug: "forms-semantics",
  title: "Смысловые блоки и формы",
  summary: "Как разделить страницу на части со смыслом и собрать форму, которую можно заполнить.",
  minutes: 40,
  tasks: [
    {
      id: "web-forms-semantics-1",
      type: "web",
      title: "Каркас сайта",
      prompt: `Соберите страницу из смысловых блоков:
- \`header\` с заголовком \`h1\` и навигацией \`nav\`, в которой минимум две ссылки;
- \`main\` с подзаголовком \`h2\` и абзацем \`p\`;
- \`footer\` с абзацем про авторские права.`,
      hints: [
        "Блоки идут друг за другом: `<header>…</header><main>…</main><footer>…</footer>`.",
        "Ссылки меню — это обычные `a`, собранные внутри `nav`.",
      ],
      starter: { html: "<!-- Постройте каркас -->\n", css: "" },
      solution: {
        html: `<header>
  <h1>Клуб любителей чая</h1>
  <nav>
    <a href="/">Главная</a>
    <a href="/sorts">Сорта</a>
  </nav>
</header>
<main>
  <h2>О нашем клубе</h2>
  <p>Мы собираемся по субботам и пробуем новые сорта.</p>
</main>
<footer>
  <p>© 2026 Клуб любителей чая</p>
</footer>
`,
        css: "",
      },
      checks: [
        { type: "element", label: "В header есть заголовок h1", selector: "header h1" },
        {
          type: "element",
          label: "В навигации не меньше двух ссылок",
          selector: "header nav a",
          min: 2,
        },
        { type: "element", label: "В main есть подзаголовок h2", selector: "main h2" },
        { type: "element", label: "В main есть абзац", selector: "main p" },
        { type: "element", label: "Есть footer с абзацем", selector: "footer p" },
      ],
    },
    {
      id: "web-forms-semantics-2",
      type: "web",
      title: "Форма подписки",
      prompt: `Сделайте форму \`form\`:
- подпись \`label\`, связанная атрибутом \`for="email"\` с полем \`input\`, у которого \`id="email"\`, \`type="email"\` и непустое \`name\`;
- кнопка \`<button type="submit">\` с любым текстом.`,
      hints: [
        'Связь подписи и поля: `<label for="email">…</label>` и `<input id="email" …>` — значения `for` и `id` совпадают.',
        'Для адреса почты у поля `type="email"`: браузер сам проверит, что в тексте есть «@».',
      ],
      starter: { html: "<h2>Подписка на новости</h2>\n", css: "" },
      solution: {
        html: `<h2>Подписка на новости</h2>
<form>
  <label for="email">Ваша почта</label>
  <input id="email" name="email" type="email">
  <button type="submit">Подписаться</button>
</form>
`,
        css: "",
      },
      checks: [
        { type: "element", label: "Есть форма", selector: "form", count: 1 },
        {
          type: "element",
          label: "Подпись связана с полем с id email",
          selector: 'form label[for="email"]',
        },
        {
          type: "attribute",
          label: "Поле email имеет тип email",
          selector: "input#email",
          name: "type",
          value: "email",
        },
        { type: "attribute", label: "У поля есть имя name", selector: "input#email", name: "name" },
        { type: "element", label: "Есть кнопка отправки", selector: 'form button[type="submit"]' },
      ],
    },
    {
      id: "web-forms-semantics-3",
      type: "web",
      title: "Анкета участника",
      prompt: `Дополните форму анкеты:
- выпадающий список \`select\` с \`name="city"\` и минимум тремя вариантами \`option\`;
- флажок: \`input\` с \`type="checkbox"\`, **внутри** своего \`label\`;
- многострочное поле \`textarea\` с \`name\`;
- хотя бы одно поле должно быть обязательным: атрибут \`required\`.`,
      hints: [
        'Список: `<select name="city"><option>Казань</option><option>Омск</option></select>`.',
        'Подпись может обернуть флажок: `<label><input type="checkbox"> Согласен</label>`.',
        'Атрибут без значения: `<input name="fio" required>`.',
      ],
      starter: {
        html: '<form>\n  <label>Имя <input name="fio" type="text"></label>\n  <!-- Добавьте остальное -->\n  <button type="submit">Отправить</button>\n</form>\n',
        css: "",
      },
      solution: {
        html: `<form>
  <label>Имя <input name="fio" type="text" required></label>
  <label>Город
    <select name="city">
      <option>Казань</option>
      <option>Омск</option>
      <option>Пермь</option>
    </select>
  </label>
  <label>О себе <textarea name="about"></textarea></label>
  <label><input type="checkbox" name="agree"> Согласен с правилами</label>
  <button type="submit">Отправить</button>
</form>
`,
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "Выпадающий список city с тремя вариантами",
          selector: 'select[name="city"] option',
          min: 3,
        },
        {
          type: "element",
          label: "Флажок внутри label",
          selector: 'label > input[type="checkbox"]',
        },
        { type: "attribute", label: "У textarea есть name", selector: "textarea", name: "name" },
        { type: "element", label: "Есть обязательное поле", selector: "[required]" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Зачем нужны смысловые теги `header`, `main`, `footer`?",
      options: [
        "Они меняют цвет блока на странице",
        "Они сообщают браузерам и программам чтения, какую роль играет часть страницы",
        "Без них страница не откроется",
        "Они ускоряют загрузку картинок",
      ],
      correct: 1,
      explanation:
        "По этим тегам поисковые системы и программы для незрячих понимают устройство страницы: где меню, где основное содержимое, где подвал.",
    },
    {
      prompt: "Как связать подпись с полем ввода через атрибуты?",
      options: [
        '`<label for="nick">` и `<input id="nick">`',
        '`<label id="nick">` и `<input for="nick">`',
        '`<label name="nick">` и `<input name="nick">`',
        "Никак: они связываются сами",
      ],
      correct: 0,
      explanation:
        "Значение `for` у подписи должно совпасть с `id` поля. Тогда клик по подписи ставит курсор в поле.",
    },
    {
      prompt: 'Что изменится, если у поля поставить `type="email"`?',
      options: [
        "Браузер сам отправит письмо",
        "Поле станет обязательным",
        "Браузер проверит, что введён адрес почты, и на телефоне покажет удобную клавиатуру",
        "Ничего: тип влияет только на цвет",
      ],
      correct: 2,
      explanation:
        "Тип поля подсказывает браузеру, что вводят. Проверку на «@» и подходящую клавиатуру он делает сам.",
    },
    {
      prompt: "Для чего нужен атрибут `name` у поля формы?",
      options: [
        "Чтобы покрасить поле",
        "Чтобы при отправке формы значение пришло под этим названием",
        "Чтобы связать поле с подписью",
        "Чтобы поле не пропадало при обновлении страницы",
      ],
      correct: 1,
      explanation:
        "Форма отправляет пары «имя — значение». Поле без `name` просто не попадёт в отправку.",
    },
    {
      prompt: "Какой тег подходит для многострочного текста — отзыва или комментария?",
      options: ['`<input type="text">`', "`<textarea>`", "`<select>`", "`<label>`"],
      correct: 1,
      explanation: "`input` с типом text — для одной строки, `textarea` — для длинного текста.",
    },
  ],
};
