import type { ComponentProps, ReactNode } from "react";
import { Khatam } from "@/components/khatam";
import { cn } from "@/lib/utils";

// The frame every page shares: one column as wide as the header, the same padding around it and
// the same gap between its sections.
export function PageShell({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      className={cn("mx-auto flex w-full max-w-page flex-col gap-8 px-4 py-8", className)}
      {...props}
    />
  );
}

// The page's column inside a PageShell that reaches the window's edges (`max-w-none px-0`), for
// what follows a full-bleed section: the home page's hero is the one.
export function PageColumn({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("mx-auto flex w-full max-w-page flex-col gap-8 px-4", className)}
      {...props}
    />
  );
}

type SectionRuleProps = {
  // The folio: what the section is, in a word or two ("Yoʻnalishlar"), set as a label under the
  // line. Without one the rule is the line alone.
  label?: ReactNode;
  // The section's place on the page, written as two digits before the label: 1 is "01".
  index?: number;
  className?: string;
};

// The section rule, which opens every section of a page: a hairline with a small gilt khatam at its
// start, then the folio, "01 — Yoʻnalishlar". It is one of the three places the khatam appears
// (docs/superpowers/specs/2026-12-11-redesign-design.md, "Signature details"). The line and the
// mark are decoration; the folio is read, and the heading after it names the section.
export function SectionRule({ label, index, className }: SectionRuleProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div aria-hidden="true" className="flex items-center gap-2">
        <Khatam variant="solid" className="size-2 shrink-0 text-gilt" />
        <span className="h-px flex-1 bg-border" />
      </div>
      {label !== undefined && (
        <p className="flex items-center gap-2 text-label text-muted-foreground uppercase">
          {index !== undefined && (
            <>
              <span className="tabular-nums">{String(index).padStart(2, "0")}</span>
              {/* The dash between the index and the word, drawn: one hairline, in every language. */}
              <span aria-hidden="true" className="h-px w-4 bg-current" />
            </>
          )}
          <span>{label}</span>
        </p>
      )}
    </div>
  );
}

// The title and the opening text of a page, as one block, under the section rule. `folio` is the
// rule's label: what kind of page this is ("Learning tracks"), or the status of a problem ("404").
// The rule is drawn only with its label: a bare hairline would sit just under the header's own.
// A header that is a band card (a track, a lesson) has no folio: its tile band opens it.
export function PageHeader({
  className,
  folio,
  index,
  children,
  ...props
}: ComponentProps<"header"> & { folio?: ReactNode; index?: number }) {
  return (
    <header className={cn("flex flex-col gap-3", className)} {...props}>
      {folio !== undefined && <SectionRule label={folio} index={index} className="mb-1" />}
      {children}
    </header>
  );
}

export function PageTitle({ className, ...props }: ComponentProps<"h1">) {
  return <h1 className={cn("text-title", className)} {...props} />;
}

export function PageLead({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn("max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg", className)}
      {...props}
    />
  );
}
