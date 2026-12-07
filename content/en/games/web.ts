import type { GameWords } from "@/content/game-schema";

const web: GameWords = {
  island: "web",
  stages: [
    {
      title: "Bridge frame",
      goal: "Build a bridge across the chasm and a lever on the far shore out of HTML pieces.",
      beats: [
        "Every piece of this world is an HTML element. `<div>` is a box that can hold other pieces. `<img>` is a picture with nothing inside. `<button>` is a button; here it is the lever.",
        'A piece inside another is called nested. Put the planks inside `<div class="bridge">` and they line up, as the bridge’s style says. A plank left outside lands wherever it falls.',
        "The dashed outline in the scene is the sketch: what the world should look like. Drag pieces onto the page, nest them with the arrows, and press “Check” when everything matches.",
      ],
      success:
        "All four planks lie inside the bridge, the lever stands on the far shore, and the world matches the sketch.",
      hints: [
        "Which of the pieces can hold others inside it, and which cannot?",
        "What does the sketch show: do the planks lie in the bridge or next to it, right on the page?",
        "The lever stands on the far shore, not in the row of planks. Which level of nesting does it belong on: the planks’ level or the bridge’s?",
      ],
    },
    {
      title: "Flex bridge",
      goal: "With CSS, line the planks up across the chasm and paint the island green, `#4caf50`.",
      beats: [
        "HTML says which pieces there are; CSS says how they look and where they stand. A CSS rule is a selector and properties in curly braces: `.bridge { … }` changes every element with the class `bridge`.",
        "Right now the planks stand on top of each other, in a column, and fall into the water. The property `display` with the value `flex` turns a box into a row: its children stand one after another, left to right.",
        "The property `gap` sets the space between the children of a flex box, for example `gap: 4px`. And `background-color` paints an element’s background: a colour name or a code like `#ff8800`.",
      ],
      success:
        "The bridge reaches the far shore, the gaps between the planks match the sketch, and the island is green.",
      hints: [
        "Which CSS rule is in charge of the bridge, and which properties does it lack compared with the sketch?",
        "The bridge is in a row but shorter than the chasm: how many pixels are missing, and between how many planks can they be shared?",
        "Which property paints an element’s background, and in which rule must it change for the grey to become `#4caf50`?",
      ],
    },
    {
      title: "Platform in place",
      goal: "Put the platform where the sketch draws it, above the far shore.",
      beats: [
        "Elements usually stand in the flow: one after another, top to bottom, like lines of text. That is why the platform is pressed into the top left corner.",
        "The property `position: absolute` takes an element out of the flow. Then `left` and `top` say how many pixels to move it from the world’s left and top edges: `left: 10px; top: 20px`.",
        "They count from the nearest ancestor that has a `position`. Here that is the world itself, 480 by 270 pixels. Compare with the sketch’s dashed outline and find the numbers.",
      ],
      success:
        "The platform stands exactly in the sketch’s dashed frame, give or take three pixels.",
      hints: [
        "Why is the platform in the corner and not where it should be: is it in the flow or out of it?",
        "The bridge hangs over the chasm thanks to three properties. Which of them can move the platform too?",
        "The bridge’s own `left` and `top` show the scale. The sketch’s frame starts right of the bridge and above the shore: what could its `left` and `top` be?",
      ],
    },
    {
      title: "Broken Layout",
      goal: "Find and fix three bugs in the HTML and the CSS before time runs out.",
      beats: [
        "Broken Layout has reached the island: the bridge came apart and the platform drifted off. Three bugs hide in the code: one in the HTML and two in the CSS.",
        "You have two minutes. Compare the world with the sketch: whatever is out of place tells you where to look. A bug can be a typo, too: the browser silently skips a property it does not know.",
      ],
      success: "The world matches the sketch completely before time runs out.",
      hints: [
        "How many planks lie inside the bridge in the HTML: all four? Where does `</div>` close?",
        "The browser skips properties with typos. Is every property name in the `.bridge` rule spelled right?",
        "The platform is moved from its own place in the flow, not from the world’s edge. Which value of `position` counts `left` and `top` from the world’s edge?",
      ],
    },
  ],
};

export default web;
