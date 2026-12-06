import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// The frame every page shares: one column as wide as the header, the same padding around it and
// the same gap between its sections.
export function PageShell({ className, ...props }: ComponentProps<"main">) {
  return (
    <main
      className={cn("mx-auto flex w-full max-w-page flex-col gap-10 px-4 py-10", className)}
      {...props}
    />
  );
}

// The title and the opening text of a page, as one block.
export function PageHeader({ className, ...props }: ComponentProps<"header">) {
  return <header className={cn("flex flex-col gap-3", className)} {...props} />;
}

export function PageTitle({ className, ...props }: ComponentProps<"h1">) {
  return <h1 className={cn("text-title font-bold text-balance", className)} {...props} />;
}

export function PageLead({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("max-w-2xl text-lead text-muted-foreground", className)} {...props} />;
}
