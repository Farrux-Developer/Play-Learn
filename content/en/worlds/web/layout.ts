import type { Level } from "@/content/world-schema";

const html =
  '<div class="path">\n  <div class="stone"></div>\n  <div class="stone"></div>\n  <div class="stone"></div>\n</div>\n';

export const layout: Level = {
  id: "world-web-layout",
  slug: "layout",
  title: "A path of stones",
  goal: "Line elements up in a row with Flexbox and share the free space between them.",
  lessonId: "web-flexbox-grid",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Stones lead across this strait, but they lie in a heap. Flexbox, a way of laying things out in CSS, puts elements in a row.",
    },
    {
      type: "say",
      text: "`display: flex` is written on the container, the element that holds others. Its children, the elements inside it, then stand in one row.",
    },
    {
      type: "try",
      text: "Press, and the stones will stand in a row, close together. For now you can only jump as far as the third.",
      button: "display: flex",
      scene: { stones: [0.5, 1.5, 2.5] },
    },
    {
      type: "say",
      text: "`gap` sets the space between the children, and `justify-content` decides where the free space of the row goes: push the children to the start, to the middle, or share it out evenly.",
    },
  ],
  challenges: [
    {
      id: "world-web-layout-1",
      kind: "web",
      editable: "css",
      title: "A row with gaps",
      goal: "Line the stones up in a row and spread them out: there must be `48px`, a metre and a half, between neighbours.",
      success: "The stones stand in one row, 48 pixels apart, and the path reaches the edge.",
      hints: [
        "Which property turns on Flexbox, and where does it go: on a stone or on the element that holds the stones?",
        "The stones are in a row but touching. Which property sets the space between a container’s children?",
        "How many pixels is a metre and a half, if a metre is 32 pixels?",
      ],
      starter: {
        html,
        css: ".path {\n  width: 192px;\n}\n\n.stone {\n  width: 32px;\n  height: 32px;\n}\n",
      },
      solution: {
        html,
        css: ".path {\n  width: 192px;\n  display: flex;\n  gap: 48px;\n}\n\n.stone {\n  width: 32px;\n  height: 32px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "The path is a flex container",
          selector: ".path",
          property: "display",
          value: "flex",
        },
        {
          type: "style",
          label: "48px between the stones",
          selector: ".path",
          property: "column-gap",
          value: "48px",
        },
      ],
      measure: { stones: ".stone" },
    },
    {
      id: "world-web-layout-2",
      kind: "web",
      editable: "css",
      title: "Stones at the edges",
      goal: "Do without `gap`: put the outer stones at the edges of the path and the middle one in the middle. `justify-content` does that.",
      success:
        "The first stone is at the left edge, the last at the right, and the middle one exactly in between.",
      hints: [
        "Which property decides how the children are spread along the row?",
        "Where is all the free space on the path now? How can it be shared out evenly between the stones?",
        "The values of `justify-content` say where the free space goes. Which one puts it “between” the stones?",
      ],
      starter: {
        html,
        css: ".path {\n  width: 192px;\n  display: flex;\n}\n\n.stone {\n  width: 32px;\n  height: 32px;\n}\n",
      },
      solution: {
        html,
        css: ".path {\n  width: 192px;\n  display: flex;\n  justify-content: space-between;\n}\n\n.stone {\n  width: 32px;\n  height: 32px;\n}\n",
      },
      checks: [
        {
          type: "style",
          label: "The path is a flex container",
          selector: ".path",
          property: "display",
          value: "flex",
        },
        {
          type: "style",
          label: "The space lies between the stones",
          selector: ".path",
          property: "justify-content",
          value: "space-between",
        },
      ],
      measure: { stones: ".stone" },
    },
  ],
};
