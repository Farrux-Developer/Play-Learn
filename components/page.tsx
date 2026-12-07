import type { ComponentProps } from "react";
import { Aurora } from "@/components/fx/aurora";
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

// The title and the opening text of a page, as one block. With `aurora` it opens the page with the
// directions' soft clouds drifting behind it.
export function PageHeader({
  className,
  aurora = false,
  children,
  ...props
}: ComponentProps<"header"> & { aurora?: boolean }) {
  return (
    <header
      data-aurora-copy={aurora ? "" : undefined}
      className={cn("relative isolate flex flex-col gap-3", aurora && "py-4 sm:py-8", className)}
      {...props}
    >
      {aurora && <Aurora className="-inset-x-4 -top-8" />}
      {children}
    </header>
  );
}

export function PageTitle({ className, ...props }: ComponentProps<"h1">) {
  return <h1 className={cn("text-title font-bold", className)} {...props} />;
}

export function PageLead({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn("max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg", className)}
      {...props}
    />
  );
}
