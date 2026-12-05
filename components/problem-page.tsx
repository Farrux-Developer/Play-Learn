import type { ReactNode } from "react";
import { PageLead, PageShell, PageTitle } from "@/components/page";

type ProblemPageProps = {
  title: string;
  // What happened, and what it means for the learner.
  children: ReactNode;
  // The ways out: links and buttons.
  actions: ReactNode;
};

// A page that stands in for one that could not be shown: an address that leads nowhere, or an
// error while rendering.
export function ProblemPage({ title, children, actions }: ProblemPageProps) {
  return (
    <PageShell className="min-h-[60vh] items-center justify-center gap-6 text-center">
      <div className="flex flex-col items-center gap-3">
        <PageTitle>{title}</PageTitle>
        <PageLead>{children}</PageLead>
      </div>
      <div className="flex flex-wrap justify-center gap-3">{actions}</div>
    </PageShell>
  );
}
