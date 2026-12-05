import type { Lesson } from "@/content/schema";

export const effectsForms: Lesson = {
  id: "web-effects-forms",
  slug: "effects-forms",
  title: "Effects, forms and a small application",
  summary:
    "How to do things outside the markup, and how to build a working to-do list from what you have learned.",
  minutes: 55,
  tasks: [
    {
      id: "web-effects-forms-1",
      type: "code",
      language: "jsx",
      title: "The title of the tab",
      prompt: `The component \`TitleSync\` keeps a number of presses (0 at the start) and shows a button with the class \`more\`.
Every press raises the number. Whenever the number changes, the **title of the tab**
(\`document.title\`) has to become “Presses: N”.

Changing the title of the tab is a side effect: do it in \`useEffect\`.`,
      hints: [
        'The effect: `useEffect(() => { document.title = "Presses: " + count; }, [count]);`.',
        "The array `[count]` at the end means “run the effect after `count` has changed”.",
      ],
      starter:
        'import { useEffect, useState } from "react";\n\nfunction TitleSync() {\n  // Your code\n}\n',
      solution: `import { useEffect, useState } from "react";

function TitleSync() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = \`Presses: \${count}\`;
  }, [count]);

  return (
    <button className="more" onClick={() => setCount(count + 1)}>
      Pressed {count}
    </button>
  );
}
`,
      tests: [
        {
          name: "At the start the title is “Presses: 0”",
          code: 'await render(TitleSync); expect(document.title).toBe("Presses: 0");',
        },
        {
          name: "The title follows the number of presses",
          code: 'const view = await render(TitleSync); await view.click(".more"); await view.click(".more"); expect(document.title).toBe("Presses: 2");',
        },
      ],
    },
    {
      id: "web-effects-forms-2",
      type: "code",
      language: "jsx",
      title: "A stopwatch that tidies up after itself",
      prompt: `The component \`Stopwatch\` receives the prop \`delay\` (1000 milliseconds by default) and shows a number
of seconds in an \`output\` element, starting at 0. Every \`delay\` milliseconds the number goes up by 1.

Start the timer with \`setInterval\` inside \`useEffect\`, and **be sure to stop it** when the component is
taken off the page: return a cleanup function with \`clearInterval\` from the effect.`,
      hints: [
        "A timer is started like this: `const id = setInterval(() => { … }, delay);`.",
        "The function that an effect returns runs when the component is removed: `return () => clearInterval(id);`.",
        "Update the number with a function, `setSeconds((current) => current + 1)`, so that the value inside the timer does not go stale.",
      ],
      starter:
        'import { useEffect, useState } from "react";\n\nfunction Stopwatch({ delay = 1000 }) {\n  // Your code\n}\n',
      solution: `import { useEffect, useState } from "react";

function Stopwatch({ delay = 1000 }) {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setSeconds((current) => current + 1);
    }, delay);

    return () => clearInterval(id);
  }, [delay]);

  return <output>{seconds}</output>;
}
`,
      tests: [
        {
          name: "At the start the display shows 0",
          code: 'const view = await render(Stopwatch); expect(view.text("output")).toBe("0");',
        },
        {
          name: "The number grows every delay milliseconds",
          code: 'const view = await render(Stopwatch, { delay: 5 }); await wait(150); expect(Number(view.text("output"))).toBeGreaterThanOrEqual(3);',
        },
        {
          name: "After the component is removed the timer is stopped",
          code: "const view = await render(Stopwatch, { delay: 5 }); await view.unmount(); expect(activeTimers()).toBe(0);",
        },
      ],
    },
    {
      id: "web-effects-forms-3",
      type: "code",
      language: "jsx",
      title: "A small application: the to-do list",
      prompt: `Build the application \`TodoApp\` from everything you have learned:
- a \`form\` with an \`input\` field (the class \`new-task\`) and a submit button;
- when the form is submitted, the item is added to the end of the list and the field is cleared; empty items
(and items made only of spaces) are not added;
- a list \`ul\`: for every item an \`li\` with its text and a \`button\` with the class \`remove\`, which removes that item;
- a paragraph \`p\` with the class \`total\` and the text “Total: N”.`,
      hints: [
        "You will need two pieces of state: the text in the field and the array of items. It is handy to keep an item as an object with a unique `id`.",
        "In the form's handler call `event.preventDefault()`, check `text.trim()` and add the item: `setTasks([...tasks, { id: nextId, text }])`.",
        "For unique identifiers a counter in state will do, or `Date.now()` (in this task your own counter is fine too).",
        "Removing: `setTasks(tasks.filter((task) => task.id !== id))`.",
      ],
      starter: 'import { useState } from "react";\n\nfunction TodoApp() {\n  // Your code\n}\n',
      solution: `import { useState } from "react";

function TodoApp() {
  const [text, setText] = useState("");
  const [tasks, setTasks] = useState([]);
  const [nextId, setNextId] = useState(1);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (trimmed === "") return;

    setTasks([...tasks, { id: nextId, text: trimmed }]);
    setNextId(nextId + 1);
    setText("");
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input className="new-task" value={text} onChange={(event) => setText(event.target.value)} />
        <button type="submit">Add</button>
      </form>
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            {task.text}
            <button className="remove" onClick={() => setTasks(tasks.filter((t) => t.id !== task.id))}>
              Remove
            </button>
          </li>
        ))}
      </ul>
      <p className="total">Total: {tasks.length}</p>
    </div>
  );
}
`,
      tests: [
        {
          name: "At the start there are no items",
          code: 'const view = await render(TodoApp); expect(view.findAll("li")).toHaveLength(0); expect(view.text(".total")).toBe("Total: 0");',
        },
        {
          name: "An item is added, and the field is cleared",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "Buy bread"); await view.submit("form"); expect(view.findAll("li")).toHaveLength(1); expect(view.find("li").textContent).toContain("Buy bread"); expect(view.find(".new-task").value).toBe(""); expect(view.text(".total")).toBe("Total: 1");',
        },
        {
          name: "Items stand in the order they were added",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "One"); await view.submit("form"); await view.type(".new-task", "Two"); await view.submit("form"); const items = view.findAll("li"); expect(items[0].textContent).toContain("One"); expect(items[1].textContent).toContain("Two"); expect(view.text(".total")).toBe("Total: 2");',
        },
        {
          name: "Empty items are not added",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "   "); await view.submit("form"); expect(view.findAll("li")).toHaveLength(0);',
        },
        {
          name: "The “Remove” button takes away exactly that item",
          code: 'const view = await render(TodoApp); await view.type(".new-task", "One"); await view.submit("form"); await view.type(".new-task", "Two"); await view.submit("form"); await view.click("li:first-child .remove"); const items = view.findAll("li"); expect(items).toHaveLength(1); expect(items[0].textContent).toContain("Two"); expect(view.text(".total")).toBe("Total: 1");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is a side effect in React?",
      options: [
        "An error that appears in the console",
        "An action outside the markup: changing the title of the page, a timer, a request to a server",
        "The animation of moving between pages",
        "Any state of a component",
      ],
      correct: 1,
      explanation:
        "Drawing the interface should depend on the data alone. Everything that touches the outside world is moved into `useEffect`.",
    },
    {
      prompt: "When does the function passed to `useEffect` run?",
      options: [
        "Before the component is first drawn",
        "After React has drawn the component on the screen",
        "Only at the press of a button",
        "Every second",
      ],
      correct: 1,
      explanation:
        "An effect runs after drawing, so that it does not hold up showing the interface.",
    },
    {
      prompt: "What does an empty array of dependencies mean: `useEffect(() => { … }, [])`?",
      options: [
        "The effect never runs",
        "The effect runs once, after the first draw",
        "The effect runs after every draw",
        "The effect runs twice",
      ],
      correct: 1,
      explanation:
        "The array lists the data the effect depends on. If it is empty, there is nothing to depend on, so the effect runs once.",
    },
    {
      prompt: "Why is a function returned from an effect (`return () => clearInterval(id)`)?",
      options: [
        "To pass a result to the component",
        "To “tidy up”: stop a timer or unsubscribe when the component is removed",
        "To make the effect faster",
        "It is required by the syntax",
      ],
      correct: 1,
      explanation:
        "Without cleanup the timer goes on working after the component is removed, and changes what is no longer there.",
    },
    {
      prompt: "What should the handler of a form's submission do in a React application?",
      options: [
        "Nothing: the form updates the state itself",
        "Call `event.preventDefault()`, so that the page does not reload, and handle the data",
        "Call `window.location.reload()`",
        "Remove the form from the page",
      ],
      correct: 1,
      explanation:
        "By default the browser sends the form to a server and reloads the page, and the state of the application is lost with it.",
    },
  ],
};
