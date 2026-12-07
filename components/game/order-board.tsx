"use client";

import { ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import { useTranslations } from "next-intl";
import { type PointerEvent, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { OrderChallenge } from "@/content/island-schema";
import { linesInPlace, moveLine, orderStart } from "@/lib/game/challenges";
import { cn } from "@/lib/utils";

type Drag = { pointerId: number; line: number };

// Lines of code to put in order: dragged by the grip at their left, or moved with the buttons at
// their right (which the keyboard and a finger use alike). Every move is announced.
export function OrderBoard({
  challenge,
  isLocked,
  onCheck,
}: {
  challenge: OrderChallenge;
  // True while a verdict is on screen: the lines wait for "try again".
  isLocked: boolean;
  onCheck: (isRight: boolean, hint: string) => void;
}) {
  const t = useTranslations("Game.challenge");
  const [order, setOrder] = useState(() => orderStart(challenge));
  const [status, setStatus] = useState("");
  const [dragged, setDragged] = useState<number | null>(null);
  const drag = useRef<Drag | null>(null);
  const rows = useRef(new Map<number, HTMLLIElement>());
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  // A moved line's button keeps focus as React moves its row.
  const refocus = useRef<string | null>(null);

  useLayoutEffect(() => {
    if (refocus.current === null) return;
    const button = buttons.current.get(refocus.current);
    refocus.current = null;
    // At the top or the bottom the pressed button turns off: focus goes to its partner.
    if (button && !button.disabled) button.focus();
    else buttons.current.get(button?.dataset.partner ?? "")?.focus();
  });

  const announce = (next: number[], line: number) => {
    setStatus(
      t("order.moved", {
        line: challenge.lines[line].trim(),
        position: next.indexOf(line) + 1,
        total: next.length,
      }),
    );
  };

  const move = (from: number, to: number, focus?: string) => {
    const next = moveLine(order, from, to);
    setOrder(next);
    announce(next, order[from]);
    refocus.current = focus ?? null;
  };

  // Where the pointer is among the rows: the place whose middle it has passed.
  const placeAt = (y: number) => {
    let place = 0;
    order.forEach((line, index) => {
      const box = rows.current.get(line)?.getBoundingClientRect();
      if (box && y > box.top + box.height / 2) place = index;
    });

    return place;
  };

  const startDrag = (event: PointerEvent<HTMLDivElement>, line: number) => {
    if (isLocked) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { pointerId: event.pointerId, line };
    setDragged(line);
  };

  const moveDrag = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (current?.pointerId !== event.pointerId) return;
    const from = order.indexOf(current.line);
    const to = placeAt(event.clientY);
    if (to !== from) setOrder(moveLine(order, from, to));
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    const current = drag.current;
    if (current?.pointerId !== event.pointerId) return;
    drag.current = null;
    setDragged(null);
    announce(order, current.line);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">{t("order.help")}</p>
      <ol className="flex flex-col gap-1.5">
        {order.map((line, index) => {
          const up = `up-${String(line)}`;
          const down = `down-${String(line)}`;

          return (
            <li
              key={line}
              ref={(element) => {
                if (element) rows.current.set(line, element);
                else rows.current.delete(line);
              }}
              className={cn(
                "flex items-center gap-1 rounded-lg border bg-background",
                dragged === line && "border-primary",
              )}
            >
              {/* The pointer's way; the keyboard's is the two buttons. */}
              <div
                aria-hidden="true"
                className="flex h-11 w-7 shrink-0 cursor-grab touch-none items-center justify-center text-muted-foreground"
                onPointerDown={(event) => {
                  startDrag(event, line);
                }}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              >
                <GripVertical className="size-4" />
              </div>
              <pre className="min-w-0 flex-1 overflow-x-auto py-2 font-mono text-xs sm:text-sm">
                <code>{challenge.lines[line]}</code>
              </pre>
              <Button
                ref={(element) => {
                  if (element) buttons.current.set(up, element);
                  else buttons.current.delete(up);
                }}
                data-partner={down}
                variant="ghost"
                size="icon-touch"
                aria-label={t("order.up", { number: index + 1 })}
                disabled={isLocked || index === 0}
                onClick={() => {
                  move(index, index - 1, up);
                }}
              >
                <ChevronUp aria-hidden="true" />
              </Button>
              <Button
                ref={(element) => {
                  if (element) buttons.current.set(down, element);
                  else buttons.current.delete(down);
                }}
                data-partner={up}
                variant="ghost"
                size="icon-touch"
                aria-label={t("order.down", { number: index + 1 })}
                disabled={isLocked || index === order.length - 1}
                onClick={() => {
                  move(index, index + 1, down);
                }}
              >
                <ChevronDown aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ol>
      <p role="status" className="sr-only">
        {status}
      </p>
      {!isLocked && (
        <div>
          <Button
            size="touch"
            onClick={() => {
              const right = linesInPlace(order, challenge);
              onCheck(
                right === challenge.lines.length,
                t("orderHint", { count: right, total: challenge.lines.length }),
              );
            }}
          >
            {t("check")}
          </Button>
        </div>
      )}
    </div>
  );
}
