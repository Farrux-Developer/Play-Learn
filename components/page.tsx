import type { ComponentProps, ReactNode } from "react";
import { RiseLines } from "@/components/fx/rise-lines";
import { RealmSync } from "@/components/realm/realm-sync";
import type { Realm } from "@/lib/realms";
import { cn } from "@/lib/utils";

// The frame every page shares: one column as wide as the header, the same padding around it and
// the same gap between its sections. `realm` names the world the page belongs to: the whole
// interface takes its colours and the backdrop shows its picture (app/globals.css reads
// `data-realm` from this <main>, before any script runs), and <html> carries the name too.
export function PageShell({
  className,
  realm,
  children,
  ...props
}: ComponentProps<"main"> & { realm?: Realm }) {
  return (
    <main
      data-realm={realm}
      className={cn("mx-auto flex w-full max-w-page flex-col gap-8 px-4 py-8", className)}
      {...props}
    >
      {realm && <RealmSync realm={realm} />}
      {children}
    </main>
  );
}

// A column as wide as the page's, for a page that reaches the window's edges in places (the home
// page's panorama, a world's opening) and keeps the rest of its content in the column.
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

// The section rule, which opens every section of a page: a hairline with a short accent peg at
// its start, then the folio, "01 — Yoʻnalishlar". The line and the peg are decoration; the folio is
// read, and the heading after it names the section.
export function SectionRule({ label, index, className }: SectionRuleProps) {
  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div aria-hidden="true" className="flex items-center gap-2">
        <span className="h-1.5 w-6 shrink-0 rounded-full bg-linear-to-r from-realm-1 to-realm-2" />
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

export function PageTitle({ className, children, ...props }: ComponentProps<"h1">) {
  return (
    <h1 className={cn("text-title", className)} {...props}>
      <RiseLines lines={[children]} />
    </h1>
  );
}

export function PageLead({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn("max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg", className)}
      {...props}
    />
  );
}
