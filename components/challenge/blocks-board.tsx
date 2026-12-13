"use client";

import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CornerUpLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  type KeyboardEvent,
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import type { Placement } from "@/content/world-schema";
import { moveBlock, nestBlock, placeBlock, settleDepths } from "@/lib/world/blocks";
import { cn } from "@/lib/utils";

// How far a block moves right for each level of nesting, in CSS pixels.
const INDENT = 24;
// How far the pointer moves before a press becomes a drag.
const DRAG_THRESHOLD = 5;

// The buttons of the block in focus on the bridge, which serve touch too.
const actions = [
  ["up", ChevronUp],
  ["down", ChevronDown],
  ["nest", ChevronRight],
  ["unnest", ChevronLeft],
  ["toTray", CornerUpLeft],
] as const;

type Action = (typeof actions)[number][0];

type Grab = {
  block: string;
  // The arrangement before the block was picked up: Escape goes back to it.
  before: readonly Placement[];
};

type Drag = {
  block: string;
  pointerId: number;
  startX: number;
  startY: number;
  // Where the block was held, from its left edge: a drop lines the block's edge up, not the
  // pointer.
  grabX: number;
  isMoving: boolean;
};

type BlocksBoardProps = {
  // Prefixes the ids of the board's elements.
  id: string;
  // What the blocks are put on: the bridge of a world's level, or a game's page.
  zone: "bridge" | "page";
  // In the order the tray shows them.
  blocks: readonly { id: string; html: string }[];
  arrangement: readonly Placement[];
  onChange: (next: readonly Placement[]) => void;
  // Whether a block is held, picked up with the keyboard: while it is, a move is not yet a try.
  onHoldingChange?: (isHolding: boolean) => void;
};

// Tags put in order and nested, by dragging, with the keyboard (Enter or Space picks up and
// drops, the arrows move and nest, Escape cancels) or with 44 px buttons. Every move is announced.
// The owner keeps the arrangement; to start over, it remounts the board with a new key.
export function BlocksBoard({
  id,
  zone,
  blocks,
  arrangement,
  onChange,
  onHoldingChange,
}: BlocksBoardProps) {
  const t = useTranslations("Blocks");
  const [grab, setGrab] = useState<Grab | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [offset, setOffset] = useState<{ block: string; x: number; y: number } | null>(null);
  const drag = useRef<Drag | null>(null);
  const wasDragged = useRef(false);
  const buttons = useRef(new Map<string, HTMLButtonElement>());
  const bridgeZone = useRef<HTMLDivElement>(null);
  const bridgeList = useRef<HTMLOListElement>(null);
  const trayZone = useRef<HTMLDivElement>(null);
  // A block that moves, between the lists or within one, may lose focus as React moves its
  // element: focus follows it there, to the block or to the button of its that was pressed.
  const focusNext = useRef<string | null>(null);
  const focusAction = useRef<Action | null>(null);
  const actionButtons = useRef(new Map<string, HTMLButtonElement>());
  const nameOf = (block: string) =>
    blocks.find((candidate) => candidate.id === block)?.html ?? block;
  const tray = blocks.filter(
    (block) => !arrangement.some((placement) => placement.block === block.id),
  );
  const save = onChange;

  const where = (next: readonly Placement[], block: string) => {
    const index = next.findIndex((placement) => placement.block === block);

    return {
      block: nameOf(block),
      position: index + 1,
      total: next.length,
      depth: index >= 0 ? next[index].depth : 0,
    };
  };

  useLayoutEffect(() => {
    const block = focusNext.current;
    const action = focusAction.current;
    if (block === null) return;
    focusNext.current = null;
    focusAction.current = null;
    const target = action === null ? undefined : actionButtons.current.get(`${block}:${action}`);
    (target ?? buttons.current.get(block))?.focus();
  });

  // A block still held is not yet a try: the owner hears when the hands are empty again.
  const isHolding = grab !== null;
  useEffect(() => {
    onHoldingChange?.(isHolding);
  }, [isHolding, onHoldingChange]);

  const pickUp = (block: string, next: readonly Placement[], before: readonly Placement[]) => {
    save(next);
    setGrab({ block, before });
    setStatus(t("picked", { block: nameOf(block) }));
  };

  const putDown = () => {
    if (!grab) return;
    setGrab(null);
    setStatus(t("dropped", where(arrangement, grab.block)));
  };

  const change = (next: readonly Placement[], block: string) => {
    const settled = settleDepths(next);
    save(settled);
    setStatus(t("moved", where(settled, block)));
  };

  const toTray = (block: string) => {
    save(settleDepths(arrangement.filter((placement) => placement.block !== block)));
    setGrab(null);
    setSelected(null);
    focusNext.current = block;
    setStatus(t("removed", { block: nameOf(block) }));
  };

  const addToBridge = (block: string) => {
    const next = placeBlock(arrangement, block, arrangement.length, 0);
    focusNext.current = block;
    setSelected(block);

    return next;
  };

  const onBridgeKey = (event: KeyboardEvent<HTMLButtonElement>, block: string) => {
    const index = arrangement.findIndex((placement) => placement.block === block);
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (grab?.block === block) putDown();
      else pickUp(block, arrangement, arrangement);
      return;
    }
    if (grab?.block !== block) return;
    if (event.key === "Escape") {
      event.preventDefault();
      save(grab.before);
      setGrab(null);
      focusNext.current = block;
      setStatus(t("cancelled", { block: nameOf(block) }));
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      focusNext.current = block;
      change(moveBlock(arrangement, index, index + (event.key === "ArrowUp" ? -1 : 1)), block);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      change(nestBlock(arrangement, index, event.key === "ArrowRight" ? 1 : -1), block);
    }
  };

  const onTrayKey = (event: KeyboardEvent<HTMLButtonElement>, block: string) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    pickUp(block, addToBridge(block), arrangement);
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>, block: string) => {
    if (event.button !== 0) return;
    // A drag that ended on a block moved to the other list left no click to clear this.
    wasDragged.current = false;
    const box = event.currentTarget.getBoundingClientRect();
    drag.current = {
      block,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      grabX: event.clientX - box.left,
      isMoving: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (current?.pointerId !== event.pointerId) return;
    const x = event.clientX - current.startX;
    const y = event.clientY - current.startY;
    if (!current.isMoving && Math.hypot(x, y) < DRAG_THRESHOLD) return;
    current.isMoving = true;
    setOffset({ block: current.block, x, y });
  };

  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    drag.current = null;
    setOffset(null);
    if (current?.pointerId !== event.pointerId || !current.isMoving) return;
    // The click that follows a drag is not a press.
    wasDragged.current = true;
    const inside = (zone: HTMLElement | null) => {
      const box = zone?.getBoundingClientRect();

      return (
        box !== undefined &&
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom
      );
    };
    const { block } = current;

    if (inside(bridgeZone.current)) {
      const others = arrangement.filter((placement) => placement.block !== block);
      const index = others.filter((placement) => {
        const box = buttons.current.get(placement.block)?.getBoundingClientRect();

        return box !== undefined && box.top + box.height / 2 < event.clientY;
      }).length;
      const left = bridgeList.current?.getBoundingClientRect().left ?? 0;
      const depth = Math.max(0, Math.round((event.clientX - current.grabX - left) / INDENT));
      const next = placeBlock(arrangement, block, index, depth);
      save(next);
      focusNext.current = block;
      setSelected(block);
      setStatus(t("dropped", where(next, block)));
    } else if (inside(trayZone.current) && arrangement.some((item) => item.block === block)) {
      toTray(block);
    }
  };

  const act = (action: Action, block: string) => {
    const index = arrangement.findIndex((item) => item.block === block);
    if (action === "toTray") {
      toTray(block);
      return;
    }
    focusNext.current = block;
    focusAction.current = action;
    if (action === "up" || action === "down") {
      change(moveBlock(arrangement, index, index + (action === "up" ? -1 : 1)), block);
    } else change(nestBlock(arrangement, index, action === "nest" ? 1 : -1), block);
  };

  const onPointerCancel = () => {
    drag.current = null;
    setOffset(null);
  };

  // A block in hand is the active state, so it is edged in wood: lifted while dragged, on the
  // hover surface while held from the keyboard.
  const blockClass = (block: string) =>
    cn(
      "min-h-11 touch-none rounded-sm border bg-background px-3 py-2 text-left font-mono text-sm select-none",
      offset?.block === block && "relative z-10 border-wood shadow-lifted",
      grab?.block === block && "border-wood bg-accent",
    );

  const setButton = (block: string, element: HTMLButtonElement | null) => {
    if (element) buttons.current.set(block, element);
    else buttons.current.delete(block);
  };

  const moved = (block: string) =>
    offset?.block === block
      ? { transform: `translate(${String(offset.x)}px, ${String(offset.y)}px)` }
      : undefined;

  const instructions = `${id}-instructions`;

  return (
    <>
      <p id={instructions} className="text-sm text-muted-foreground">
        {t(`instructions.${zone}`)}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
        <div ref={trayZone} className="flex flex-col gap-2 rounded-tile border border-dashed p-3">
          <h3 id={`${id}-tray`} className="text-sm font-medium">
            {t("tray")}
          </h3>
          {tray.length === 0 && (
            <p className="text-sm text-muted-foreground">{t(`trayEmpty.${zone}`)}</p>
          )}
          <ul aria-labelledby={`${id}-tray`} className="flex flex-wrap gap-2">
            {tray.map((block) => (
              <li key={block.id}>
                <button
                  ref={(element) => {
                    setButton(block.id, element);
                  }}
                  type="button"
                  aria-describedby={instructions}
                  className={blockClass(block.id)}
                  style={moved(block.id)}
                  onPointerDown={(event) => {
                    onPointerDown(event, block.id);
                  }}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerCancel={onPointerCancel}
                  onKeyDown={(event) => {
                    onTrayKey(event, block.id);
                  }}
                  onClick={() => {
                    if (wasDragged.current) {
                      wasDragged.current = false;
                      return;
                    }
                    const next = addToBridge(block.id);
                    save(next);
                    setStatus(t("dropped", where(next, block.id)));
                  }}
                >
                  {block.html}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div
          ref={bridgeZone}
          data-blocks-zone="bridge"
          className="flex flex-col gap-2 rounded-tile border p-3 pb-12"
        >
          <h3 id={`${id}-bridge`} className="text-sm font-medium">
            {t(`zone.${zone}`)}
          </h3>
          {arrangement.length === 0 && (
            <p className="text-sm text-muted-foreground">{t(`empty.${zone}`)}</p>
          )}
          <ol ref={bridgeList} aria-labelledby={`${id}-bridge`} className="flex flex-col gap-1">
            {arrangement.map(({ block, depth }) => {
              const name = nameOf(block);

              return (
                <li
                  key={block}
                  className="flex flex-wrap items-center gap-1"
                  style={{ marginLeft: depth * INDENT }}
                >
                  <button
                    ref={(element) => {
                      setButton(block, element);
                    }}
                    type="button"
                    aria-describedby={instructions}
                    aria-pressed={grab?.block === block}
                    className={blockClass(block)}
                    style={moved(block)}
                    onPointerDown={(event) => {
                      onPointerDown(event, block);
                    }}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerCancel}
                    onFocus={() => {
                      setSelected(block);
                    }}
                    onBlur={() => {
                      // Focus that leaves a held block puts it down where it is.
                      if (grab?.block === block && focusNext.current !== block) putDown();
                    }}
                    onKeyDown={(event) => {
                      onBridgeKey(event, block);
                    }}
                    onClick={() => {
                      wasDragged.current = false;
                    }}
                  >
                    {name}
                    <span className="sr-only"> {t("depth", { depth })}</span>
                  </button>
                  {selected === block && grab === null && (
                    <span className="flex gap-1">
                      {actions.map(([action, Icon]) => (
                        <Button
                          key={action}
                          type="button"
                          variant="outline"
                          size="icon-touch"
                          aria-label={t(action, { block: name })}
                          ref={(element) => {
                            if (element) actionButtons.current.set(`${block}:${action}`, element);
                            else actionButtons.current.delete(`${block}:${action}`);
                          }}
                          onClick={() => {
                            act(action, block);
                          }}
                        >
                          <Icon aria-hidden="true" />
                        </Button>
                      ))}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <p role="status" data-blocks-status="true" className="sr-only">
        {status}
      </p>
    </>
  );
}
