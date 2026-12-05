import type { Lesson } from "@/content/schema";

export const firstPage: Lesson = {
  id: "web-first-page",
  slug: "first-page",
  title: "Your first web page",
  summary: "What HTML is, what a page is made of, and how to write your first one.",
  minutes: 35,
  tasks: [
    {
      id: "web-first-page-1",
      type: "web",
      title: "Say hello to the world",
      prompt: `Do two things:
- write a first-level heading \`h1\` with the text “Hello, world!”;
- under it, add a paragraph \`p\` that contains the word “learning”.`,
      hints: [
        "A heading is written like this: `<h1>Text</h1>`. A paragraph is the same, but with the `p` tag.",
        "Every element has to be closed: the closing tag has a slash, for example `</p>`.",
      ],
      starter: { html: "<!-- Write the heading and the paragraph here -->\n", css: "" },
      solution: {
        html: "<h1>Hello, world!</h1>\n<p>Today I am learning to make web pages.</p>\n",
        css: "",
      },
      checks: [
        { type: "element", label: "The page has one h1 heading", selector: "h1", count: 1 },
        {
          type: "text",
          label: "The heading says “Hello, world!”",
          selector: "h1",
          includes: "Hello, world!",
        },
        { type: "element", label: "There is a paragraph", selector: "p" },
        {
          type: "text",
          label: "The paragraph has the word “learning”",
          selector: "p",
          includes: "learning",
        },
      ],
    },
    {
      id: "web-first-page-2",
      type: "web",
      title: "A page about something you love doing",
      prompt: `Tell the reader about your hobby. You need:
- one \`h1\` heading with the name of the hobby;
- two \`h2\` subheadings, for example “Why I like it” and “How to start”;
- a paragraph \`p\` with your story right after each \`h2\`.`,
      hints: [
        "The elements follow one another: `h1`, then `h2`, then `p`, then `h2` and `p` again.",
        "A second-level heading: `<h2>How to start</h2>`.",
      ],
      starter: { html: "<h1>My hobby</h1>\n", css: "" },
      solution: {
        html: `<h1>Drawing</h1>
<h2>Why I like it</h2>
<p>A whole world grows out of an empty sheet of paper.</p>
<h2>How to start</h2>
<p>Take a pencil and draw for ten minutes a day.</p>
`,
        css: "",
      },
      checks: [
        { type: "element", label: "One main h1 heading", selector: "h1", count: 1 },
        { type: "element", label: "Two h2 subheadings", selector: "h2", count: 2 },
        {
          type: "element",
          label: "A paragraph follows each h2",
          selector: "h2 + p",
          count: 2,
        },
      ],
    },
    {
      id: "web-first-page-3",
      type: "web",
      title: "The full skeleton of a page",
      prompt: `Write the whole document:
- \`<!DOCTYPE html>\` on the first line;
- an \`html\` element with the attribute \`lang="en"\`;
- inside it, a \`head\` with \`<meta charset="utf-8">\` and the \`title\` “My first page”;
- and a \`body\` with an \`h1\` heading.`,
      hints: [
        'The order is: `<!DOCTYPE html>`, `<html lang="en">`, `<head>…</head>`, `<body>…</body>`, `</html>`.',
        "`title` and `meta` go inside `head`, and everything visible goes inside `body`.",
      ],
      starter: { html: "<!DOCTYPE html>\n<html>\n\n</html>\n", css: "" },
      solution: {
        html: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>My first page</title>
  </head>
  <body>
    <h1>This is my page</h1>
  </body>
</html>
`,
        css: "",
      },
      checks: [
        { type: "doctype", label: "The document starts with <!DOCTYPE html>" },
        {
          type: "attribute",
          label: "The language of the page is English",
          selector: "html",
          name: "lang",
          value: "en",
        },
        {
          type: "element",
          label: "The encoding is given in head",
          selector: "head meta[charset]",
        },
        {
          type: "text",
          label: "The name of the tab is set in head",
          selector: "head title",
          includes: "My first page",
        },
        { type: "element", label: "body has an h1 heading", selector: "body h1" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What is HTML for?",
      options: [
        "To describe what a page is made of: headings, paragraphs, pictures",
        "To do calculations and make decisions",
        "To store users' data on a server",
        "To make the internet connection faster",
      ],
      correct: 0,
      explanation:
        "HTML is a markup language. It describes the structure and meaning of content. Calculations are done by programming languages, such as JavaScript.",
    },
    {
      prompt: "How is a paragraph written correctly?",
      options: ["`<p>Text<p>`", "`<p>Text</p>`", "`<paragraph>Text</paragraph>`", "`p{Text}`"],
      correct: 1,
      explanation:
        "The opening tag `<p>`, then the content, then the closing tag `</p>` with a slash.",
    },
    {
      prompt: "What does a visitor see in the browser window itself?",
      options: [
        "The content of the `head` element",
        "The content of the `title` element",
        "The content of the `body` element",
        "Only the text of the comments",
      ],
      correct: 2,
      explanation:
        "Everything visible is in `body`. `head` holds information about the page: the encoding, the name of the tab, the links to styles.",
    },
    {
      prompt: 'Why is `<meta charset="utf-8">` written in `head`?',
      options: [
        "So that the page opens faster",
        "So that letters of every alphabet are shown correctly",
        "To give the page its name",
        "To protect the page with a password",
      ],
      correct: 1,
      explanation:
        "The encoding tells the browser how to turn the bytes of the file into letters. UTF-8 has the characters of every language.",
    },
    {
      prompt: "Which fragment is nested correctly?",
      options: [
        "`<p><strong>Important</p></strong>`",
        "`<p><strong>Important</strong></p>`",
        "`<strong><p>Important</strong></p>`",
        "`<p>strong Important /strong</p>`",
      ],
      correct: 1,
      explanation:
        "Elements nest like boxes inside boxes: the one opened last is closed first.",
    },
  ],
};
