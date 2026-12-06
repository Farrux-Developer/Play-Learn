import type { Lesson } from "@/content/schema";

export const textLinksImages: Lesson = {
  id: "web-text-links-images",
  slug: "text-links-images",
  title: "Текст, списки, ссылки и картинки",
  summary: "Как выделять слова, составлять списки и добавлять на страницу ссылки и изображения.",
  minutes: 35,
  tasks: [
    {
      id: "web-text-links-images-1",
      type: "web",
      title: "Два списка",
      prompt: `Под заголовком «Дела на выходные» сделайте маркированный список \`ul\` минимум из трёх пунктов.
Под заголовком «Как заварить чай» — нумерованный список \`ol\` минимум из трёх шагов.
Каждый пункт — это элемент \`li\`.`,
      hints: [
        "Пункты пишутся так: `<ul><li>Прогулка</li><li>Кино</li></ul>`.",
        "`ol` отличается от `ul` только тем, что браузер сам ставит номера.",
      ],
      starter: {
        html: "<h2>Дела на выходные</h2>\n\n<h2>Как заварить чай</h2>\n",
        css: "",
      },
      solution: {
        html: `<h2>Дела на выходные</h2>
<ul>
  <li>Прогулка в парке</li>
  <li>Кино с друзьями</li>
  <li>Уборка на балконе</li>
</ul>

<h2>Как заварить чай</h2>
<ol>
  <li>Вскипятить воду</li>
  <li>Положить заварку в чашку</li>
  <li>Залить водой и подождать пять минут</li>
</ol>
`,
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "Маркированный список из трёх пунктов",
          selector: "ul > li",
          min: 3,
        },
        {
          type: "element",
          label: "Нумерованный список из трёх шагов",
          selector: "ol > li",
          min: 3,
        },
        { type: "element", label: "Заголовки остались на месте", selector: "h2", count: 2 },
      ],
    },
    {
      id: "web-text-links-images-2",
      type: "web",
      title: "Ссылка на справочник",
      prompt: `Сделайте слово «справочник» ссылкой на сайт MDN:
\`https://developer.mozilla.org/ru/\`. Ссылка должна остаться внутри абзаца.`,
      hints: [
        'Ссылка — это тег `a` с атрибутом `href`: `<a href="https://example.com">текст</a>`.',
        "Оберните тегом `a` только слово «справочник», а не весь абзац.",
      ],
      starter: {
        html: "<p>Если забыли, как работает тег, загляните в справочник MDN.</p>\n",
        css: "",
      },
      solution: {
        html: '<p>Если забыли, как работает тег, загляните в <a href="https://developer.mozilla.org/ru/">справочник</a> MDN.</p>\n',
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "Ссылка ведёт на developer.mozilla.org",
          selector: 'p a[href^="https://developer.mozilla.org"]',
        },
        {
          type: "text",
          label: "Ссылкой стало слово «справочник»",
          selector: "p a",
          includes: "справочник",
        },
        {
          type: "text",
          label: "Абзац сохранил весь текст",
          selector: "p",
          includes: "загляните в справочник MDN",
        },
      ],
    },
    {
      id: "web-text-links-images-3",
      type: "web",
      title: "Картинка с подписью",
      prompt: `Покажите картинку \`/lessons/cat.svg\`. Для этого нужен элемент \`figure\`, а в нём:
- \`img\` с адресом картинки в \`src\` и описанием в \`alt\` (опишите, что нарисовано);
- \`figcaption\` — подпись под картинкой.`,
      hints: [
        'Картинка: `<img src="адрес" alt="описание">`. Закрывающего тега у `img` нет.',
        "`figure` — общая обёртка. Внутри неё сначала `img`, потом `figcaption`.",
      ],
      starter: { html: "<h2>Наш талисман</h2>\n", css: "" },
      solution: {
        html: `<h2>Наш талисман</h2>
<figure>
  <img src="/lessons/cat.svg" alt="Рыжий кот с зелёными глазами смотрит на вас">
  <figcaption>Талисман нашего клуба — кот Мурзик</figcaption>
</figure>
`,
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "Картинка находится внутри figure",
          selector: 'figure > img[src="/lessons/cat.svg"]',
        },
        {
          type: "attribute",
          label: "У картинки есть описание alt",
          selector: "figure img",
          name: "alt",
        },
        {
          type: "element",
          label: "Под картинкой есть подпись figcaption",
          selector: "figure > figcaption",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Чем нумерованный список `ol` отличается от маркированного `ul`?",
      options: [
        "Браузер ставит перед пунктами номера, а не точки",
        "В `ol` нельзя писать ссылки",
        "`ol` показывает пункты в обратном порядке",
        "Ничем: названия тегов взаимозаменяемы",
      ],
      correct: 0,
      explanation:
        "Оба списка состоят из элементов `li`. Разница только в том, как браузер их оформляет: точками или цифрами.",
    },
    {
      prompt: "В каком атрибуте записывают адрес, куда ведёт ссылка?",
      options: ["`src`", "`href`", "`alt`", "`link`"],
      correct: 1,
      explanation:
        "`href` — от *hypertext reference*, «гипертекстовая ссылка». А `src` задаёт источник картинки.",
    },
    {
      prompt: "Для чего у картинки нужен атрибут `alt`?",
      options: [
        "Чтобы картинка загружалась быстрее",
        "Чтобы изменить размер картинки",
        "Чтобы описать картинку словами: для незрячих и на случай, если она не загрузилась",
        "Чтобы запретить скачивание картинки",
      ],
      correct: 2,
      explanation:
        "Программы чтения с экрана зачитывают `alt` вслух, а браузер показывает его вместо битой картинки.",
    },
    {
      prompt: "Какой из адресов относительный?",
      options: [
        "`https://example.com/cat.png`",
        "`//example.com/cat.png`",
        "`images/cat.png`",
        "`mailto:me@example.com`",
      ],
      correct: 2,
      explanation:
        "Относительный адрес считается от места, где лежит сама страница: «зайди в папку images и возьми cat.png».",
    },
    {
      prompt: "Какой фрагмент делает слово «цены» ссылкой?",
      options: [
        "`<a>https://shop.example/prices</a>`",
        '`<a href="https://shop.example/prices">цены</a>`',
        '`<link href="https://shop.example/prices">цены</link>`',
        '`<href="https://shop.example/prices">цены</href>`',
      ],
      correct: 1,
      explanation: "Тег `a` с атрибутом `href`, а между тегами — видимый текст ссылки.",
    },
  ],
};
