// "Code under the hood" of Coder City: the learner's page as the one file a browser would open, with
// their HTML, CSS and JavaScript in their places. Code only, the same in every language.

const indented = (text: string, by: number) =>
  text
    .trimEnd()
    .split("\n")
    .map((line) => (line === "" ? line : " ".repeat(by) + line))
    .join("\n");

export function hoodOfCity({
  html,
  css,
  code,
}: {
  html: string;
  css: string;
  code?: string;
}): string {
  return [
    "<!doctype html>",
    '<html lang="uz">',
    "  <head>",
    '    <meta charset="utf-8" />',
    "    <title>Coder City</title>",
    "    <style>",
    indented(css, 6),
    "    </style>",
    "  </head>",
    "  <body>",
    indented(html, 4),
    ...(code === undefined
      ? []
      : ['    <script type="module">', indented(code, 6), "    </script>"]),
    "  </body>",
    "</html>",
  ].join("\n");
}
