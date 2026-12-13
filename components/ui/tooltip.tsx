"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "@/lib/utils";
import type { ReactElement, ReactNode } from "react";

// A small label that appears beside its trigger on hover and on keyboard focus, in the shadcn style
// on Base UI. The trigger keeps its own accessible name: a tooltip only repeats or adds a hint, so
// nothing depends on seeing it. It fades and scales in from its side (opacity and transform), and
// appears at once under reduced motion.
function Tooltip({
  content,
  children,
  side = "bottom",
}: {
  content: ReactNode;
  // The element that shows the tooltip; it is rendered as the trigger itself.
  children: ReactElement<Record<string, unknown>>;
  side?: "top" | "bottom" | "left" | "right";
}) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger delay={250} render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} sideOffset={8} className="z-50">
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            className={cn(
              "max-w-64 origin-(--transform-origin) rounded-sm bg-primary px-3 py-1.5 text-xs leading-5 font-medium text-primary-foreground shadow-lifted",
              "data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-safe:transition-[opacity,transform] motion-safe:duration-200",
            )}
          >
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export { Tooltip };
