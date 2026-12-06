import { Compass, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { PageLead, PageShell, PageTitle } from "@/components/page";

type ProblemPageProps = {
  // An address that leads nowhere, or a page that failed: each has its own sign.
  kind: "missing" | "failed";
  title: string;
  // What happened, and what it means for the learner.
  children: ReactNode;
  // The ways out: links and buttons.
  actions: ReactNode;
};

// A page that stands in for one that could not be shown: an address that leads nowhere, or an
// error while rendering. Its sign floats in a ring of the four directions' colours.
export function ProblemPage({ kind, title, children, actions }: ProblemPageProps) {
  const Icon = kind === "missing" ? Compass : TriangleAlert;

  return (
    <PageShell className="min-h-[60vh] items-center justify-center gap-6 text-center">
      <div aria-hidden="true" className="relative flex size-28 items-center justify-center">
        <span className="absolute inset-0 rounded-full bg-conic from-web via-ai via-backend to-game opacity-80 blur-xl" />
        <span className="icon-bob relative flex size-20 items-center justify-center rounded-full border bg-card text-ai-ink">
          <Icon className="size-10" strokeWidth={1.5} />
        </span>
      </div>
      <div className="flex flex-col items-center gap-3">
        <PageTitle>{title}</PageTitle>
        <PageLead>{children}</PageLead>
      </div>
      <div className="flex flex-wrap justify-center gap-3">{actions}</div>
    </PageShell>
  );
}
