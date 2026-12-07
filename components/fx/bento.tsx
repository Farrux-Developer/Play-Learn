import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// A bento grid: six columns on a desktop, two on a tablet, one on a phone, where the cells stack
// in the order they are written. A cell says how many columns and rows it spans from `lg` up; its card fills it.
export function BentoGrid({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "grid auto-rows-auto grid-cols-1 gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-6",
        className,
      )}
      {...props}
    />
  );
}

const spans = {
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
  6: "sm:col-span-2 lg:col-span-6",
} as const;

const rows = { 1: "", 2: "lg:row-span-2" } as const;

export function BentoCell({
  cols = 2,
  rows: rowSpan = 1,
  className,
  ...props
}: ComponentProps<"div"> & { cols?: keyof typeof spans; rows?: keyof typeof rows }) {
  return (
    <div
      className={cn("reveal min-w-0 *:h-full", spans[cols], rows[rowSpan], className)}
      {...props}
    />
  );
}
