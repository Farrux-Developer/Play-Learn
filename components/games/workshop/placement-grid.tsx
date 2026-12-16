"use client";

import {
  Camera,
  Circle,
  Flag,
  Lamp,
  type LucideIcon,
  Package,
  RectangleHorizontal,
  RotateCw,
  Trash2,
  Triangle,
  UserRound,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import type { SceneEditor } from "@/components/three/workshop-scene";
import { Button } from "@/components/ui/button";
import type { Piece, WorkshopLevel } from "@/content/workshop-schema";
import { PLATFORM_LENGTH, boxOfPiece } from "@/lib/games/workshop/engine";
import type { Cell } from "@/lib/games/workshop/share";
import { cn } from "@/lib/utils";

export type Tool = Piece["kind"] | "start" | "flag";

export type Placed = {
  readonly pieces: readonly Piece[];
  readonly start?: Cell;
  readonly flag?: Cell;
};

const icons: Readonly<Record<Tool, LucideIcon>> = {
  platform: RectangleHorizontal,
  crate: Package,
  coin: Circle,
  spike: Triangle,
  lamp: Lamp,
  camera: Camera,
  start: UserRound,
  flag: Flag,
};

const isAt = (cell: Cell | undefined, { column, row }: Cell) =>
  cell?.column === column && cell.row === row;

// The piece that covers a cell: a platform covers the second cell of its length too.
const pieceAt = (pieces: readonly Piece[], cell: Cell) =>
  pieces.find(
    (piece) =>
      isAt(piece, cell) ||
      (piece.kind === "platform" &&
        (piece.turn % 2 === 1
          ? piece.column === cell.column && piece.row + PLATFORM_LENGTH - 1 === cell.row
          : piece.row === cell.row && piece.column + PLATFORM_LENGTH - 1 === cell.column)),
  );

// What the learner has in hand and where, shared by the grid on the page and the 3D scene: a click on
// either does the same.
export function usePlacement({
  columns,
  rows,
  tools,
  limit,
  placed,
  onPlaced,
}: {
  columns: number;
  rows: number;
  tools: readonly [Tool, ...Tool[]];
  // How many pieces may stand at once.
  limit: number;
  placed: Placed;
  onPlaced: (placed: Placed) => void;
}) {
  const t = useTranslations("Game.workshop");
  const [tool, setTool] = useState<Tool>(tools[0]);
  const [turn, setTurn] = useState<Piece["turn"]>(0);
  const [cursor, setCursor] = useState<Cell>({
    column: Math.floor(columns / 2),
    row: Math.min(2, rows - 1),
  });
  const [note, setNote] = useState("");
  const { pieces, start, flag } = placed;
  const nameOf = (kind: Tool) => t(`pieces.${kind}`);
  const cellNote = (message: "placed" | "pickedUp" | "removed", kind: Tool, cell: Cell) => {
    setNote(
      t(`grid.${message}`, { piece: nameOf(kind), column: cell.column + 1, row: cell.row + 1 }),
    );
  };

  // The piece in hand goes down on an empty cell; a piece that is there comes up into the hand.
  const act = (cell: Cell) => {
    setCursor(cell);
    if (tool === "start" || tool === "flag") {
      onPlaced({ ...placed, [tool]: cell });
      cellNote("placed", tool, cell);

      return;
    }
    const found = pieceAt(pieces, cell);
    if (found) {
      onPlaced({ ...placed, pieces: pieces.filter((piece) => piece !== found) });
      if (tools.includes(found.kind)) setTool(found.kind);
      setTurn(found.turn);
      cellNote("pickedUp", found.kind, cell);

      return;
    }
    if (pieces.length >= limit) {
      setNote(t("grid.limit", { limit }));

      return;
    }
    onPlaced({
      ...placed,
      pieces: [...pieces, { kind: tool, ...cell, turn: tool === "platform" ? turn : 0 }],
    });
    cellNote("placed", tool, cell);
  };

  const remove = (cell: Cell) => {
    const found = pieceAt(pieces, cell);
    if (!found) return;
    onPlaced({ ...placed, pieces: pieces.filter((piece) => piece !== found) });
    cellNote("removed", found.kind, cell);
  };

  // Turns the piece under the cursor, and the one in hand with it.
  const rotate = (by: 1 | 3) => {
    const found = pieceAt(pieces, cursor);
    const next = (((found?.turn ?? turn) + by) % 4) as Piece["turn"];
    setTurn(next);
    if (found) {
      onPlaced({
        ...placed,
        pieces: pieces.map((piece) => (piece === found ? { ...piece, turn: next } : piece)),
      });
    }
    setNote(t("grid.turned", { piece: nameOf(found?.kind ?? tool) }));
  };

  const contentOf = (cell: Cell) => {
    const found = [
      ...(isAt(start, cell) ? [nameOf("start")] : []),
      ...(isAt(flag, cell) ? [nameOf("flag")] : []),
      ...[pieceAt(pieces, cell)].flatMap((piece) => (piece ? [nameOf(piece.kind)] : [])),
    ];

    return found.length === 0 ? t("grid.empty") : found.join(", ");
  };
  const describe = (cell: Cell) =>
    t("grid.cell", { column: cell.column + 1, row: cell.row + 1, content: contentOf(cell) });
  const editor: SceneEditor = { cursor, kind: tool, turn, onCell: act, onHover: setCursor };

  return {
    columns,
    rows,
    tools,
    limit,
    placed,
    tool,
    turn,
    cursor,
    note,
    editor,
    act,
    remove,
    rotate,
    nameOf,
    moveTo: (cell: Cell) => {
      setCursor(cell);
      setNote(describe(cell));
    },
    pick: (kind: Tool) => {
      setTool(kind);
      setNote(t("grid.chosen", { piece: nameOf(kind) }));
    },
  };
}

export type Placement = ReturnType<typeof usePlacement>;

const fills: Readonly<Record<Piece["kind"], string>> = {
  platform: "fill-island-game-dev",
  crate: "fill-island-backend",
  coin: "fill-island-backend",
  spike: "fill-island-web",
  lamp: "fill-island-ai",
  camera: "fill-island-ai",
};

// The grid on the page: the palette, then the level drawn flat, a cell of 24 pixels or more. It is
// one control for the keyboard: the arrows move the cursor, Enter places or picks up, Q and E turn,
// Delete takes away; and a tap does what Enter does.
export function PlacementGrid({
  placement,
  level,
}: {
  placement: Placement;
  // What stands there already.
  level?: WorkshopLevel;
}) {
  const t = useTranslations("Game.workshop");
  const { columns, rows, tools, limit, placed, tool, cursor, note } = placement;
  const { pieces, start, flag } = placed;
  const scroller = useRef<HTMLDivElement>(null);
  const keysId = useId();

  // The cursor stays in view on a narrow screen.
  useEffect(() => {
    const box = scroller.current;
    if (!box || box.scrollWidth <= box.clientWidth) return;
    const at = ((cursor.column + 0.5) / columns) * box.scrollWidth;
    if (at < box.scrollLeft + 40 || at > box.scrollLeft + box.clientWidth - 40) {
      box.scrollLeft = at - box.clientWidth / 2;
    }
  }, [cursor.column, columns]);

  const onKey = (event: KeyboardEvent) => {
    const step = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    }[event.key];
    if (step) {
      const [across = 0, up = 0] = step;
      placement.moveTo({
        column: Math.max(0, Math.min(columns - 1, cursor.column + across)),
        row: Math.max(0, Math.min(rows - 1, cursor.row + up)),
      });
    } else if (event.key === "Enter" || event.key === " ") placement.act(cursor);
    else if (event.key === "Delete" || event.key === "Backspace") placement.remove(cursor);
    else if (event.code === "KeyQ") placement.rotate(3);
    else if (event.code === "KeyE") placement.rotate(1);
    else return;
    event.preventDefault();
  };

  return (
    <section aria-label={t("grid.title")} className="flex min-w-0 flex-col gap-3">
      {tools.length > 1 && (
        <div role="group" aria-label={t("grid.palette")} className="flex flex-wrap gap-2">
          {tools.map((kind) => {
            const Icon = icons[kind];

            return (
              <Button
                key={kind}
                type="button"
                variant={tool === kind ? "secondary" : "outline"}
                size="touch"
                aria-pressed={tool === kind}
                data-tool={kind}
                onClick={() => {
                  placement.pick(kind);
                }}
              >
                <Icon aria-hidden="true" />
                {placement.nameOf(kind)}
              </Button>
            );
          })}
        </div>
      )}
      <div ref={scroller} className="overflow-x-auto rounded-sm border bg-muted">
        <div
          role="application"
          tabIndex={0}
          aria-label={t("grid.title")}
          aria-describedby={keysId}
          data-testid="grid"
          style={{ minWidth: `${String(columns * 24)}px` }}
          className="outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset"
          onKeyDown={onKey}
        >
          <svg
            viewBox={`0 0 ${String(columns)} ${String(rows)}`}
            aria-hidden="true"
            className="block w-full cursor-pointer"
            onClick={(event) => {
              const box = event.currentTarget.getBoundingClientRect();
              placement.act({
                column: Math.min(
                  columns - 1,
                  Math.max(0, Math.floor(((event.clientX - box.left) / box.width) * columns)),
                ),
                row: Math.min(
                  rows - 1,
                  Math.max(0, Math.floor(((box.bottom - event.clientY) / box.height) * rows)),
                ),
              });
            }}
          >
            {Array.from({ length: columns - 1 }, (_, index) => (
              <line
                key={`c${String(index)}`}
                x1={index + 1}
                x2={index + 1}
                y1={0}
                y2={rows}
                className="stroke-border"
                strokeWidth={0.03}
              />
            ))}
            {Array.from({ length: rows - 1 }, (_, index) => (
              <line
                key={`r${String(index)}`}
                x1={0}
                x2={columns}
                y1={index + 1}
                y2={index + 1}
                className="stroke-border"
                strokeWidth={0.03}
              />
            ))}
            {level?.solids.map(({ mesh }, index) => (
              <rect
                key={index}
                x={mesh.left}
                y={rows - mesh.top}
                width={mesh.right - mesh.left}
                height={mesh.top - mesh.bottom}
                className="fill-wood"
              />
            ))}
            {level?.exit && (
              <rect
                x={level.exit.left}
                y={rows - level.exit.top}
                width={level.exit.right - level.exit.left}
                height={level.exit.top - level.exit.bottom}
                rx={0.4}
                className="fill-island-ai"
              />
            )}
            {pieces.map((piece) => {
              const box = boxOfPiece(piece) ?? {
                left: piece.column + 0.2,
                right: piece.column + 0.8,
                bottom: piece.row,
                top: piece.row + 1,
              };
              const key = `${String(piece.column)}:${String(piece.row)}`;
              if (piece.kind === "coin") {
                return (
                  <circle
                    key={key}
                    cx={box.left + 0.5}
                    cy={rows - box.bottom - 0.5}
                    r={0.32}
                    className={fills.coin}
                  />
                );
              }
              if (piece.kind === "spike") {
                return (
                  <polygon
                    key={key}
                    points={`${String(box.left)},${String(rows - box.bottom)} ${String(box.left + 0.5)},${String(rows - box.top - 0.2)} ${String(box.right)},${String(rows - box.bottom)}`}
                    className={fills.spike}
                  />
                );
              }

              return (
                <rect
                  key={key}
                  x={box.left + 0.04}
                  y={rows - box.top + 0.04}
                  width={box.right - box.left - 0.08}
                  height={box.top - box.bottom - 0.08}
                  rx={piece.kind === "lamp" || piece.kind === "camera" ? 0.3 : 0.08}
                  className={fills[piece.kind]}
                />
              );
            })}
            {start && (
              <circle
                cx={start.column + 0.5}
                cy={rows - start.row - 0.42}
                r={0.4}
                className="fill-foreground"
              />
            )}
            {flag && (
              <path
                d={`M${String(flag.column + 0.3)} ${String(rows - flag.row)}v-0.95l0.6 0.25l-0.5 0.25v0.45z`}
                className="fill-destructive"
              />
            )}
            <rect
              x={cursor.column + 0.05}
              y={rows - cursor.row - 0.95}
              width={0.9}
              height={0.9}
              rx={0.12}
              fill="none"
              strokeWidth={0.1}
              className="stroke-foreground"
            />
          </svg>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="touch"
          onClick={() => {
            placement.act(cursor);
          }}
          className={cn("lg:hidden")}
        >
          {placement.nameOf(tool)}
        </Button>
        {tools.includes("platform") && (
          <Button
            type="button"
            variant="outline"
            size="icon-touch"
            aria-label={t("grid.turn")}
            onClick={() => {
              placement.rotate(1);
            }}
          >
            <RotateCw aria-hidden="true" />
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="icon-touch"
          aria-label={t("grid.remove")}
          onClick={() => {
            placement.remove(cursor);
          }}
        >
          <Trash2 aria-hidden="true" />
        </Button>
        <p className="text-sm tabular-nums">{t("grid.count", { placed: pieces.length, limit })}</p>
      </div>
      <p id={keysId} className="text-sm text-muted-foreground">
        {t("grid.keys")}
      </p>
      <p role="status" data-testid="grid-note" className="sr-only">
        {note}
      </p>
    </section>
  );
}
