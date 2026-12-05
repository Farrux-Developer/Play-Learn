import type { Lesson } from "@/content/schema";

export const flexboxGrid: Lesson = {
  id: "web-flexbox-grid",
  slug: "flexbox-grid",
  title: "Flexbox, Grid and responsive pages",
  summary:
    "How to lay blocks out in a row and in a grid, so that a page looks good on a phone too.",
  minutes: 45,
  tasks: [
    {
      id: "web-flexbox-grid-1",
      type: "web",
      title: "A menu in one row",
      prompt: `Turn the block \`.menu\` into a flex container:
- \`display: flex\`, so that the links stand in a row;
- a gap between them, \`gap: 16px\`;
- \`justify-content: space-between\`, so that the free space is shared out between the links.`,
      hints: [
        "All three properties are written in one rule for `.menu`.",
        "Without `display: flex` the other two properties do nothing: they only steer a flex container.",
      ],
      starter: {
        html: '<nav class="menu">\n  <a href="#">Home</a>\n  <a href="#">Catalogue</a>\n  <a href="#">Contacts</a>\n</nav>\n',
        css: "",
      },
      solution: {
        html: '<nav class="menu">\n  <a href="#">Home</a>\n  <a href="#">Catalogue</a>\n  <a href="#">Contacts</a>\n</nav>\n',
        css: ".menu {\n  display: flex;\n  gap: 16px;\n  justify-content: space-between;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "The menu is a flex container",
          selector: ".menu",
          property: "display",
          value: "flex",
        },
        {
          type: "style",
          label: "The gap between the links is 16px",
          selector: ".menu",
          property: "column-gap",
          value: "16px",
        },
        {
          type: "style",
          label: "The links are spread across the width",
          selector: ".menu",
          property: "justify-content",
          value: "space-between",
        },
      ],
    },
    {
      id: "web-flexbox-grid-2",
      type: "web",
      title: "A gallery of three columns",
      prompt: `Make a grid out of the block \`.gallery\`: \`display: grid\`, three columns of equal width
(\`grid-template-columns: repeat(3, 1fr)\`) and gaps of \`gap: 12px\`.`,
      hints: [
        "`1fr` is one share of the free space. Three equal shares give three equal columns.",
        "`repeat(3, 1fr)` is the short way to write `1fr 1fr 1fr`.",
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
        { type: "columns", label: "The grid has three columns", selector: ".gallery", count: 3 },
        {
          type: "style",
          label: "The gap between columns is 12px",
          selector: ".gallery",
          property: "column-gap",
          value: "12px",
        },
        {
          type: "style",
          label: "The gap between rows is 12px",
          selector: ".gallery",
          property: "row-gap",
          value: "12px",
        },
      ],
    },
    {
      id: "web-flexbox-grid-3",
      type: "web",
      title: "Responsive cards",
      prompt: `The grid \`.cards\` is already there, but its columns are not set. Make it so that:
- a narrow screen (the default) has **one** column: \`grid-template-columns: 1fr\`;
- screens \`700px\` wide and wider have **two** columns (through \`@media (min-width: 700px)\`).`,
      hints: [
        "Write the rule for small screens first, and then the media query that changes it.",
        "A media query is a rule with a condition: `@media (min-width: 700px) { .cards { … } }`.",
      ],
      starter: {
        html: '<div class="cards">\n  <div class="card">One</div>\n  <div class="card">Two</div>\n  <div class="card">Three</div>\n  <div class="card">Four</div>\n</div>\n',
        css: ".cards {\n  display: grid;\n  gap: 16px;\n}\n\n.card {\n  background: #dcfce7;\n  padding: 24px;\n}\n",
      },
      solution: {
        html: '<div class="cards">\n  <div class="card">One</div>\n  <div class="card">Two</div>\n  <div class="card">Three</div>\n  <div class="card">Four</div>\n</div>\n',
        css: ".cards {\n  display: grid;\n  gap: 16px;\n  grid-template-columns: 1fr;\n}\n\n@media (min-width: 700px) {\n  .cards {\n    grid-template-columns: 1fr 1fr;\n  }\n}\n\n.card {\n  background: #dcfce7;\n  padding: 24px;\n}\n",
      },
      checks: [
        {
          type: "columns",
          label: "One column on a 400px screen",
          selector: ".cards",
          count: 1,
          width: 400,
        },
        {
          type: "columns",
          label: "Two columns on a 900px screen",
          selector: ".cards",
          count: 2,
          width: 900,
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What happens to the children when their parent gets `display: flex`?",
      options: [
        "They line up in a row along the main axis",
        "They disappear",
        "They all turn the same colour",
        "They line up in a grid of three columns",
      ],
      correct: 0,
      explanation:
        "By default flex items go in a row. The direction can be changed with the property `flex-direction`.",
    },
    {
      prompt: "Which property sets the gaps between the items of a flex or grid container?",
      options: ["`margin-between`", "`space`", "`gap`", "`padding-gap`"],
      correct: 2,
      explanation:
        "`gap` works in both flexbox and grid, and saves you from fiddling with the margins of every item.",
    },
    {
      prompt: "What does `grid-template-columns: 1fr 2fr` mean?",
      options: [
        "Two columns: the second is twice as wide as the first",
        "One column 3px wide",
        "Two columns of equal width",
        "Columns 1 and 2 pixels wide",
      ],
      correct: 0,
      explanation:
        "`fr` is a share of the free space: three shares in all, one for the first column and two for the second.",
    },
    {
      prompt: "What is the media query `@media (min-width: 700px)` for?",
      options: [
        "So that the rules inside it work only on screens at least 700 pixels wide",
        "To limit the width of the page",
        "To show a picture of 700 by 700",
        "To forbid zooming the page",
      ],
      correct: 0,
      explanation:
        "It is a condition: the rules in the braces apply only when the window is wide enough. That is how a page is fitted to a phone and to a computer.",
    },
    {
      prompt: "What is the usual advice for building a responsive page?",
      options: [
        "Style it for large screens first, and then break everything for phones",
        "Style it for a phone first, and add rules for wide screens in media queries",
        "Make two separate pages: one for phones and one for computers",
        "Set every size in pixels",
      ],
      correct: 1,
      explanation:
        "The “mobile first” approach is simpler: the basic rules are for a narrow screen, and what a wide one needs is added through `min-width`.",
    },
  ],
};
