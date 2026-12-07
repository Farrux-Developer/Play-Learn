import type { Level } from "@/content/world-schema";

export const skeleton: Level = {
  id: "world-web-skeleton",
  slug: "skeleton",
  title: "The page skeleton",
  goal: "Put together the skeleton of a web page from tags and write its first heading.",
  lessonId: "web-first-page",
  scene: { gap: 6, slots: 6 },
  mentor: [
    {
      type: "say",
      text: "Hi! I’m Lantern, your mentor on the Web Archipelago. Every page on the internet is text with notes for the browser, the program you open websites in. Those notes are called tags.",
    },
    {
      type: "say",
      text: "A tag is written in angle brackets: `<h1>` means “the main heading starts here”. Most tags come in pairs: the opening `<h1>` and the closing `</h1>` with a slash.",
    },
    {
      type: "say",
      text: "Tags go inside each other like boxes. The big `<html>` box holds two: `<head>` with information for the browser, and `<body>` with everything you see on the page.",
    },
    {
      type: "try",
      text: "See the gap? Every tag in its place becomes a plank of the bridge. Press, and I’ll lay the first one.",
      button: "Lay a plank",
      scene: { planks: ["solid", "missing", "missing", "missing", "missing", "missing"] },
    },
    {
      type: "say",
      text: "The very first line of the file is `<!DOCTYPE html>`: a note that says “this is a modern page”. It sits inside nothing and holds nothing.",
    },
  ],
  challenges: [
    {
      id: "world-web-skeleton-1",
      kind: "blocks",
      title: "A bridge of tags",
      goal: "Put the tags in order and nest them inside each other like boxes. Two of the blocks don’t belong: they aren’t real tags.",
      success: "All six planks lie straight, and the bridge reaches the far island.",
      hints: [
        "Which block tells the browser that it is looking at a modern page, and why does it sit inside nothing?",
        "If one box holds information for the browser and the other holds what the reader sees, which one gets the big heading?",
        "The title of a browser tab isn’t shown on the page itself. Which box does it go in, and how many steps to the right?",
      ],
      blocks: [
        { id: "doctype", html: "<!DOCTYPE html>" },
        { id: "body", html: "<body>" },
        { id: "title", html: "<title>" },
        { id: "titel", html: "<titel>" },
        { id: "html", html: "<html>" },
        { id: "h1", html: "<h1>" },
        { id: "head", html: "<head>" },
        { id: "html5", html: "<html5>" },
      ],
      accepted: [
        [
          { block: "doctype", depth: 0 },
          { block: "html", depth: 0 },
          { block: "head", depth: 1 },
          { block: "title", depth: 2 },
          { block: "body", depth: 1 },
          { block: "h1", depth: 2 },
        ],
      ],
    },
    {
      id: "world-web-skeleton-2",
      kind: "web",
      editable: "html",
      title: "A sign on the island",
      goal: "Inside `<body>`, write a main heading `<h1>` with the text “Hello, island!”. It will appear on the far island’s sign.",
      success: "The page has exactly one `h1` heading, and it says “Hello”.",
      hints: [
        "Which tag tells the browser “this is the main heading”? Wasn’t it the last plank on the bridge?",
        "Where must the heading stand to be seen: between which opening and closing tags?",
        "A paired tag has two halves. What do you write after the text so the browser knows where the heading ends?",
      ],
      starter: {
        html: "<!DOCTYPE html>\n<html>\n  <head>\n    <title>Archipelago</title>\n  </head>\n  <body>\n    <!-- Write the heading here -->\n  </body>\n</html>\n",
        css: "",
      },
      solution: {
        html: "<!DOCTYPE html>\n<html>\n  <head>\n    <title>Archipelago</title>\n  </head>\n  <body>\n    <h1>Hello, island!</h1>\n  </body>\n</html>\n",
        css: "",
      },
      checks: [
        { type: "element", label: "One h1 heading on the page", selector: "h1", count: 1 },
        { type: "text", label: "The heading says “Hello”", selector: "h1", includes: "Hello" },
      ],
      measure: { sign: "h1" },
    },
  ],
};
