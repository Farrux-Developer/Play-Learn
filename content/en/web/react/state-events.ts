import type { Lesson } from "@/content/schema";

export const stateEvents: Lesson = {
  id: "web-state-events",
  slug: "state-events",
  title: "State and events",
  summary:
    "How to make a component remember data and change the screen in answer to what a person does.",
  minutes: 50,
  tasks: [
    {
      id: "web-state-events-1",
      type: "code",
      language: "jsx",
      title: "A counter",
      prompt: `Write the component \`Counter\`. It shows a number in an \`output\` element (0 at the start) and three buttons:
- a \`button\` with the class \`plus\` raises the number by 1;
- a \`button\` with the class \`minus\` lowers it by 1;
- a \`button\` with the class \`reset\` sets it back to 0.

The number has to be kept in state (\`useState\`).`,
      hints: [
        'Create the state: `const [count, setCount] = useState(0);`. Do not forget `import { useState } from "react";`.',
        "The handler of a press is passed in `onClick`: `<button onClick={() => setCount(count + 1)}>`.",
      ],
      starter: 'import { useState } from "react";\n\nfunction Counter() {\n  // Your code\n}\n',
      solution: `import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <output>{count}</output>
      <button className="plus" onClick={() => setCount(count + 1)}>+1</button>
      <button className="minus" onClick={() => setCount(count - 1)}>−1</button>
      <button className="reset" onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
`,
      tests: [
        {
          name: "The count is 0 at the start",
          code: 'const view = await render(Counter); expect(view.text("output")).toBe("0");',
        },
        {
          name: "The plus button raises the count",
          code: 'const view = await render(Counter); await view.click(".plus"); await view.click(".plus"); expect(view.text("output")).toBe("2");',
        },
        {
          name: "The minus button lowers the count",
          code: 'const view = await render(Counter); await view.click(".plus"); await view.click(".minus"); await view.click(".minus"); expect(view.text("output")).toBe("-1");',
        },
        {
          name: "The reset button brings back 0",
          code: 'const view = await render(Counter); await view.click(".plus"); await view.click(".reset"); expect(view.text("output")).toBe("0");',
        },
      ],
    },
    {
      id: "web-state-events-2",
      type: "code",
      language: "jsx",
      title: "A secret under a button",
      prompt: `The component \`Secret\` shows a \`button\`. While the secret is hidden, the button says “Show”,
and the page has no paragraph with the secret. After a press a paragraph \`p\` appears with the class \`secret\` and the text
“Secret: 42”, and the button changes its label to “Hide”. One more press hides the secret again.`,
      hints: [
        "State can be a boolean: `const [isOpen, setIsOpen] = useState(false);`.",
        "To flip it to the opposite: `setIsOpen(!isOpen)`.",
        'To show the paragraph by a condition: `{isOpen && <p className="secret">…</p>}`.',
      ],
      starter: 'import { useState } from "react";\n\nfunction Secret() {\n  // Your code\n}\n',
      solution: `import { useState } from "react";

function Secret() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsOpen(!isOpen)}>{isOpen ? "Hide" : "Show"}</button>
      {isOpen && <p className="secret">Secret: 42</p>}
    </div>
  );
}
`,
      tests: [
        {
          name: "At the start there is no secret, and the button says “Show”",
          code: 'const view = await render(Secret); expect(view.findAll(".secret")).toHaveLength(0); expect(view.text("button")).toBe("Show");',
        },
        {
          name: "After a press the secret is seen",
          code: 'const view = await render(Secret); await view.click("button"); expect(view.text(".secret")).toBe("Secret: 42"); expect(view.text("button")).toBe("Hide");',
        },
        {
          name: "A second press hides the secret again",
          code: 'const view = await render(Secret); await view.click("button"); await view.click("button"); expect(view.findAll(".secret")).toHaveLength(0); expect(view.text("button")).toBe("Show");',
        },
      ],
    },
    {
      id: "web-state-events-3",
      type: "code",
      language: "jsx",
      title: "A live greeting",
      prompt: `The component \`LiveGreeting\` has an input field \`input\` and a paragraph \`p\`. While the field is empty, the paragraph
says “Type your name”. As soon as a person types, the paragraph shows “Hello, <what was typed>!”.
The field has to be **controlled**: its value comes from state.`,
      hints: [
        'State for the text: `const [name, setName] = useState("");`.',
        "A controlled field has two attributes: `value={name}` and `onChange={(event) => setName(event.target.value)}`.",
      ],
      starter:
        'import { useState } from "react";\n\nfunction LiveGreeting() {\n  // Your code\n}\n',
      solution: `import { useState } from "react";

function LiveGreeting() {
  const [name, setName] = useState("");

  return (
    <div>
      <input value={name} onChange={(event) => setName(event.target.value)} />
      <p>{name === "" ? "Type your name" : \`Hello, \${name}!\`}</p>
    </div>
  );
}
`,
      tests: [
        {
          name: "At the start there is the hint “Type your name”",
          code: 'const view = await render(LiveGreeting); expect(view.text("p")).toBe("Type your name");',
        },
        {
          name: "The greeting changes as you type",
          code: 'const view = await render(LiveGreeting); await view.type("input", "Lena"); expect(view.text("p")).toBe("Hello, Lena!"); await view.type("input", "Leo"); expect(view.text("p")).toBe("Hello, Leo!");',
        },
        {
          name: "The field shows the value that was typed",
          code: 'const view = await render(LiveGreeting); await view.type("input", "Ada"); expect(view.find("input").value).toBe("Ada");',
        },
        {
          name: "When the name is erased, it asks for it again",
          code: 'const view = await render(LiveGreeting); await view.type("input", "Ada"); await view.type("input", ""); expect(view.text("p")).toBe("Type your name");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Why is an ordinary variable, `let count = 0`, not enough for a counter?",
      options: [
        "Ordinary variables cannot be changed",
        "Changing an ordinary variable does not make React redraw the component, and on a redraw it is reset",
        "`let` cannot be used in React",
        "Ordinary variables are slower",
      ],
      correct: 1,
      explanation:
        "A component is a function that runs anew at every redraw. State is kept by React between the calls, and it can report a change.",
    },
    {
      prompt: "What does the call `useState(0)` return?",
      options: [
        "Only the current value",
        "An array of two elements: the current value and a function to change it",
        "A function that adds 1",
        "An object with the fields `value` and `set`",
      ],
      correct: 1,
      explanation:
        "That is why you write `const [count, setCount] = useState(0)`: the first name is the value, the second is the function that changes it.",
    },
    {
      prompt: "What happens after the call `setCount(count + 1)`?",
      options: [
        "The variable `count` changes at once in the current call of the function",
        "React remembers the new value and calls the component again to update the screen",
        "The page reloads completely",
        "Nothing: `render()` still has to be called",
      ],
      correct: 1,
      explanation:
        "The setter function puts the component in the queue for a redraw. At the next call `count` will already be new.",
    },
    {
      prompt: "What is the right way to listen for the press of a button in React?",
      options: [
        "`<button onClick={() => setCount(1)}>`",
        '`<button onclick="setCount(1)">`',
        "`<button click={setCount(1)}>`",
        "`<button onClick={setCount(1)}>`",
      ],
      correct: 0,
      explanation:
        "`onClick` is given a **function**. `onClick={setCount(1)}` calls the setter right while drawing, and the application goes into a loop.",
    },
    {
      prompt: "How do you update an array that is in state?",
      options: [
        "Call `items.push(x)` and then `setItems(items)`",
        "Create a new array: `setItems([...items, x])`",
        "Simply change `items[0] = x`",
        "You cannot: arrays may not be kept in state",
      ],
      correct: 1,
      explanation:
        "React notices a change only when it is handed a **new** value. A mutation of the old array goes unnoticed.",
    },
  ],
};
