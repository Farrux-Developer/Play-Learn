import type { Lesson } from "@/content/schema";

export const textLinksImages: Lesson = {
  id: "web-text-links-images",
  slug: "text-links-images",
  title: "Text, lists, links and pictures",
  summary: "How to mark words out, make lists, and add links and images to a page.",
  minutes: 35,
  tasks: [
    {
      id: "web-text-links-images-1",
      type: "web",
      title: "Two lists",
      prompt: `Under the heading “Plans for the weekend”, make a bulleted list \`ul\` of at least three items.
Under the heading “How to make tea”, make a numbered list \`ol\` of at least three steps.
Every item is an \`li\` element.`,
      hints: [
        "Items are written like this: `<ul><li>A walk</li><li>A film</li></ul>`.",
        "`ol` differs from `ul` in one thing only: the browser puts the numbers in itself.",
      ],
      starter: {
        html: "<h2>Plans for the weekend</h2>\n\n<h2>How to make tea</h2>\n",
        css: "",
      },
      solution: {
        html: `<h2>Plans for the weekend</h2>
<ul>
  <li>A walk in the park</li>
  <li>A film with friends</li>
  <li>Tidying the balcony</li>
</ul>

<h2>How to make tea</h2>
<ol>
  <li>Boil the water</li>
  <li>Put the tea leaves in a cup</li>
  <li>Pour the water in and wait five minutes</li>
</ol>
`,
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "A bulleted list of three items",
          selector: "ul > li",
          min: 3,
        },
        {
          type: "element",
          label: "A numbered list of three steps",
          selector: "ol > li",
          min: 3,
        },
        { type: "element", label: "The headings are still in place", selector: "h2", count: 2 },
      ],
    },
    {
      id: "web-text-links-images-2",
      type: "web",
      title: "A link to the reference",
      prompt: `Turn the word “reference” into a link to the MDN site:
\`https://developer.mozilla.org/en-US/\`. The link has to stay inside the paragraph.`,
      hints: [
        'A link is the `a` tag with the `href` attribute: `<a href="https://example.com">text</a>`.',
        "Wrap only the word “reference” in the `a` tag, not the whole paragraph.",
      ],
      starter: {
        html: "<p>If you forget how a tag works, look it up in the MDN reference.</p>\n",
        css: "",
      },
      solution: {
        html: '<p>If you forget how a tag works, look it up in the MDN <a href="https://developer.mozilla.org/en-US/">reference</a>.</p>\n',
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "The link leads to developer.mozilla.org",
          selector: 'p a[href^="https://developer.mozilla.org"]',
        },
        {
          type: "text",
          label: "The word “reference” has become the link",
          selector: "p a",
          includes: "reference",
        },
        {
          type: "text",
          label: "The paragraph has kept all of its text",
          selector: "p",
          includes: "look it up in the MDN reference",
        },
      ],
    },
    {
      id: "web-text-links-images-3",
      type: "web",
      title: "A picture with a caption",
      prompt: `Show the picture \`/lessons/cat.svg\`. For that you need a \`figure\` element, and in it:
- an \`img\` with the address of the picture in \`src\` and a description in \`alt\` (describe what is drawn);
- a \`figcaption\`, the caption under the picture.`,
      hints: [
        'A picture: `<img src="address" alt="description">`. `img` has no closing tag.',
        "`figure` is the wrapper around both. Inside it comes `img` first, then `figcaption`.",
      ],
      starter: { html: "<h2>Our mascot</h2>\n", css: "" },
      solution: {
        html: `<h2>Our mascot</h2>
<figure>
  <img src="/lessons/cat.svg" alt="A ginger cat with green eyes is looking at you">
  <figcaption>The mascot of our club is Marmalade the cat</figcaption>
</figure>
`,
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "The picture is inside figure",
          selector: 'figure > img[src="/lessons/cat.svg"]',
        },
        {
          type: "attribute",
          label: "The picture has an alt description",
          selector: "figure img",
          name: "alt",
        },
        {
          type: "element",
          label: "There is a figcaption under the picture",
          selector: "figure > figcaption",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "How does a numbered list `ol` differ from a bulleted list `ul`?",
      options: [
        "The browser puts numbers before the items instead of dots",
        "Links cannot be written inside `ol`",
        "`ol` shows the items in reverse order",
        "It does not: the tag names are interchangeable",
      ],
      correct: 0,
      explanation:
        "Both lists are made of `li` elements. The only difference is how the browser decorates them: with dots or with numbers.",
    },
    {
      prompt: "Which attribute holds the address a link leads to?",
      options: ["`src`", "`href`", "`alt`", "`link`"],
      correct: 1,
      explanation:
        "`href` stands for *hypertext reference*. `src`, in turn, gives the source of a picture.",
    },
    {
      prompt: "What is the `alt` attribute of a picture for?",
      options: [
        "To make the picture load faster",
        "To change the size of the picture",
        "To describe the picture in words: for blind people, and in case it did not load",
        "To forbid downloading the picture",
      ],
      correct: 2,
      explanation:
        "Screen readers read `alt` aloud, and the browser shows it in place of a broken picture.",
    },
    {
      prompt: "Which of these addresses is relative?",
      options: [
        "`https://example.com/cat.png`",
        "`//example.com/cat.png`",
        "`images/cat.png`",
        "`mailto:me@example.com`",
      ],
      correct: 2,
      explanation:
        "A relative address is counted from the place where the page itself lies: “go into the images folder and take cat.png”.",
    },
    {
      prompt: "Which fragment makes the word “prices” a link?",
      options: [
        "`<a>https://shop.example/prices</a>`",
        '`<a href="https://shop.example/prices">prices</a>`',
        '`<link href="https://shop.example/prices">prices</link>`',
        '`<href="https://shop.example/prices">prices</href>`',
      ],
      correct: 1,
      explanation:
        "The `a` tag with the `href` attribute, and between the tags the visible text of the link.",
    },
  ],
};
