import type { Island } from "@/content/island-schema";

export const webIsland: Island = {
  track: "web",
  name: "Web Island",
  boss: {
    name: "Unclosed Tag Bug",
    phases: [
      {
        kind: "debug",
        id: "island-web-boss-1",
        title: "An unclosed tag",
        prompt: "The list looks odd. Find the line with the mistake and choose its fix.",
        code: ["<ul>", "  <li>HTML</li>", "  <li>CSS", "  <li>JavaScript</li>", "</ul>"],
        bug: 2,
        fixes: ["  <li>CSS</li>", "  <li>CSS<li>", "  </li>CSS"],
        fix: 0,
        explanation:
          "A list item has an opening tag <li> and a closing tag </li>. Without the closing one, the browser has to guess where the item ends.",
      },
      {
        kind: "order",
        id: "island-web-boss-2",
        title: "A sign-in form",
        prompt: "Build the form: the label first, then the field it belongs to, then the button.",
        lines: [
          "<form>",
          '  <label for="name">Name</label>',
          '  <input id="name">',
          "  <button>Sign in</button>",
          "</form>",
        ],
        explanation:
          "Everything in a form sits between <form> and </form>. The label is tied to its field through for and id, and the button at the end sends the form.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "order",
        id: "island-web-1-1",
        title: "The page skeleton",
        prompt: "Put the lines in order so that they make a correct HTML page.",
        lines: [
          "<!DOCTYPE html>",
          "<html>",
          "  <head>",
          "    <title>My site</title>",
          "  </head>",
          "  <body>",
          "    <h1>Hello!</h1>",
          "  </body>",
          "</html>",
        ],
        explanation:
          "A page starts with <!DOCTYPE html>. Inside <html> comes <head> first, with facts about the page, and then <body>, with what shows on the screen.",
      },
      {
        kind: "scheme",
        id: "island-web-1-2",
        title: "Three layers of a site",
        prompt: "Each layer of a site has its own job. Put each language under its job.",
        slots: [
          { label: "Structure", part: "HTML" },
          { label: "Look", part: "CSS" },
          { label: "Behaviour", part: "JavaScript" },
        ],
        extras: ["SQL"],
        explanation:
          "HTML says what is on the page, CSS how it looks, and JavaScript what happens when a person acts. SQL works with databases, not with the page.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-web-2-1",
        title: "A broken link",
        prompt: "The link does not work. Find the line with the mistake and choose its fix.",
        code: ["<p>", "  Our blog:", '  <a href=blog.html">read</a>', "</p>"],
        bug: 2,
        fixes: [
          '  <a href="blog.html">read</a>',
          '  <a link="blog.html">read</a>',
          '  <a href="blog.html">read<a>',
        ],
        fix: 0,
        explanation:
          "An attribute's value takes quotes on both sides: href=\"blog.html\". A link's address attribute is called href, and its closing tag is </a>.",
      },
      {
        kind: "order",
        id: "island-web-2-2",
        title: "A click handler",
        prompt: "Build the code that shows a greeting when the button is pressed.",
        lines: [
          'const btn = document.querySelector("button");',
          'btn.addEventListener("click", () => {',
          '  alert("Hello!");',
          "});",
        ],
        explanation:
          "First find the button and keep it in a variable, then attach a handler to it. The code inside the arrow function runs on every click.",
      },
    ],
    [
      {
        kind: "scheme",
        id: "island-web-3-1",
        title: "How a page opens",
        prompt: "Put the steps in order: what happens when you open a site.",
        slots: [
          { label: "Step 1", part: "You type the address" },
          { label: "Step 2", part: "The browser sends a request" },
          { label: "Step 3", part: "The server sends HTML" },
          { label: "Step 4", part: "The browser draws the page" },
        ],
        extras: ["The server draws the screen"],
        explanation:
          "The browser asks the server for the page, the server answers with HTML text, and the browser turns that text into a picture on the screen. The server draws nothing.",
      },
    ],
  ],
};
