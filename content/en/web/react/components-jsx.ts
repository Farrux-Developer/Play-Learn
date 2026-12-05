import type { Lesson } from "@/content/schema";

export const componentsJsx: Lesson = {
  id: "web-components-jsx",
  slug: "components-jsx",
  title: "Components and JSX",
  summary:
    "What React is for, how to describe an interface with a function and build it out of parts.",
  minutes: 40,
  tasks: [
    {
      id: "web-components-jsx-1",
      type: "code",
      language: "jsx",
      title: "Your first component",
      prompt: `Write the component \`Welcome\`, which shows an \`h1\` heading
with the text “Welcome!”.`,
      hints: [
        "A component is a function whose name starts with a capital letter and which returns markup with `return`.",
        "The markup is written right in the code: `return <h1>Text</h1>;`.",
      ],
      starter: "function Welcome() {\n  // Return the markup\n}\n",
      solution: "function Welcome() {\n  return <h1>Welcome!</h1>;\n}\n",
      tests: [
        {
          name: "Welcome shows the heading “Welcome!”",
          code: 'const view = await render(Welcome); expect(view.text("h1")).toBe("Welcome!");',
        },
      ],
    },
    {
      id: "web-components-jsx-2",
      type: "code",
      language: "jsx",
      title: "Values inside markup",
      prompt: `The component \`Receipt\` has to show a paragraph with the text “Total: 360 pence”.
Work the sum out from the variables \`price\` and \`count\` right inside the component, and put it
into the markup with curly braces.`,
      hints: [
        "Inside markup an expression is written in curly braces: `<p>Sum: {price * count}</p>`.",
        "Mind the spaces: the text has to match completely.",
      ],
      starter: "const price = 120;\nconst count = 3;\n\nfunction Receipt() {\n  // Your code\n}\n",
      solution:
        "const price = 120;\nconst count = 3;\n\nfunction Receipt() {\n  const total = price * count;\n\n  return <p>Total: {total} pence</p>;\n}\n",
      tests: [
        {
          name: "The sum “Total: 360 pence” is shown",
          code: 'const view = await render(Receipt); expect(view.text("p")).toBe("Total: 360 pence");',
        },
      ],
    },
    {
      id: "web-components-jsx-3",
      type: "code",
      language: "jsx",
      title: "Building from parts",
      prompt: `There is a component \`Star\`. Write the component \`Rating\`, which shows
a \`div\` block with the class \`rating\`, and inside it three \`Star\` components.`,
      hints: [
        "Your own component is used like a tag: `<Star />`.",
        "In JSX you write `className` instead of `class`.",
        "A component returns one common element, and everything else is nested in it.",
      ],
      starter:
        'function Star() {\n  return <span className="star">★</span>;\n}\n\nfunction Rating() {\n  // Your code\n}\n',
      solution:
        'function Star() {\n  return <span className="star">★</span>;\n}\n\nfunction Rating() {\n  return (\n    <div className="rating">\n      <Star />\n      <Star />\n      <Star />\n    </div>\n  );\n}\n',
      tests: [
        {
          name: "There is a block with the class rating",
          code: 'const view = await render(Rating); expect(view.findAll("div.rating")).toHaveLength(1);',
        },
        {
          name: "It has three stars inside",
          code: 'const view = await render(Rating); expect(view.findAll(".rating .star")).toHaveLength(3);',
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is a component in React?",
      options: [
        "A function that returns the description of a part of the interface",
        "A separate site inside a site",
        "A file with styles",
        "A table in a database",
      ],
      correct: 0,
      explanation:
        "A component is an ordinary function: it receives data and returns the markup that React shows on the page.",
    },
    {
      prompt: "Why is the name of a component written with a capital letter?",
      options: [
        "It looks nicer; it has no effect on how it works",
        "Otherwise React takes `<welcome />` for an ordinary HTML tag",
        "Functions with a small letter are forbidden in JavaScript",
        "So that the component loads faster",
      ],
      correct: 1,
      explanation:
        "In JSX a tag with a small letter is taken for an HTML element, and one with a capital letter for your component.",
    },
    {
      prompt: "How do you put the value of the variable `title` into markup?",
      options: [
        "`<h1>$title</h1>`",
        "`<h1>{{title}}</h1>`",
        "`<h1>{title}</h1>`",
        "`<h1>title</h1>`",
      ],
      correct: 2,
      explanation: "Curly braces open a “window” into JavaScript inside the markup.",
    },
    {
      prompt: "Which attribute sets a CSS class in JSX?",
      options: ["`class`", "`className`", "`cssClass`", "`styleName`"],
      correct: 1,
      explanation: "`class` is a reserved word in JavaScript, so JSX uses `className`.",
    },
    {
      prompt:
        "What is wrong with this component?\n```\nfunction Info() {\n  return (\n    <h1>Name</h1>\n    <p>Description</p>\n  );\n}\n```",
      options: [
        "`h1` and `p` cannot be used together",
        "A component has to return one root element",
        "A semicolon is missing after `h1`",
        "The name of the function should be longer",
      ],
      correct: 1,
      explanation:
        "Neighbouring elements have to be wrapped in a common one: a `div` or an empty fragment `<>…</>`.",
    },
  ],
};
