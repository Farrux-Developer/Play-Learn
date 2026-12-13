import { Lightbulb, Quote } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cardVariants } from "@/components/card";
import { StatusShape } from "@/components/games/status-shape";
import { cn } from "@/lib/utils";

// The kinds of callout differ by their mark and their word, not by a wash of colour: status colours
// mean status and nothing else, so only "Important" carries one, the citron ▲ of "check this".
// A tip is a lamp, a comparison with everyday life a quotation mark, both in gilt, the site's
// one accent.
const marks = {
  tip: <Lightbulb aria-hidden="true" className="size-4 shrink-0 text-gilt" />,
  warning: <StatusShape status="check" />,
  analogy: <Quote aria-hidden="true" className="size-4 shrink-0 text-gilt" />,
};

type CalloutProps = {
  type?: keyof typeof marks;
  // In place of the kind's own title: "Tip", "Important", "In plain words".
  title?: string;
  children: ReactNode;
};

// A set-apart note in lesson theory: <Callout type="tip">…</Callout>. A tile on the page, its kind
// as a label at the top, the text in the reading face below; its inline code keeps its muted chip.
export function Callout({ type = "tip", title, children }: CalloutProps) {
  const t = useTranslations("Lesson.callout");

  return (
    <aside
      data-callout={type}
      className={cn(
        cardVariants({ padding: "none" }),
        "my-6 px-5 py-4 sm:px-6 sm:py-5",
        type === "warning" && "border-warning/40",
      )}
    >
      <p className="mb-2 flex items-center gap-2 text-label text-muted-foreground uppercase">
        {marks[type]}
        {title ?? t(type)}
      </p>
      <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0">{children}</div>
    </aside>
  );
}
