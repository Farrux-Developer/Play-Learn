import type { Level } from "@/content/world-schema";

export const styles: Level = {
  id: "world-web-styles",
  slug: "styles",
  title: "Platform styles",
  goal: "Change how elements look with CSS rules: their width, their colour and their rounded corners.",
  lessonId: "web-css-basics",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Tags say what is on the page, and CSS says how it looks. CSS is the language of design: colours, sizes, spacing, rounded corners.",
    },
    {
      type: "say",
      text: "A CSS rule is a selector and properties in curly braces: `.platform { width: 64px; }`. The selector `.platform`, with a dot, picks the elements with the class `platform`, a label in the markup.",
    },
    {
      type: "try",
      text: "The `width` property sets the width. Here 32 pixels of the page are one metre of the world. Press and watch the platform stretch to six metres.",
      button: "width: 192px",
      scene: { platform: { width: 6, depth: 1, color: null, radius: 0 } },
    },
    {
      type: "say",
      text: "`background-color` paints the background, and `border-radius` rounds the corners. Each property is written as “name: value” and ends with a semicolon.",
    },
  ],
  challenges: [
    {
      id: "world-web-styles-1",
      kind: "web",
      editable: "css",
      title: "A platform across the gap",
      goal: "Make the platform `224px` wide (seven metres, a little more than the gap) and `teal`, as the mentor asks.",
      success: "A teal platform 224 pixels wide spans the gap.",
      hints: [
        "Which property is the width, and how many pixels do you need if a metre is 32 pixels and the platform must be seven metres long?",
        "What is the background colour called in English, and how does CSS write a property of two words: with a space or with a hyphen?",
        "Look at the line `height: 32px;`: which three parts is it made of, and what is missing in your line if the platform did not change?",
      ],
      starter: {
        html: '<div class="platform"></div>\n',
        css: ".platform {\n  width: 64px;\n  height: 32px;\n}\n",
      },
      solution: {
        html: '<div class="platform"></div>\n',
        css: ".platform {\n  width: 224px;\n  height: 32px;\n  background-color: teal;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "The platform is 224px wide",
          selector: ".platform",
          property: "width",
          value: "224px",
        },
        {
          type: "style",
          label: "The platform is teal",
          selector: ".platform",
          property: "background-color",
          value: "teal",
        },
      ],
      measure: { platform: ".platform" },
    },
    {
      id: "world-web-styles-2",
      kind: "web",
      editable: "css",
      title: "Only the second platform",
      goal: "Paint only the second platform `orange` and round it by `16px`: it also has the class `bridge`. The first one must stay teal.",
      success: "The second platform is orange and rounded, and the first is unchanged.",
      hints: [
        "How does CSS pick elements by their class: which sign goes before the class name?",
        "If you write a rule for `.platform`, how many platforms does it change? And which class does only the second one have?",
        "When two rules give one element the same colour, which one wins: the upper one or the lower one?",
      ],
      starter: {
        html: '<div class="platform"></div>\n<div class="platform bridge"></div>\n',
        css: ".platform {\n  width: 224px;\n  height: 32px;\n  background-color: teal;\n}\n\n/* The rule for the second platform */\n",
      },
      solution: {
        html: '<div class="platform"></div>\n<div class="platform bridge"></div>\n',
        css: ".platform {\n  width: 224px;\n  height: 32px;\n  background-color: teal;\n}\n\n.bridge {\n  background-color: orange;\n  border-radius: 16px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "The second platform is orange",
          selector: ".bridge",
          property: "background-color",
          value: "orange",
        },
        {
          type: "style",
          label: "The second platform’s corners are rounded by 16px",
          selector: ".bridge",
          property: "border-top-left-radius",
          value: "16px",
        },
        {
          type: "style",
          label: "The first platform is still teal",
          selector: ".platform:not(.bridge)",
          property: "background-color",
          value: "teal",
        },
      ],
      measure: { platform: ".bridge" },
    },
  ],
};
