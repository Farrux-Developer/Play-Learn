import type { Lesson } from "@/content/schema";

export const formsSemantics: Lesson = {
  id: "web-forms-semantics",
  slug: "forms-semantics",
  title: "Blocks with meaning, and forms",
  summary: "How to divide a page into parts that mean something, and build a form to fill in.",
  minutes: 40,
  tasks: [
    {
      id: "web-forms-semantics-1",
      type: "web",
      title: "The frame of a site",
      prompt: `Build a page out of blocks with meaning:
- a \`header\` with an \`h1\` heading and a navigation \`nav\` that has at least two links;
- a \`main\` with an \`h2\` subheading and a paragraph \`p\`;
- a \`footer\` with a paragraph about copyright.`,
      hints: [
        "The blocks follow one another: `<header>…</header><main>…</main><footer>…</footer>`.",
        "The links of a menu are ordinary `a` tags gathered inside `nav`.",
      ],
      starter: { html: "<!-- Build the frame here -->\n", css: "" },
      solution: {
        html: `<header>
  <h1>The Tea Lovers Club</h1>
  <nav>
    <a href="/">Home</a>
    <a href="/sorts">Varieties</a>
  </nav>
</header>
<main>
  <h2>About our club</h2>
  <p>We meet on Saturdays and taste new varieties.</p>
</main>
<footer>
  <p>© 2026 The Tea Lovers Club</p>
</footer>
`,
        css: "",
      },
      checks: [
        { type: "element", label: "header has an h1 heading", selector: "header h1" },
        {
          type: "element",
          label: "The navigation has at least two links",
          selector: "header nav a",
          min: 2,
        },
        { type: "element", label: "main has an h2 subheading", selector: "main h2" },
        { type: "element", label: "main has a paragraph", selector: "main p" },
        { type: "element", label: "There is a footer with a paragraph", selector: "footer p" },
      ],
    },
    {
      id: "web-forms-semantics-2",
      type: "web",
      title: "A subscription form",
      prompt: `Make a \`form\`:
- a \`label\` tied by the attribute \`for="email"\` to an \`input\` field that has \`id="email"\`, \`type="email"\` and a \`name\` that is not empty;
- a \`<button type="submit">\` with any text.`,
      hints: [
        'How a label and a field are tied: `<label for="email">…</label>` and `<input id="email" …>`, where the values of `for` and `id` are the same.',
        'A field for an email address has `type="email"`: the browser itself checks that the text has an “@”.',
      ],
      starter: { html: "<h2>Subscribe to the news</h2>\n", css: "" },
      solution: {
        html: `<h2>Subscribe to the news</h2>
<form>
  <label for="email">Your email</label>
  <input id="email" name="email" type="email">
  <button type="submit">Subscribe</button>
</form>
`,
        css: "",
      },
      checks: [
        { type: "element", label: "There is a form", selector: "form", count: 1 },
        {
          type: "element",
          label: "The label is tied to the field with the id email",
          selector: 'form label[for="email"]',
        },
        {
          type: "attribute",
          label: "The email field has the type email",
          selector: "input#email",
          name: "type",
          value: "email",
        },
        {
          type: "attribute",
          label: "The field has a name",
          selector: "input#email",
          name: "name",
        },
        {
          type: "element",
          label: "There is a submit button",
          selector: 'form button[type="submit"]',
        },
      ],
    },
    {
      id: "web-forms-semantics-3",
      type: "web",
      title: "A member's questionnaire",
      prompt: `Complete the questionnaire form:
- a drop-down list \`select\` with \`name="city"\` and at least three \`option\` choices;
- a checkbox: an \`input\` with \`type="checkbox"\`, **inside** its own \`label\`;
- a multi-line field \`textarea\` with a \`name\`;
- at least one field has to be required: the attribute \`required\`.`,
      hints: [
        'A list: `<select name="city"><option>Leeds</option><option>York</option></select>`.',
        'A label can wrap a checkbox: `<label><input type="checkbox"> I agree</label>`.',
        'An attribute without a value: `<input name="fio" required>`.',
      ],
      starter: {
        html: '<form>\n  <label>Name <input name="fio" type="text"></label>\n  <!-- Add the rest -->\n  <button type="submit">Send</button>\n</form>\n',
        css: "",
      },
      solution: {
        html: `<form>
  <label>Name <input name="fio" type="text" required></label>
  <label>City
    <select name="city">
      <option>Leeds</option>
      <option>York</option>
      <option>Bath</option>
    </select>
  </label>
  <label>About you <textarea name="about"></textarea></label>
  <label><input type="checkbox" name="agree"> I agree to the rules</label>
  <button type="submit">Send</button>
</form>
`,
        css: "",
      },
      checks: [
        {
          type: "element",
          label: "A drop-down list city with three choices",
          selector: 'select[name="city"] option',
          min: 3,
        },
        {
          type: "element",
          label: "A checkbox inside a label",
          selector: 'label > input[type="checkbox"]',
        },
        { type: "attribute", label: "textarea has a name", selector: "textarea", name: "name" },
        { type: "element", label: "There is a required field", selector: "[required]" },
      ],
    },
  ],
  quiz: [
    {
      prompt: "What are the tags `header`, `main` and `footer` for?",
      options: [
        "They change the colour of a block on the page",
        "They tell browsers and screen readers what part a piece of the page plays",
        "Without them the page will not open",
        "They make pictures load faster",
      ],
      correct: 1,
      explanation:
        "From these tags, search engines and programs for blind people learn how a page is built: where the menu is, where the main content is, where the footer is.",
    },
    {
      prompt: "How is a label tied to an input field through attributes?",
      options: [
        '`<label for="nick">` and `<input id="nick">`',
        '`<label id="nick">` and `<input for="nick">`',
        '`<label name="nick">` and `<input name="nick">`',
        "It is not: they tie themselves",
      ],
      correct: 0,
      explanation:
        "The value of `for` on the label has to be the same as the `id` of the field. Then a click on the label puts the cursor into the field.",
    },
    {
      prompt: 'What changes when a field gets `type="email"`?',
      options: [
        "The browser sends the email itself",
        "The field becomes required",
        "The browser checks that an email address was typed, and a phone shows a keyboard that suits it",
        "Nothing: the type only affects the colour",
      ],
      correct: 2,
      explanation:
        "The type of a field tells the browser what is being typed. It checks for the “@” and picks a fitting keyboard on its own.",
    },
    {
      prompt: "What is the `name` attribute of a form field for?",
      options: [
        "To colour the field",
        "So that the value arrives under that name when the form is sent",
        "To tie the field to its label",
        "So that the field does not vanish when the page is reloaded",
      ],
      correct: 1,
      explanation:
        "A form sends pairs of a name and a value. A field without `name` is simply left out of what is sent.",
    },
    {
      prompt: "Which tag suits a text of many lines, such as a review or a comment?",
      options: ['`<input type="text">`', "`<textarea>`", "`<select>`", "`<label>`"],
      correct: 1,
      explanation:
        "An `input` of the type text is for one line, and `textarea` is for a long text.",
    },
  ],
};
