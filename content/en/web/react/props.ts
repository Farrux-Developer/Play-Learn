import type { Lesson } from "@/content/schema";

export const props: Lesson = {
  id: "web-props",
  slug: "props",
  title: "Props and nested content",
  summary: "How to pass data from one component to another and make components general.",
  minutes: 40,
  tasks: [
    {
      id: "web-props-1",
      type: "code",
      language: "jsx",
      title: "A personal greeting",
      prompt: `The component \`Greeting\` receives the prop \`name\` and shows an \`h2\` heading
with the text “Hello, <name>!”. For \`name="Anna"\`, for example, it is “Hello, Anna!”.`,
      hints: [
        "Props arrive in the function as one object: `function Greeting(props) { … props.name … }`.",
        "It is handier to take what you need right in the brackets: `function Greeting({ name }) { … }`.",
      ],
      starter: "function Greeting() {\n  // Show “Hello, <name>!”\n}\n",
      solution: "function Greeting({ name }) {\n  return <h2>Hello, {name}!</h2>;\n}\n",
      tests: [
        {
          name: "It greets Anna",
          code: 'const view = await render(Greeting, { name: "Anna" }); expect(view.text("h2")).toBe("Hello, Anna!");',
        },
        {
          name: "It greets someone else",
          code: 'const view = await render(Greeting, { name: "Leo" }); expect(view.text("h2")).toBe("Hello, Leo!");',
        },
      ],
    },
    {
      id: "web-props-2",
      type: "code",
      language: "jsx",
      title: "A product card",
      prompt: `Write the component \`ProductCard\` with the props \`title\` and \`price\`. It returns
a \`div\` with the class \`product\`, which holds:
- an \`h3\` heading with the name;
- a paragraph \`p\` with the price in the form “1200 pounds”.

If no price is passed, show “price on request” (a default value for the prop).`,
      hints: [
        'A default value is set where the props are taken apart: `function ProductCard({ title, price = "price on request" })`.',
        "A price in pounds: `<p>{price} pounds</p>`. But “price on request” does not need the word “pounds”: think how to return a different text.",
      ],
      starter: "function ProductCard() {\n  // Your code\n}\n",
      solution: `function ProductCard({ title, price }) {
  const label = price === undefined ? "price on request" : \`\${price} pounds\`;

  return (
    <div className="product">
      <h3>{title}</h3>
      <p>{label}</p>
    </div>
  );
}
`,
      tests: [
        {
          name: "It shows the name and the price",
          code: 'const view = await render(ProductCard, { title: "Kettle", price: 1200 }); expect(view.text(".product h3")).toBe("Kettle"); expect(view.text(".product p")).toBe("1200 pounds");',
        },
        {
          name: "Without a price it says “price on request”",
          code: 'const view = await render(ProductCard, { title: "Kettle" }); expect(view.text(".product p")).toBe("price on request");',
        },
      ],
    },
    {
      id: "web-props-3",
      type: "code",
      language: "jsx",
      title: "A panel with content",
      prompt: `Make a general wrapper, \`Panel\`. It accepts a \`title\` and **nested content**
(\`children\`), and returns a \`section\` with the class \`panel\`: first an \`h2\` heading with the \`title\`,
and under it everything that was put inside the panel.`,
      hints: [
        "Everything written between the tags `<Panel>…</Panel>` arrives in the special prop `children`.",
        "Show it with curly braces: `{children}`.",
      ],
      starter: "function Panel() {\n  // Your code\n}\n",
      solution: `function Panel({ title, children }) {
  return (
    <section className="panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}
`,
      tests: [
        {
          name: "The heading of the panel is shown",
          code: 'const view = await render(Panel, { title: "News" }); expect(view.text("section.panel > h2")).toBe("News");',
        },
        {
          name: "The nested content is inside the panel",
          code: 'const inner = React.createElement("p", null, "Inside the panel"); const view = await render(Panel, { title: "News", children: inner }); expect(view.text("section.panel p")).toBe("Inside the panel");',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How does a component get data from its parent?",
      options: [
        "Through props",
        "Through global variables",
        "Through CSS classes",
        "It does not: a component knows everything itself",
      ],
      correct: 0,
      explanation:
        "Props are the “arguments” of a component. The parent writes them as attributes in the markup, and the component receives them as an object.",
    },
    {
      prompt: 'What does `<Avatar size={48} name="Anna" />` mean?',
      options: [
        "The component `Avatar` gets the props `size` (the number 48) and `name` (the string “Anna”)",
        "The component gets two identical texts",
        "It is an error: numbers cannot be passed",
        "It creates two components",
      ],
      correct: 0,
      explanation:
        "Strings can be written in quotes, and everything else, such as numbers, arrays and functions, goes in curly braces.",
    },
    {
      prompt: 'Can props be changed inside a component (`props.name = "Leo"`)?',
      options: [
        "Yes, it is the main way to change data",
        "No: props are read-only, and it is the parent that changes them",
        "Yes, but only numbers",
        "Yes, but only in arrow functions",
      ],
      correct: 1,
      explanation:
        "Data in React flows from top to bottom and is read-only. For a value to change, it is kept in state (the next lessons are about that).",
    },
    {
      prompt: "What is `children`?",
      options: [
        "The list of the project's child files",
        "The content written between the opening and the closing tag of a component",
        "The name of a style",
        "The number of props a component has",
      ],
      correct: 1,
      explanation:
        "In `<Panel>text</Panel>` the word “text” ends up in `props.children`. That is how wrappers for any content are made.",
    },
    {
      prompt: "What happens when a prop is not passed?",
      options: [
        "React puts in an empty string itself",
        "The prop is `undefined`, unless it has a default value",
        "The whole application breaks",
        "React takes the value from a neighbouring component",
      ],
      correct: 1,
      explanation:
        "A prop that was left out is `undefined`. That is why optional props get a default value: `function Card({ size = 16 })`.",
    },
  ],
};
