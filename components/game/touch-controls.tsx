"use client";

import { ArrowBigUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { type PointerEvent, useRef, useState } from "react";
import { gameInput, gameStick, stickFrom } from "@/lib/game/input";

// The joystick's radius and its knob's, in CSS pixels.
const RADIUS = 48;

// A joystick for walking: pressed anywhere on its disc and dragged, it walks the robot that way, as
// far as it is pulled. Let go, it centres.
function Joystick({ label }: { label: string }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const centre = useRef<{ x: number; y: number; pointerId: number } | null>(null);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const held = centre.current;
    if (held?.pointerId !== event.pointerId) return;
    const push = stickFrom(event.clientX - held.x, event.clientY - held.y, RADIUS);
    Object.assign(gameStick, push);
    setKnob({ x: push.x * RADIUS, y: push.z * RADIUS });
  };

  const release = (event: PointerEvent<HTMLDivElement>) => {
    if (centre.current?.pointerId !== event.pointerId) return;
    centre.current = null;
    Object.assign(gameStick, { x: 0, z: 0 });
    setKnob({ x: 0, y: 0 });
  };

  return (
    <div
      role="img"
      aria-label={label}
      className="relative size-32 touch-none rounded-full border border-foreground/40 bg-background/80 select-none"
      onPointerDown={(event) => {
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.setPointerCapture(event.pointerId);
        centre.current = {
          x: box.left + box.width / 2,
          y: box.top + box.height / 2,
          pointerId: event.pointerId,
        };
        follow(event);
      }}
      onPointerMove={follow}
      onPointerUp={release}
      onPointerCancel={release}
      onContextMenu={(event) => {
        event.preventDefault();
      }}
    >
      <span
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -mt-7 -ml-7 size-14 rounded-full border border-foreground/40 bg-primary"
        style={{ transform: `translate(${String(knob.x)}px, ${String(knob.y)}px)` }}
      />
    </div>
  );
}

// Controls for screens without a keyboard: a joystick on the left, the jump on the right.
export function TouchControls() {
  const t = useTranslations("Game.touch");
  const set = (isHeld: boolean) => () => {
    gameInput.jump = isHeld;
  };

  return (
    <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between">
      <div className="pointer-events-auto">
        <Joystick label={t("stick")} />
      </div>
      <div className="pointer-events-auto">
        <button
          type="button"
          aria-label={t("jump")}
          onPointerDown={set(true)}
          onPointerUp={set(false)}
          onPointerLeave={set(false)}
          onPointerCancel={set(false)}
          onContextMenu={(event) => {
            event.preventDefault();
          }}
          className="flex size-16 touch-none items-center justify-center rounded-full border border-foreground/40 bg-background/80 text-foreground outline-none select-none focus-visible:ring-3 focus-visible:ring-ring active:bg-primary"
        >
          <ArrowBigUp aria-hidden="true" className="size-7" />
        </button>
      </div>
    </div>
  );
}
