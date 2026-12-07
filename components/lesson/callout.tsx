import { Lightbulb, Quote, TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const kinds = {
  tip: { icon: Lightbulb, box: "border-success/40 bg-success/10" },
  warning: { icon: TriangleAlert, box: "border-warning/40 bg-warning/10" },
  // A comparison with something from everyday life.
  analogy: { icon: Quote, box: "border-primary/50 bg-primary/10" },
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
  const { icon: Icon, box } = kinds[type];

  return (
    <aside className={cn("my-6 rounded-3xl border p-5", box)}>
      <p className="mb-1 flex items-center gap-2 font-heading font-semibold">
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {title ?? t(type)}
      </p>
      <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0">{children}</div>
    </aside>
  );
}
