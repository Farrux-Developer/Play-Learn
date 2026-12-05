import type { Lesson } from "@/content/schema";

export const listsConditions: Lesson = {
  id: "web-lists-conditions",
  slug: "lists-conditions",
  title: "Lists and conditional rendering",
  summary:
    "How to show an array of data on a page, and how to hide and change parts of an interface by a condition.",
  minutes: 45,
  tasks: [
    {
      id: "web-lists-conditions-1",
      type: "code",
      language: "jsx",
      title: "A list of fruit",
      prompt: `The component \`FruitList\` receives an array of strings, \`fruits\`, and returns a bulleted list \`ul\`
with one item \`li\` for every fruit. Do not forget to give every item
a unique \`key\`: the fruit itself will do.`,
      hints: [
        "`map` can turn an array into an array of elements: `fruits.map((fruit) => <li>{fruit}</li>)`.",
        "A key is the attribute `key` on the element inside `map`: `<li key={fruit}>…</li>`.",
      ],
      starter: "function FruitList({ fruits }) {\n  // Return the list\n}\n",
      solution: `function FruitList({ fruits }) {
  return (
    <ul>
      {fruits.map((fruit) => (
        <li key={fruit}>{fruit}</li>
      ))}
    </ul>
  );
}
`,
      tests: [
        {
          name: "Every fruit has an item of its own",
          code: 'const view = await render(FruitList, { fruits: ["apple", "pear", "plum"] }); expect(view.findAll("ul > li").map((li) => li.textContent)).toEqual(["apple", "pear", "plum"]);',
        },
        {
          name: "Every item has a unique key",
          code: 'const items = findElements(FruitList({ fruits: ["apple", "pear"] }), "li"); expect(items.map((li) => li.key)).toEqual(["apple", "pear"]);',
        },
        {
          name: "An empty array gives an empty list",
          code: 'const view = await render(FruitList, { fruits: [] }); expect(view.findAll("li")).toHaveLength(0);',
        },
      ],
    },
    {
      id: "web-lists-conditions-2",
      type: "code",
      language: "jsx",
      title: "The inbox",
      prompt: `The component \`Inbox\` receives an array of strings, \`messages\`:
- if it is empty, it returns a paragraph \`p\` with the class \`empty\` and the text “No new messages”;
- otherwise it returns an \`h2\` heading with the text “Messages: N” (N is how many there are) and a list \`ul\`
with one \`li\` per message.`,
      hints: [
        "The check is done before the markup: `if (messages.length === 0) { return <p …>…</p>; }`.",
        "The count can be put into the heading: `<h2>Messages: {messages.length}</h2>`.",
        "The fragment `<>…</>` lets you return the heading and the list side by side without adding an extra element.",
      ],
      starter: "function Inbox({ messages }) {\n  // Your code\n}\n",
      solution: `function Inbox({ messages }) {
  if (messages.length === 0) {
    return <p className="empty">No new messages</p>;
  }

  return (
    <>
      <h2>Messages: {messages.length}</h2>
      <ul>
        {messages.map((message) => (
          <li key={message}>{message}</li>
        ))}
      </ul>
    </>
  );
}
`,
      tests: [
        {
          name: "An empty inbox says “No new messages”",
          code: 'const view = await render(Inbox, { messages: [] }); expect(view.text("p.empty")).toBe("No new messages"); expect(view.findAll("ul")).toHaveLength(0);',
        },
        {
          name: "With messages there is a heading and a list",
          code: 'const view = await render(Inbox, { messages: ["Hello", "How are you?"] }); expect(view.text("h2")).toBe("Messages: 2"); expect(view.findAll("li").map((li) => li.textContent)).toEqual(["Hello", "How are you?"]); expect(view.findAll(".empty")).toHaveLength(0);',
        },
      ],
    },
    {
      id: "web-lists-conditions-3",
      type: "code",
      language: "jsx",
      title: "A status badge",
      prompt: `The component \`StatusBadge\` receives the boolean prop \`isOnline\` and the optional prop \`typing\`.
It returns a \`span\` with the class \`badge\`:
- if \`isOnline\` is true, \`online\` is added to the class, and the text is “Online”;
- otherwise \`offline\` is added, and the text is “Offline”.

When \`typing\` is true, \`<em className="typing">typing…</em>\` is shown after the text.`,
      hints: [
        "A choice between two is handy to write with the ternary operator: `condition ? value1 : value2`.",
        "“Show only if…” is written as `{typing && <em>…</em>}`.",
        'The class is put together from strings: `className={isOnline ? "badge online" : "badge offline"}`.',
      ],
      starter: "function StatusBadge({ isOnline, typing }) {\n  // Your code\n}\n",
      solution: `function StatusBadge({ isOnline, typing }) {
  return (
    <span className={isOnline ? "badge online" : "badge offline"}>
      {isOnline ? "Online" : "Offline"}
      {typing && <em className="typing">typing…</em>}
    </span>
  );
}
`,
      tests: [
        {
          name: "The person is online",
          code: 'const view = await render(StatusBadge, { isOnline: true }); expect(view.findAll("span.badge.online")).toHaveLength(1); expect(view.text("span.badge")).toBe("Online");',
        },
        {
          name: "The person is offline",
          code: 'const view = await render(StatusBadge, { isOnline: false }); expect(view.findAll("span.badge.offline")).toHaveLength(1); expect(view.text("span.badge")).toBe("Offline");',
        },
        {
          name: "The mark “typing…” appears only with the prop",
          code: 'const quiet = await render(StatusBadge, { isOnline: true }); expect(quiet.findAll(".typing")).toHaveLength(0); const busy = await render(StatusBadge, { isOnline: true, typing: true }); expect(busy.text(".typing")).toBe("typing…");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How do you show an array of data as elements of markup?",
      options: [
        "Call `map` and return markup for every element",
        "Write `{array}`, and React will work it out",
        "Use a `for` loop right inside JSX",
        "It cannot be done",
      ],
      correct: 0,
      explanation:
        "`map` turns an array of data into an array of elements. React knows how to show such arrays.",
    },
    {
      prompt: "What is the attribute `key` on the elements of a list for?",
      options: [
        "To paint the elements different colours",
        "So that React can tell the elements apart when the list changes",
        "To forbid removing elements",
        "To set the sorting order",
      ],
      correct: 1,
      explanation:
        "From the key React knows which element was added, removed or moved, and updates only the ones it has to.",
    },
    {
      prompt: "What is usually NOT recommended as a `key`?",
      options: [
        "A unique identifier from the data",
        "The number of the element in the array, if the list can change",
        "A unique user name",
        "The article number of a product",
      ],
      correct: 1,
      explanation:
        "When elements are added, removed or reordered, the indexes shift, and React mixes up which element is which. Take a stable identifier.",
    },
    {
      prompt: "What does `{isAdmin && <AdminPanel />}` show?",
      options: [
        "`AdminPanel`, always",
        "`AdminPanel`, only if `isAdmin` is true",
        "`AdminPanel`, only if `isAdmin` is false",
        "An error: it cannot be written like that",
      ],
      correct: 1,
      explanation:
        "The operator `&&` returns its right-hand side only when the left-hand side is true. Otherwise nothing appears in the markup.",
    },
    {
      prompt: "How do you write “one or the other” right inside JSX?",
      options: [
        '`{if (a) "yes" else "no"}`',
        '`{a ? "yes" : "no"}`',
        '`{a switch "yes"}`',
        '`{either(a, "yes", "no")}`',
      ],
      correct: 1,
      explanation:
        "Curly braces allow only expressions, and `if` is a statement. The ternary operator `? :` is there for a choice between two values.",
    },
  ],
};
