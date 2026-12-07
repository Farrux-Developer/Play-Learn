import { Lightbulb, Quote, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const kinds = {
  tip: {
    icon: Lightbulb,
    box: "border-success/30 bg-success/8",
    chip: "bg-success/15 text-success",
  },
  warning: {
    icon: TriangleAlert,
    box: "border-warning/30 bg-warning/8",
    chip: "bg-warning/15 text-warning",
  },
  // A comparison with something from everyday life.
  analogy: { icon: Quote, box: "border-primary/30 bg-primary/8", chip: "bg-primary/15 text-ring" },
};

type CalloutProps = {
  type?: keyof typeof kinds;
  // In place of the kind's own title: "Tip", "Important", "In plain words".
  title?: string;
  children: ReactNode;
};

// A highlighted box in lesson theory: <Callout type="tip">…</Callout>.
export function Callout({ type = "tip", title, children }: CalloutProps) {
  const t = useTranslations("Lesson.callout");
  const { icon: Icon, box, chip } = kinds[type];

  return (
    <aside className={cn("group my-6 rounded-3xl border p-5 shadow-soft sm:p-6", box)}>
      <p className="mb-2 flex items-center gap-2.5 font-heading font-semibold">
        <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg", chip)}>
          <Icon aria-hidden="true" className="icon-wiggle size-4" />
        </span>
        {title ?? t(type)}
      </p>
      <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0">{children}</div>
    </aside>
  );
}
