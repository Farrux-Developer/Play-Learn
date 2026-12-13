"use client";

import { ChevronUpIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { actionOf, type KeyLayout, stickFrom } from "@/lib/play/input";
import { playInput, usePlaySession } from "@/store/play-session-store";

// The keyboard, while a level runs. A key that the game uses does nothing else on the page, except
// on a button, which Space still presses.
export function useGameKeys(layout: KeyLayout, isRunning: boolean) {
  useEffect(() => {
    if (!isRunning) return;
    const down = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const action = actionOf(event.code, layout);
      const isOnButton = event.target instanceof HTMLElement && event.target.closest("button, a");
      if (!action || (action === "jump" && isOnButton)) return;
      event.preventDefault();
      if (action === "pause") {
        if (!event.repeat) usePlaySession.getState().pause();
      } else {
        playInput.press(action);
      }
    };
    const up = (event: KeyboardEvent) => {
      const action = actionOf(event.code, layout);
      if (action) playInput.release(action);
    };
    // A window that loses the keyboard sends no key up, and nobody sees a hidden one.
    const leave = () => {
      usePlaySession.getState().pause();
    };
    const hide = () => {
      if (document.hidden) leave();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", hide);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", hide);
      playInput.clear();
    };
  }, [layout, isRunning]);
}

// Whether the learner plays with fingers: a phone or a tablet from the start, or any machine once
// its screen has been touched.
export function useTouchPlay(): boolean {
  const isCoarse = useMediaQuery("(hover: none) and (pointer: coarse)");
  const [wasTouched, setTouched] = useState(false);

  useEffect(() => {
    const note = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch") setTouched(true);
    };
    window.addEventListener("pointerdown", note, { passive: true });

    return () => {
      window.removeEventListener("pointerdown", note);
    };
  }, []);

  return isCoarse || wasTouched;
}

const WHEEL = 0.0012;

type LookAreaProps = { mouse: number; touch: number };

// The whole screen under the HUD: a drag turns the camera, the wheel or two fingers zoom.
export function LookArea({ mouse, touch }: LookAreaProps) {
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const areaRef = useRef<HTMLDivElement>(null);

  // React listens to the wheel passively, and the page must not scroll under the game.
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const zoom = (event: WheelEvent) => {
      event.preventDefault();
      playInput.zoomBy(Math.exp(event.deltaY * WHEEL));
    };
    area.addEventListener("wheel", zoom, { passive: false });

    return () => {
      area.removeEventListener("wheel", zoom);
    };
  }, []);

  const spread = () => {
    const [a, b] = [...pointers.current.values()];

    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const end = (event: PointerEvent) => {
    pointers.current.delete(event.pointerId);
  };

  return (
    <div
      ref={areaRef}
      data-testid="look-area"
      className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
      }}
      onPointerMove={(event) => {
        const last = pointers.current.get(event.pointerId);
        if (!last) return;
        const before = pointers.current.size === 2 ? spread() : 0;
        const [dx, dy] = [event.clientX - last.x, event.clientY - last.y];
        last.x = event.clientX;
        last.y = event.clientY;
        if (before > 0) {
          playInput.zoomBy(before / Math.max(1, spread()));
        } else if (pointers.current.size === 1) {
          const speed = event.pointerType === "touch" ? touch * 1.5 : mouse;
          playInput.look(dx * speed, dy * speed);
        }
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    />
  );
}

const STICK = 52;

// The joystick appears where the thumb comes down in the left part of the screen, and the jump is
// a large key on the right. Both lie over the look area, so one thumb walks and the other looks.
export function TouchControls() {
  const t = useTranslations("Play.shell");
  const originRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);

  const place = (element: HTMLElement | null, x: number, y: number) => {
    if (element) element.style.translate = `${String(x)}px ${String(y)}px`;
  };
  const stop = (event: PointerEvent) => {
    if (originRef.current?.id !== event.pointerId) return;
    originRef.current = null;
    playInput.stick(0, 0);
    place(baseRef.current, 0, 0);
    place(knobRef.current, 0, 0);
  };

  return (
    <>
      <div
        role="img"
        aria-label={t("joystick")}
        data-testid="joystick"
        className="absolute bottom-0 left-0 h-3/5 w-1/2 touch-none select-none"
        onPointerDown={(event) => {
          if (originRef.current) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          originRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
          const box = baseRef.current?.getBoundingClientRect();
          if (box) {
            place(
              baseRef.current,
              event.clientX - (box.left + box.width / 2),
              event.clientY - (box.top + box.height / 2),
            );
          }
        }}
        onPointerMove={(event) => {
          const origin = originRef.current;
          if (origin?.id !== event.pointerId) return;
          const [dx, dy] = [event.clientX - origin.x, event.clientY - origin.y];
          const push = stickFrom(dx, dy, STICK);
          playInput.stick(push.x, push.y);
          const length = Math.max(1, Math.hypot(dx, dy) / STICK);
          place(knobRef.current, dx / length, dy / length);
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
        onLostPointerCapture={stop}
      >
        <div
          ref={baseRef}
          className="absolute bottom-[max(1.75rem,env(safe-area-inset-bottom))] left-[max(1.5rem,env(safe-area-inset-left))] grid size-28 place-items-center"
        >
          <svg viewBox="0 0 112 112" aria-hidden="true" className="absolute inset-0 opacity-80">
            <circle
              cx="56"
              cy="56"
              r="53"
              className="fill-background/50 stroke-foreground/60"
              strokeWidth="2.5"
            />
            <path
              d="M56 14l6 8H50zM56 98l6-8H50zM14 56l8-6v12zM98 56l-8-6v12z"
              className="fill-foreground/60"
            />
          </svg>
          <div ref={knobRef} className="size-13">
            <svg viewBox="0 0 52 52" aria-hidden="true">
              <circle
                cx="26"
                cy="26"
                r="24"
                className="fill-primary stroke-background"
                strokeWidth="3"
              />
            </svg>
          </div>
        </div>
      </div>
      <button
        type="button"
        aria-label={t("jump")}
        className="absolute right-[max(1.5rem,env(safe-area-inset-right))] bottom-[max(2rem,env(safe-area-inset-bottom))] grid size-20 touch-none place-items-center text-primary-foreground select-none"
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          playInput.press("jump");
        }}
        onPointerUp={() => {
          playInput.release("jump");
        }}
        onPointerCancel={() => {
          playInput.release("jump");
        }}
        // A key of the keyboard, or a screen reader's own press, has no pointer.
        onClick={(event) => {
          if (event.detail !== 0) return;
          playInput.press("jump");
          playInput.release("jump");
        }}
        onContextMenu={(event) => {
          event.preventDefault();
        }}
      >
        <svg viewBox="0 0 80 80" aria-hidden="true" className="absolute inset-0">
          <circle
            cx="40"
            cy="40"
            r="38"
            className="fill-primary stroke-background"
            strokeWidth="3"
          />
        </svg>
        <ChevronUpIcon aria-hidden="true" className="relative size-9" />
      </button>
    </>
  );
}
