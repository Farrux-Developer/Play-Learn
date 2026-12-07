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
import { CheckButtons } from "@/components/lesson/check-buttons";
import { CheckResults } from "@/components/lesson/check-results";
import { Button } from "@/components/ui/button";
import type { BlocksChallenge, Placement } from "@/content/world-schema";
import type { CheckOutcome } from "@/lib/sandbox/outcome";
import {
  isArrangementAccepted,
  moveBlock,
  nestBlock,
  placeBlock,
  settleDepths,
} from "@/lib/world/blocks";
import { sceneFromBlocks } from "@/lib/world/mappings";
import { cn } from "@/lib/utils";
import { useDraftStore } from "@/store/draft-store";
import { useWorldStore } from "@/store/world-store";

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
  before: Placement[];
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

// The saved arrangement, if it still names blocks of this challenge.
function parseDraft(text: string | undefined, challenge: BlocksChallenge): Placement[] {
  if (text === undefined) return [];
  try {
    const value: unknown = JSON.parse(text);
    if (!Array.isArray(value)) return [];
    const known = new Set(challenge.blocks.map((block) => block.id));
    const placements = value.filter(
      (item): item is Placement =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Placement).block === "string" &&
        known.has((item as Placement).block) &&
        Number.isInteger((item as Placement).depth),
    );

    return settleDepths(
      placements.filter(
        (item, index) => placements.findIndex((other) => other.block === item.block) === index,
      ),
    );
  } catch {
    return [];
  }
}

// The bridge of tags: blocks are put in order and nested, by dragging or with the keyboard. The
// scene follows every move, and the challenge is won once the bridge is one that counts.
export function BlocksChallengeBody({
  challenge,
  onSolve,
}: {
  challenge: BlocksChallenge;
  onSolve: () => void;
}) {
  const t = useTranslations("World.blocks");
  const key = `world:${challenge.id}`;
  const draft = useDraftStore((state) => state.drafts[key]);
  const saveDraft = useDraftStore((state) => state.saveDraft);
  const clearDraft = useDraftStore((state) => state.clearDraft);
  const layout = useWorldStore((state) => state.layout);
  const showScene = useWorldStore((state) => state.showScene);
  const isSolved = useWorldStore((state) => state.solved[challenge.id] === true);
  const arrangement = parseDraft(draft, challenge);
  const [grab, setGrab] = useState<Grab | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [outcome, setOutcome] = useState<CheckOutcome>();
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
  const nameOf = (id: string) => challenge.blocks.find((block) => block.id === id)?.html ?? id;
  const tray = challenge.blocks.filter(
    (block) => !arrangement.some((placement) => placement.block === block.id),
  );
  const isAccepted = isArrangementAccepted(arrangement, challenge);

  const save = (next: Placement[]) => {
    saveDraft(key, JSON.stringify(next));
  };

  const where = (next: Placement[], block: string) => {
    const index = next.findIndex((placement) => placement.block === block);

    return {
      block: nameOf(block),
      position: index + 1,
      total: next.length,
      depth: index >= 0 ? next[index].depth : 0,
    };
  };

  useLayoutEffect(() => {
    const id = focusNext.current;
    const action = focusAction.current;
    if (id === null) return;
    focusNext.current = null;
    focusAction.current = null;
    const target = action === null ? undefined : actionButtons.current.get(`${id}:${action}`);
    (target ?? buttons.current.get(id))?.focus();
  });

  // The scene shows every arrangement; a block still held is not yet a try.
  const sceneKey = JSON.stringify(arrangement);
  useEffect(() => {
    const placed = JSON.parse(sceneKey) as Placement[];
    showScene(sceneFromBlocks(placed, challenge, layout));
  }, [sceneKey, challenge, layout, showScene]);

  useEffect(() => {
    if (grab === null && isAccepted && !isSolved) onSolve();
  }, [grab, isAccepted, isSolved, onSolve]);

  const pickUp = (block: string, next: Placement[], before: Placement[]) => {
    save(next);
    setGrab({ block, before });
    setStatus(t("picked", { block: nameOf(block) }));
  };

  const putDown = () => {
    if (!grab) return;
    setGrab(null);
    setStatus(t("dropped", where(arrangement, grab.block)));
  };

  const change = (next: Placement[], block: string) => {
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

  const blockClass = (block: string) =>
    cn(
      "min-h-11 touch-none rounded-lg border bg-background px-3 py-2 text-left font-mono text-sm select-none",
      offset?.block === block && "relative z-10 border-primary",
      grab?.block === block && "border-primary bg-primary/10",
    );

  const setButton = (block: string, element: HTMLButtonElement | null) => {
    if (element) buttons.current.set(block, element);
    else buttons.current.delete(block);
  };

  const moved = (block: string) =>
    offset?.block === block
      ? { transform: `translate(${String(offset.x)}px, ${String(offset.y)}px)` }
      : undefined;

  const instructions = `${challenge.id}-instructions`;

  return (
    <div className="flex flex-col gap-4">
      <p id={instructions} className="text-sm text-muted-foreground">
        {t("instructions")}
      </p>
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
        <div ref={trayZone} className="flex flex-col gap-2 rounded-lg border border-dashed p-3">
          <h3 id={`${challenge.id}-tray`} className="text-sm font-medium">
            {t("tray")}
          </h3>
          {tray.length === 0 && <p className="text-sm text-muted-foreground">{t("trayEmpty")}</p>}
          <ul aria-labelledby={`${challenge.id}-tray`} className="flex flex-wrap gap-2">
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
          className="flex flex-col gap-2 rounded-lg border p-3 pb-12"
        >
          <h3 id={`${challenge.id}-bridge`} className="text-sm font-medium">
            {t("bridge")}
          </h3>
          {arrangement.length === 0 && (
            <p className="text-sm text-muted-foreground">{t("empty")}</p>
          )}
          <ol
            ref={bridgeList}
            aria-labelledby={`${challenge.id}-bridge`}
            className="flex flex-col gap-1"
          >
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
      <CheckButtons
        isChecking={false}
        onCheck={() => {
          setOutcome({
            passed: isAccepted,
            results: [
              {
                name: t("result"),
                passed: isAccepted,
                ...(isAccepted ? {} : { message: t("notYet") }),
              },
            ],
            logs: [],
          });
        }}
        onReset={() => {
          clearDraft(key);
          setGrab(null);
          setSelected(null);
          setOutcome(undefined);
        }}
      />
      <CheckResults outcome={outcome} />
    </div>
  );
}
