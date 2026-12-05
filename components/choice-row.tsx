import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// One answer to choose: a row with a radio button or a checkbox, and its text. The whole row is
// the label, so that all of it can be clicked, and it is tall enough for a finger.
export function ChoiceRow({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-lg border bg-background px-3 py-2 has-checked:border-primary has-enabled:cursor-pointer",
        className,
      )}
      {...props}
    />
  );
}

// The look of the radio button or checkbox inside a row.
export const choiceInput = "size-4 shrink-0 accent-primary";
