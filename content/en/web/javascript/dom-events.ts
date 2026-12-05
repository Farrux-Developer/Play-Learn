import type { Lesson } from "@/content/schema";

export const domEvents: Lesson = {
  id: "web-dom-events",
  slug: "dom-events",
  title: "The DOM and events",
  summary: "How JavaScript changes a page and reacts to what a visitor does.",
  minutes: 50,
  tasks: [
    {
      id: "web-dom-events-1",
      type: "code",
      language: "javascript",
      title: "A new heading",
      html: '<h1 id="title">The old heading</h1>',
      prompt: `The page has a heading with \`id="title"\`. Find it and:
- change its text to “The new heading”;
- add the class \`active\` to it.

The page your code works with can be seen under the task (the section “The page your code works with”).`,
      hints: [
        'To find an element: `const title = document.querySelector("#title");`.',
        'The text is changed by the property `title.textContent`, and a class is added by `title.classList.add("active")`.',
      ],
      starter:
        'const title = document.querySelector("#title");\n\n// Change the text and add the class\n',
      solution: `const title = document.querySelector("#title");

title.textContent = "The new heading";
title.classList.add("active");
`,
      tests: [
        {
          name: "The text of the heading has changed",
          code: 'expect(text("#title")).toBe("The new heading");',
        },
        {
          name: "The heading has the class active",
          code: 'expect($("#title").classList.contains("active")).toBe(true);',
        },
      ],
    },
    {
      id: "web-dom-events-2",
      type: "code",
      language: "javascript",
      title: "A click counter",
      html: '<p>Score: <span id="count">0</span></p>\n<button id="plus">+1</button>',
      prompt: `Bring the counter to life: every press of the button \`#plus\` has to raise the number in
the element \`#count\` by one. Do not forget to keep the current value in a variable.`,
      hints: [
        'Listen for the press: `button.addEventListener("click", () => { … });`.',
        "Raise the variable and write it into the page: `output.textContent = count;`.",
      ],
      starter: `const button = document.querySelector("#plus");
const output = document.querySelector("#count");
let count = 0;

// Listen for the press of the button
`,
      solution: `const button = document.querySelector("#plus");
const output = document.querySelector("#count");
let count = 0;

button.addEventListener("click", () => {
  count += 1;
  output.textContent = count;
});
`,
      tests: [
        {
          name: "After two presses it is 2",
          code: 'await click("#plus"); await click("#plus"); expect(text("#count")).toBe("2");',
        },
        {
          name: "After five presses it is 5",
          code: 'for (let i = 0; i < 5; i++) await click("#plus"); expect(text("#count")).toBe("5");',
        },
        { name: "Before any press it is 0", code: 'expect(text("#count")).toBe("0");' },
      ],
    },
    {
      id: "web-dom-events-3",
      type: "code",
      language: "javascript",
      title: "A to-do list",
      html: '<form id="todo">\n  <input id="task" type="text">\n  <button type="submit">Add</button>\n</form>\n<ul id="list"></ul>',
      prompt: `Make a to-do list. When the form \`#todo\` is submitted:
- cancel the default behaviour (\`event.preventDefault()\`), or the page will reload;
- take the text from the field \`#task\` without the spaces at its ends (\`trim()\`);
- if the text is not empty, add a new item \`li\` with that text to the list \`#list\`;
- clear the input field.`,
      hints: [
        'The submit event: `form.addEventListener("submit", (event) => { … });`.',
        'A new element: `const li = document.createElement("li"); li.textContent = text; list.append(li);`.',
        'A field is cleared like this: `input.value = "";`.',
      ],
      starter: `const form = document.querySelector("#todo");
const input = document.querySelector("#task");
const list = document.querySelector("#list");

// Handle the submission of the form
`,
      solution: `const form = document.querySelector("#todo");
const input = document.querySelector("#task");
const list = document.querySelector("#list");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (text === "") return;

  const item = document.createElement("li");
  item.textContent = text;
  list.append(item);
  input.value = "";
});
`,
      tests: [
        {
          name: "The item goes into the list, and the field is cleared",
          code: 'await type("#task", "  Buy bread "); await submit("#todo"); expect($$("#list li").map((li) => li.textContent)).toEqual(["Buy bread"]); expect($("#task").value).toBe("");',
        },
        {
          name: "Items are added in order",
          code: 'await type("#task", "One"); await submit("#todo"); await type("#task", "Two"); await submit("#todo"); expect($$("#list li").map((li) => li.textContent)).toEqual(["One", "Two"]);',
        },
        {
          name: "An empty item is not added",
          code: 'await type("#task", "   "); await submit("#todo"); expect($$("#list li")).toHaveLength(0);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is the DOM?",
      options: [
        "A language for styling a page",
        "The tree of objects that the browser turns HTML into and that JavaScript controls",
        "The server where a site is kept",
        "A file with pictures",
      ],
      correct: 1,
      explanation:
        "The DOM (*Document Object Model*) is the page as a tree of elements. Through it JavaScript finds and changes everything you see.",
    },
    {
      prompt: "Which code finds the first element with the class `card`?",
      options: [
        '`document.querySelector(".card")`',
        '`document.find("card")`',
        '`document.querySelector("card")`',
        '`document.getClass(".card")`',
      ],
      correct: 0,
      explanation:
        "`querySelector` takes a CSS selector. A class is written in it with a dot, as in styles.",
    },
    {
      prompt:
        "How does `textContent` differ from `innerHTML` when writing text that came from a user?",
      options: [
        "It does not",
        "`textContent` puts in plain text and is safe, while `innerHTML` parses the string as markup and may run someone else's code",
        "`innerHTML` is faster and safer",
        "`textContent` cannot be changed",
      ],
      correct: 1,
      explanation:
        "If someone else's string is put into `innerHTML`, a harmful tag can get into the page. For ordinary text always take `textContent`.",
    },
    {
      prompt: "What is needed for a function to be called when a button is pressed?",
      options: [
        '`button.addEventListener("click", fn)`',
        "`button.click = fn()`",
        "`button.run(fn)`",
        "`while (button) { fn(); }`",
      ],
      correct: 0,
      explanation:
        "You do not call the function yourself; you hand it to the browser, which calls it when the event happens.",
    },
    {
      prompt: "Why is `event.preventDefault()` called in the handler of a form's submission?",
      options: [
        "To send the form faster",
        "So that the page does not reload and JavaScript can handle the data itself",
        "To remove the fields of the form",
        "To forbid typing text",
      ],
      correct: 1,
      explanation:
        "By default the browser sends the form to a server and reloads the page. `preventDefault` cancels that standard behaviour.",
    },
  ],
};
