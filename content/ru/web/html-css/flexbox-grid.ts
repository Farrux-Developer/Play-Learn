import type { Lesson } from "@/content/schema";

export const flexboxGrid: Lesson = {
  id: "web-flexbox-grid",
  slug: "flexbox-grid",
  title: "Flexbox, Grid и адаптивность",
  summary: "Как расположить блоки в ряд и в сетку, чтобы страница хорошо выглядела и на телефоне.",
  minutes: 45,
  tasks: [
    {
      id: "web-flexbox-grid-1",
      type: "web",
      title: "Меню в один ряд",
      prompt: `Превратите блок \`.menu\` в гибкий контейнер:
- \`display: flex\`, чтобы ссылки встали в ряд;
- промежуток между ними \`gap: 16px\`;
- \`justify-content: space-between\`, чтобы свободное место распределилось между ссылками.`,
      hints: [
        "Все три свойства пишутся в одном правиле для `.menu`.",
        "Без `display: flex` остальные два свойства не сработают: они управляют только flex-контейнером.",
      ],
      starter: {
        html: '<nav class="menu">\n  <a href="#">Главная</a>\n  <a href="#">Каталог</a>\n  <a href="#">Контакты</a>\n</nav>\n',
        css: "",
      },
      solution: {
        html: '<nav class="menu">\n  <a href="#">Главная</a>\n  <a href="#">Каталог</a>\n  <a href="#">Контакты</a>\n</nav>\n',
        css: ".menu {\n  display: flex;\n  gap: 16px;\n  justify-content: space-between;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "Меню — flex-контейнер",
          selector: ".menu",
          property: "display",
          value: "flex",
        },
        {
          type: "style",
          label: "Промежуток между ссылками 16px",
          selector: ".menu",
          property: "column-gap",
          value: "16px",
        },
        {
          type: "style",
          label: "Ссылки распределены по ширине",
          selector: ".menu",
          property: "justify-content",
          value: "space-between",
        },
      ],
    },
    {
      id: "web-flexbox-grid-2",
      type: "web",
      title: "Галерея из трёх колонок",
      prompt: `Сделайте из блока \`.gallery\` сетку: \`display: grid\`, три колонки одинаковой ширины
(\`grid-template-columns: repeat(3, 1fr)\`) и промежутки \`gap: 12px\`.`,
      hints: [
        "`1fr` — одна доля свободного места. Три одинаковые доли дают три равные колонки.",
        "`repeat(3, 1fr)` — короткая запись для `1fr 1fr 1fr`.",
      ],
      starter: {
        html: '<div class="gallery">\n  <div class="item">1</div>\n  <div class="item">2</div>\n  <div class="item">3</div>\n  <div class="item">4</div>\n  <div class="item">5</div>\n  <div class="item">6</div>\n</div>\n',
        css: ".item {\n  background: #dbeafe;\n  padding: 24px;\n  text-align: center;\n}\n",
      },
      solution: {
        html: '<div class="gallery">\n  <div class="item">1</div>\n  <div class="item">2</div>\n  <div class="item">3</div>\n  <div class="item">4</div>\n  <div class="item">5</div>\n  <div class="item">6</div>\n</div>\n',
        css: ".item {\n  background: #dbeafe;\n  padding: 24px;\n  text-align: center;\n}\n\n.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 12px;\n}\n",
      },
      checks: [
        { type: "columns", label: "В сетке три колонки", selector: ".gallery", count: 3 },
        {
          type: "style",
          label: "Промежуток между колонками 12px",
          selector: ".gallery",
          property: "column-gap",
          value: "12px",
        },
        {
          type: "style",
          label: "Промежуток между рядами 12px",
          selector: ".gallery",
          property: "row-gap",
          value: "12px",
        },
      ],
    },
    {
      id: "web-flexbox-grid-3",
      type: "web",
      title: "Адаптивные карточки",
      prompt: `Сетка \`.cards\` уже есть, но колонки не заданы. Сделайте так, чтобы:
- на узком экране (по умолчанию) была **одна** колонка: \`grid-template-columns: 1fr\`;
- на экранах шириной от \`700px\` — **две** колонки (через \`@media (min-width: 700px)\`).`,
      hints: [
        "Сначала запишите правило для маленьких экранов, а потом — медиазапрос, который его меняет.",
        "Медиазапрос — это правило с условием: `@media (min-width: 700px) { .cards { … } }`.",
      ],
      starter: {
        html: '<div class="cards">\n  <div class="card">Раз</div>\n  <div class="card">Два</div>\n  <div class="card">Три</div>\n  <div class="card">Четыре</div>\n</div>\n',
        css: ".cards {\n  display: grid;\n  gap: 16px;\n}\n\n.card {\n  background: #dcfce7;\n  padding: 24px;\n}\n",
      },
      solution: {
        html: '<div class="cards">\n  <div class="card">Раз</div>\n  <div class="card">Два</div>\n  <div class="card">Три</div>\n  <div class="card">Четыре</div>\n</div>\n',
        css: ".cards {\n  display: grid;\n  gap: 16px;\n  grid-template-columns: 1fr;\n}\n\n@media (min-width: 700px) {\n  .cards {\n    grid-template-columns: 1fr 1fr;\n  }\n}\n\n.card {\n  background: #dcfce7;\n  padding: 24px;\n}\n",
      },
      checks: [
        {
          type: "columns",
          label: "На экране 400px — одна колонка",
          selector: ".cards",
          count: 1,
          width: 400,
        },
        {
          type: "columns",
          label: "На экране 900px — две колонки",
          selector: ".cards",
          count: 2,
          width: 900,
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Что произойдёт с дочерними элементами, если родителю дать `display: flex`?",
      options: [
        "Они выстроятся в ряд вдоль главной оси",
        "Они исчезнут",
        "Они станут одного цвета",
        "Они выстроятся в сетку из трёх колонок",
      ],
      correct: 0,
      explanation:
        "По умолчанию flex-элементы идут в ряд. Направление можно сменить свойством `flex-direction`.",
    },
    {
      prompt: "Какое свойство задаёт промежутки между элементами flex- и grid-контейнера?",
      options: ["`margin-between`", "`space`", "`gap`", "`padding-gap`"],
      correct: 2,
      explanation:
        "`gap` работает и во flexbox, и в grid, и избавляет от возни с внешними отступами каждого элемента.",
    },
    {
      prompt: "Что означает запись `grid-template-columns: 1fr 2fr`?",
      options: [
        "Две колонки: вторая вдвое шире первой",
        "Одна колонка шириной 3px",
        "Две колонки одинаковой ширины",
        "Колонки шириной 1 и 2 пикселя",
      ],
      correct: 0,
      explanation:
        "`fr` — доля свободного места: всего три доли, из них первой колонке одна, а второй две.",
    },
    {
      prompt: "Для чего нужен медиазапрос `@media (min-width: 700px)`?",
      options: [
        "Чтобы правила внутри действовали только на экранах не уже 700 пикселей",
        "Чтобы ограничить ширину страницы",
        "Чтобы показать картинку размером 700 на 700",
        "Чтобы запретить увеличение страницы",
      ],
      correct: 0,
      explanation:
        "Это условие: правила в скобках применяются, только если окно достаточно широкое. Так страницу подстраивают под телефон и компьютер.",
    },
    {
      prompt: "Что чаще всего советуют делать при вёрстке адаптивной страницы?",
      options: [
        "Сначала оформлять для больших экранов, а потом всё ломать для телефонов",
        "Сначала оформлять для телефона, а на широких экранах добавлять правила в медиазапросах",
        "Сделать две отдельные страницы: для телефона и для компьютера",
        "Задавать все размеры в пикселях",
      ],
      correct: 1,
      explanation:
        "Подход «сначала мобильные» проще: базовые правила для узкого экрана, а то, что нужно на широком, добавляется через `min-width`.",
    },
  ],
};
