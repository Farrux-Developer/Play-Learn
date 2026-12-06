import type { Lesson } from "@/content/schema";

export const cssBasics: Lesson = {
  id: "web-css-basics",
  slug: "css-basics",
  title: "CSS: selectors, colours and the box model",
  summary: "How to style a page: choose elements and set colours, fonts and spacing.",
  minutes: 45,
  tasks: [
    {
      id: "web-css-basics-1",
      type: "web",
      title: "Colour and alignment",
      prompt: `In the CSS window, write rules for the markup that is already there:
- the heading \`h1\` is in the colour \`tomato\` and centred (\`text-align: center\`);
- the paragraph \`p\` has a font size of \`20px\`.`,
      hints: [
        "A rule looks like this: `h1 { color: tomato; }`. Several properties are written one under another, and each ends with a semicolon.",
        "The alignment of text is set by the property `text-align`, the size of the letters by `font-size`.",
      ],
      starter: {
        html: "<h1>The Bean coffee shop</h1>\n<p>Freshly roasted every day.</p>\n",
        css: "/* Rules are written here */\n",
      },
      solution: {
        html: "<h1>The Bean coffee shop</h1>\n<p>Freshly roasted every day.</p>\n",
        css: "h1 {\n  color: tomato;\n  text-align: center;\n}\n\np {\n  font-size: 20px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "The heading is tomato",
          selector: "h1",
          property: "color",
          value: "tomato",
        },
        {
          type: "style",
          label: "The heading is centred",
          selector: "h1",
          property: "text-align",
          value: "center",
        },
        {
          type: "style",
          label: "The font of the paragraph is 20px",
          selector: "p",
          property: "font-size",
          value: "20px",
        },
      ],
    },
    {
      id: "web-css-basics-2",
      type: "web",
      title: "A note with a class",
      prompt: `Style only the paragraph with the class \`note\` (in CSS a class is written with a dot: \`.note\`):
- a background of \`#fef3c7\`;
- padding of \`16px\`;
- a left border \`4px\` thick and solid (\`solid\`).

The ordinary paragraph has to stay without a background.`,
      hints: [
        "A class selector is a dot and the name: `.note { … }`.",
        "A border can be set in one line: `border-left: 4px solid #f59e0b;`.",
      ],
      starter: {
        html: '<p>An ordinary paragraph.</p>\n<p class="note">An important note about the timetable.</p>\n',
        css: "",
      },
      solution: {
        html: '<p>An ordinary paragraph.</p>\n<p class="note">An important note about the timetable.</p>\n',
        css: ".note {\n  background-color: #fef3c7;\n  padding: 16px;\n  border-left: 4px solid #f59e0b;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "The note has the background #fef3c7",
          selector: ".note",
          property: "background-color",
          value: "#fef3c7",
        },
        {
          type: "style",
          label: "Padding of 16px",
          selector: ".note",
          property: "padding-top",
          value: "16px",
        },
        {
          type: "style",
          label: "A left border of 4px",
          selector: ".note",
          property: "border-left-width",
          value: "4px",
        },
        {
          type: "style",
          label: "The border is solid",
          selector: ".note",
          property: "border-left-style",
          value: "solid",
        },
        {
          type: "style",
          label: "The ordinary paragraph still has no background",
          selector: "p:not(.note)",
          property: "background-color",
          value: "transparent",
        },
      ],
    },
    {
      id: "web-css-basics-3",
      type: "web",
      title: "A card made to measure",
      prompt: `Style the block \`.card\`:
- \`box-sizing: border-box\`, so that the width includes the padding and the border;
- a width of \`280px\`;
- padding of \`20px\`;
- a border of \`2px solid #1f2937\`;
- corners rounded by \`12px\`;
- a margin of \`24px\`.`,
      hints: [
        "The short form of a border: `border: 2px solid #1f2937;`.",
        "`padding` is inside the border, `margin` is outside it, between blocks.",
      ],
      starter: {
        html: '<div class="card">\n  <h2>Membership</h2>\n  <p>Ten classes a month.</p>\n</div>\n',
        css: "",
      },
      solution: {
        html: '<div class="card">\n  <h2>Membership</h2>\n  <p>Ten classes a month.</p>\n</div>\n',
        css: ".card {\n  box-sizing: border-box;\n  width: 280px;\n  padding: 20px;\n  border: 2px solid #1f2937;\n  border-radius: 12px;\n  margin: 24px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "The width includes the padding and the border",
          selector: ".card",
          property: "box-sizing",
          value: "border-box",
        },
        {
          type: "style",
          label: "A width of 280px",
          selector: ".card",
          property: "width",
          value: "280px",
        },
        {
          type: "style",
          label: "Padding of 20px",
          selector: ".card",
          property: "padding-top",
          value: "20px",
        },
        {
          type: "style",
          label: "A border of 2px",
          selector: ".card",
          property: "border-top-width",
          value: "2px",
        },
        {
          type: "style",
          label: "The border is solid",
          selector: ".card",
          property: "border-top-style",
          value: "solid",
        },
        {
          type: "style",
          label: "Corners rounded by 12px",
          selector: ".card",
          property: "border-top-left-radius",
          value: "12px",
        },
        {
          type: "style",
          label: "A margin of 24px",
          selector: ".card",
          property: "margin-top",
          value: "24px",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What does the rule `p { color: green; }` do?",
      options: [
        "It makes the text of every paragraph green",
        "It creates a new green paragraph",
        "It paints the whole page green",
        "Nothing: colour is set only in HTML",
      ],
      correct: 0,
      explanation:
        "The selector `p` picks every paragraph, and the curly braces list the properties that are applied to them.",
    },
    {
      prompt: "How is the selector of the class `menu` written?",
      options: ["`menu { … }`", "`#menu { … }`", "`.menu { … }`", "`class menu { … }`"],
      correct: 2,
      explanation:
        "A class is picked with a dot, an `id` with the hash sign `#`, and the name of a tag is written as it is.",
    },
    {
      prompt: "What adds up to the full width of a block under `box-sizing: content-box`?",
      options: [
        "Only `width`",
        "`width`, the `padding` and the `border`",
        "`margin` and `padding`",
        "`width` and `margin`",
      ],
      correct: 1,
      explanation:
        "By default `width` sets only the size of the content, and the padding and the border are added on top. With `border-box` they are inside the width that was set.",
    },
    {
      prompt: "How does `padding` differ from `margin`?",
      options: [
        "It does not",
        "`padding` is space outside the block, `margin` is inside",
        "`padding` is the space between the border and the content, `margin` is the distance to the neighbouring blocks",
        "`padding` works only horizontally",
      ],
      correct: 2,
      explanation:
        "Think of a box: `padding` is the soft packing inside it, and `margin` is the free space around the box on the shelf.",
    },
    {
      prompt: "Two rules are equally strong and argue over one colour. Which one wins?",
      options: [
        "The one written earlier",
        "The one written later",
        "The shorter one",
        "The browser picks at random",
      ],
      correct: 1,
      explanation:
        "When specificity is equal, the rule that stands lower wins. That is where the word “cascade” in the name of CSS comes from.",
    },
  ],
};
