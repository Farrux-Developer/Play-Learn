import type { CSSProperties } from "react";
import type { DirectionId } from "@/lib/content";
import { cn } from "@/lib/utils";

// A delay for one of an icon's moving parts, so that they do not all move at once.
const delay = (seconds: number): CSSProperties => ({ animationDelay: `${String(seconds)}s` });

// Each direction's icon, drawn in its colour, with a part that moves (app/globals.css): the
// cursor of a browser blinks, the nodes of a network pulse, the lights of a server blink, and a
// gamepad bobs. They move faster under the pointer of the card they stand in (its `group` class),
// and stand still for visitors who prefer less motion. Decorative: the card names the direction.
export function DirectionIcon({ id, className }: { id: DirectionId; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={cn("size-6", className)}
    >
      {id === "web" && (
        <>
          <rect x="2.5" y="4" width="19" height="16" rx="2.5" />
          <path d="M2.5 8.5h19" />
          <circle cx="5.5" cy="6.25" r="0.6" fill="currentColor" stroke="none" />
          <circle cx="7.7" cy="6.25" r="0.6" fill="currentColor" stroke="none" />
          <path d="M8.5 12l-2 2 2 2M12.5 12l2 2-2 2" />
          <path className="icon-blink" d="M17 12.5v3.5" />
        </>
      )}
      {id === "ai" && (
        <>
          <path d="M5 6.5l7 5.5-7 5.5M12 12l7-5.5M12 12l7 5.5M5 6.5v11" opacity="0.55" />
          <circle className="icon-pulse" cx="5" cy="6.5" r="1.8" />
          <circle className="icon-pulse" style={delay(0.4)} cx="5" cy="17.5" r="1.8" />
          <circle className="icon-pulse" style={delay(0.8)} cx="12" cy="12" r="2.2" />
          <circle className="icon-pulse" style={delay(1.2)} cx="19" cy="6.5" r="1.8" />
          <circle className="icon-pulse" style={delay(1.6)} cx="19" cy="17.5" r="1.8" />
        </>
      )}
      {id === "backend" && (
        <>
          <rect x="3" y="3.5" width="18" height="7" rx="1.8" />
          <rect x="3" y="13.5" width="18" height="7" rx="1.8" />
          <path d="M11 7h6M11 17h6" opacity="0.55" />
          <circle className="icon-led" cx="6.5" cy="7" r="1" fill="currentColor" stroke="none" />
          <circle
            className="icon-led"
            style={delay(0.8)}
            cx="6.5"
            cy="17"
            r="1"
            fill="currentColor"
            stroke="none"
          />
        </>
      )}
      {id === "game-dev" && (
        <g className="icon-bob">
          <path d="M7 7.5h10a4.5 4.5 0 0 1 4.4 5.4l-.8 3.9a2.6 2.6 0 0 1-4.5 1.2L14.5 16h-5l-1.6 2a2.6 2.6 0 0 1-4.5-1.2l-.8-3.9A4.5 4.5 0 0 1 7 7.5z" />
          <path d="M8 10.5v3M6.5 12h3" />
          <circle cx="15.5" cy="11" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="17.5" cy="13" r="0.8" fill="currentColor" stroke="none" />
        </g>
      )}
    </svg>
  );
}
