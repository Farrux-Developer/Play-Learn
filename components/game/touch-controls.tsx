"use client";

import { ArrowBigUp, ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { type Control, gameInput } from "@/lib/game/input";
import { cn } from "@/lib/utils";

function HoldButton({
  control,
  label,
  className,
  children,
}: {
  control: Control;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  const set = (isHeld: boolean) => () => {
    gameInput[control] = isHeld;
  };

  return (
    <button
      type="button"
      aria-label={label}
      // The character moves for as long as the button is held.
      onPointerDown={set(true)}
      onPointerUp={set(false)}
      onPointerLeave={set(false)}
      onPointerCancel={set(false)}
      onContextMenu={(event) => {
        event.preventDefault();
      }}
      className={cn(
        "flex size-14 touch-none items-center justify-center rounded-full border border-foreground/40 bg-background/80 text-foreground outline-none select-none focus-visible:ring-3 focus-visible:ring-ring active:bg-primary",
        className,
      )}
    >
      {children}
    </button>
  );
}

// Buttons for screens without a keyboard: four directions on the left, the jump on the right.
export function TouchControls() {
  const t = useTranslations("Game.touch");

  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between">
      <div className="pointer-events-auto grid grid-cols-3 gap-1">
        <HoldButton control="forward" label={t("forward")} className="col-start-2">
          <ArrowUp aria-hidden="true" className="size-6" />
        </HoldButton>
        <HoldButton control="left" label={t("left")} className="col-start-1 row-start-2">
          <ArrowLeft aria-hidden="true" className="size-6" />
        </HoldButton>
        <HoldButton control="back" label={t("back")} className="col-start-2 row-start-2">
          <ArrowDown aria-hidden="true" className="size-6" />
        </HoldButton>
        <HoldButton control="right" label={t("right")} className="col-start-3 row-start-2">
          <ArrowRight aria-hidden="true" className="size-6" />
        </HoldButton>
      </div>
      <div className="pointer-events-auto">
        <HoldButton control="jump" label={t("jump")} className="size-16">
          <ArrowBigUp aria-hidden="true" className="size-7" />
        </HoldButton>
      </div>
    </div>
  );
}
