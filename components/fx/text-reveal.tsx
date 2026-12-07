import type { ElementType } from "react";
import { cn } from "@/lib/utils";

// A heading whose words rise into place one after another as it scrolls into view. Only for what
// lies below the fold: on screen at load, every word is already past its range and shows whole. A
// screen reader reads the text as one, from the label.
export function TextReveal({
  as: Tag = "h2",
  text,
  className,
  id,
}: {
  as?: ElementType;
  text: string;
  className?: string;
  id?: string;
}) {
  const words = text.split(" ");

  return (
    <Tag id={id} className={className} aria-label={text}>
      {words.map((word, index) => (
        // Words repeat, so their place is the key.
        <span
          key={index}
          aria-hidden="true"
          className={cn("reveal-word inline-block")}
          style={{ "--i": index } as React.CSSProperties}
        >
          {word}
          {index < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}
