import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// One answer to choose: a row with a radio button or a checkbox, and its text. The whole row is
// the label, so that all of it can be clicked, and it is tall enough for a finger.
export function ChoiceRow({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-2xl border bg-background px-4 py-2.5 has-checked:border-primary has-checked:bg-primary/8 has-enabled:cursor-pointer has-enabled:hover:border-primary/40",
        className,
      )}
      {...props}
    />
  );
}

// The look of the radio button or checkbox inside a row.
export const choiceInput = "size-4 shrink-0 accent-primary";
