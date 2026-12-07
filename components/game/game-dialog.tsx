"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { cardVariants } from "@/components/card";
import { cn } from "@/lib/utils";

// A modal dialog over the game. The browser's own <dialog> keeps focus inside it and gives it
// back afterwards. Escape is left to the game, which decides what it means (components/game/
// game-stage.tsx), unless `onCancel` says what it does.
type GameDialogProps = { labelledBy: string; onCancel?: () => void; children: ReactNode };

export function GameDialog({ labelledBy, onCancel, children }: GameDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onCancel?.();
      }}
      className={cn(
        cardVariants(),
        "m-auto flex max-h-[calc(100dvh-2rem)] w-[min(34rem,calc(100vw-2rem))] flex-col gap-4 overflow-y-auto backdrop:bg-black/70",
      )}
    >
      {children}
    </dialog>
  );
}
