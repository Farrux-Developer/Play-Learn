import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

// A swatch: a 6 px square of the direction's colour, a square and never a dot. It takes the
// colour of the `dir-*` element around it. Decorative: the words beside it name the direction.
export function Swatch({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" data-swatch className={cn("size-1.5 shrink-0 bg-dir", className)} />
  );
}

type ChipProps = ComponentProps<"span"> & {
  // What leads the word: the direction's swatch, or a check for what is done.
  lead?: "swatch" | "done";
  // A mark of its own in their place, decorative.
  mark?: ReactNode;
};

// A chip (docs/superpowers/specs/2026-12-11-redesign-design.md, "Components"): the word in label
// type on a muted fill, its corners `rounded-sm`. A chip of a direction leads with its swatch; a
// done chip carries a check and the word, never the colour alone.
export function Chip({ lead, mark: own, className, children, ...props }: ChipProps) {
  let mark = own;
  if (lead === "swatch") mark = <Swatch />;
  else if (lead === "done") {
    mark = <Check aria-hidden="true" className="size-3.5 shrink-0 text-success" />;
  }

  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-2 rounded-sm bg-muted px-2 py-1 text-label text-muted-foreground uppercase",
        className,
      )}
      {...props}
    >
      {mark}
      {children}
    </span>
  );
}
