import { Lightbulb, Quote, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const kinds = {
  tip: { title: "Совет", icon: Lightbulb, box: "border-success/40 bg-success/10" },
  warning: { title: "Важно", icon: TriangleAlert, box: "border-warning/40 bg-warning/10" },
  // A comparison with something from everyday life.
  analogy: { title: "Простыми словами", icon: Quote, box: "border-primary/50 bg-primary/10" },
};

type CalloutProps = {
  type?: keyof typeof kinds;
  title?: string;
  children: ReactNode;
};

// A highlighted box in lesson theory: <Callout type="tip">…</Callout>.
export function Callout({ type = "tip", title, children }: CalloutProps) {
  const { icon: Icon, box, title: defaultTitle } = kinds[type];

  return (
    <aside className={cn("my-5 rounded-xl border p-4", box)}>
      <p className="mb-1 flex items-center gap-2 font-heading font-semibold">
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        {title ?? defaultTitle}
      </p>
      <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0">{children}</div>
    </aside>
  );
}
