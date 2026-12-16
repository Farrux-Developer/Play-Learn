import { ShapedText } from "@/components/games/status-shape";
import { type Inline, parseInline, parseRichText } from "@/lib/rich-text";

function Parts({ parts }: { parts: Inline[] }) {
  return parts.map((part, index) =>
    part.code ? (
      <code key={index} className="rounded-xs bg-muted px-1.5 py-0.5 font-mono text-[0.875em]">
        {part.text}
      </code>
    ) : (
      <ShapedText key={index} text={part.text} />
    ),
  );
}

// One line with `code` in it, for places where only inline elements may go, such as labels.
export function RichLine({ text }: { text: string }) {
  return (
    <span>
      <Parts parts={parseInline(text)} />
    </span>
  );
}

// A task prompt, hint or explanation: paragraphs, lists and code.
export function RichText({ text }: { text: string }) {
  return (
    <div className="flex flex-col gap-3 leading-7">
      {parseRichText(text).map((block, index) => {
        if (block.type === "code") {
          return (
            <pre
              key={index}
              tabIndex={0}
              className="overflow-x-auto rounded-tile border bg-background p-4 text-sm leading-6"
            >
              <code>{block.code}</code>
            </pre>
          );
        }
        if (block.type === "list") {
          return (
            <ul key={index} className="list-disc space-y-1 pl-6">
              {block.items.map((item, position) => (
                <li key={position}>
                  <Parts parts={item} />
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index}>
            <Parts parts={block.parts} />
          </p>
        );
      })}
    </div>
  );
}
