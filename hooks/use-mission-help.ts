import { useEffect, type RefObject } from "react";
import type { Moves } from "@/components/games/mission/first-moves";
import { useGuideStore } from "@/store/guide-store";

// The floating guide lives outside the game. Keep its actions scoped to the current round.
export function useMissionHelp(
  root: RefObject<HTMLElement | null>,
  enabled: boolean,
  moves: Moves | undefined,
  goal: string | undefined,
  canHint: boolean,
) {
  useEffect(() => {
    if (!enabled) return;
    const step = moves?.choices.at(moves.recommended);
    const reveal = () => {
      const panel = root.current;
      if (!panel) return;
      const target =
        panel.querySelector<HTMLElement>(
          step && moves
            ? `[data-move="${moves.recommended}"]`
            : moves
              ? "[data-check]"
              : "textarea:not(:disabled), input:not(:disabled), [data-controls] button:not(:disabled)",
        ) ?? panel.querySelector<HTMLElement>("[data-check]");
      if (!target) return;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "center", behavior: "instant" });
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        target.animate([{ outline: "3px solid var(--wood)" }], { duration: 2200 });
      } else {
        target.animate(
          [
            { outline: "4px solid transparent" },
            { outline: "4px solid var(--wood)" },
            { outline: "4px solid transparent" },
          ],
          { duration: 1100, iterations: 2 },
        );
      }
    };
    const openHint =
      !moves && canHint
        ? () => {
            root.current?.querySelector<HTMLButtonElement>("[data-hint-trigger]")?.click();
          }
        : undefined;
    useGuideStore
      .getState()
      .setHelp({ prompt: moves?.title ?? goal, reveal, move: step?.act, openHint });
    return () => {
      useGuideStore.getState().setHelp(null);
    };
  }, [root, enabled, moves, goal, canHint]);
}
