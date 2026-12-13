import type { ReactNode } from "react";
import { StatusShape } from "@/components/games/status-shape";
import { PageHeader, PageLead, PageShell, PageTitle } from "@/components/page";
import { ProblemIllustration } from "@/components/problem-illustration";

type ProblemPageProps = {
  title: string;
  // What happened, and what it means for the learner.
  children: ReactNode;
  // The ways out: links and buttons.
  actions: ReactNode;
  kind: "lost" | "broken";
  // The rule's folio: the status the page answers with ("404"), or the word for it ("Error").
  code: string;
};

// A page that stands in for one that could not be shown: an address that leads nowhere, or an
// error while rendering. The medallion and the words share the grid as five columns and seven on a
// tablet and wider; on a phone the words come first, so the way out is on the first screen.
export function ProblemPage({ title, children, actions, kind, code }: ProblemPageProps) {
  return (
    <PageShell className="min-h-[60vh] justify-center">
      <div className="grid items-center gap-8 md:grid-cols-12 md:gap-6">
        <div className="flex justify-center md:order-first md:col-span-5">
          <ProblemIllustration kind={kind} />
        </div>
        <div className="order-first flex flex-col gap-6 md:col-span-7">
          <PageHeader
            folio={
              // A status is a shape and a word, never colour alone: citron ▲ for an address to
              // check, pomegranate ■ for an error.
              <span className="flex items-center gap-2">
                <StatusShape status={kind === "lost" ? "check" : "error"} className="size-2.5" />
                {code}
              </span>
            }
          >
            <PageTitle className="text-display">{title}</PageTitle>
            <PageLead>{children}</PageLead>
          </PageHeader>
          <div className="flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </PageShell>
  );
}
