import type { ReactNode } from "react";
import { Aurora } from "@/components/fx/aurora";
import { PageLead, PageShell, PageTitle } from "@/components/page";
import { ProblemIllustration } from "@/components/problem-illustration";

type ProblemPageProps = {
  title: string;
  // What happened, and what it means for the learner.
  children: ReactNode;
  // The ways out: links and buttons.
  actions: ReactNode;
  kind: "lost" | "broken";
};

// A page that stands in for one that could not be shown: an address that leads nowhere, or an
// error while rendering.
export function ProblemPage({ title, children, actions, kind }: ProblemPageProps) {
  return (
    <PageShell className="relative isolate min-h-[60vh] items-center justify-center gap-6 text-center">
      <Aurora className="inset-x-0 top-0" />
      <ProblemIllustration kind={kind} />
      <div data-aurora-copy className="flex flex-col items-center gap-3">
        <PageTitle>{title}</PageTitle>
        <PageLead>{children}</PageLead>
      </div>
      <div className="flex flex-wrap justify-center gap-3">{actions}</div>
    </PageShell>
  );
}
