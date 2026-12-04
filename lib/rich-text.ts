// The little markup that task prompts use: paragraphs, "- " lists, `inline code` and fenced
// code blocks. Lesson theory is MDX; prompts stay plain strings.

export type Inline = { code: boolean; text: string };

export type Block =
  | { type: "paragraph"; parts: Inline[] }
  | { type: "list"; items: Inline[][] }
  | { type: "code"; code: string };

export function parseInline(text: string): Inline[] {
  // Splitting on a capturing group puts the code at the odd positions.
  return text
    .split(/`([^`]+)`/)
    .map((part, index) => ({ code: index % 2 === 1, text: part }))
    .filter((part) => part.text !== "");
}

export function parseRichText(text: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let items: string[] = [];
  // The lines of the code block being read, if any.
  let code: string[] | undefined;
  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push({ type: "paragraph", parts: parseInline(paragraph.join(" ")) });
    }
    if (items.length > 0) blocks.push({ type: "list", items: items.map(parseInline) });
    paragraph = [];
    items = [];
  };

  for (const line of text.split("\n")) {
    if (line.trim().startsWith("```")) {
      if (code) {
        blocks.push({ type: "code", code: code.join("\n") });
        code = undefined;
      } else {
        flush();
        code = [];
      }
    } else if (code) {
      code.push(line);
    } else if (line.trim() === "") {
      flush();
    } else if (line.startsWith("- ")) {
      if (paragraph.length > 0) flush();
      items.push(line.slice(2).trim());
    } else {
      if (items.length > 0) flush();
      paragraph.push(line.trim());
    }
  }
  if (code) blocks.push({ type: "code", code: code.join("\n") });
  flush();

  return blocks;
}
