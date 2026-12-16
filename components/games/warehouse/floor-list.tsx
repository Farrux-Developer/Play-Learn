"use client";

import { Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId } from "react";
import { ChoiceRow, choiceInput } from "@/components/choice-row";
import { StatusShape } from "@/components/games/status-shape";
import { Button } from "@/components/ui/button";
import {
  type Blueprint,
  type Floor,
  type MachineKind,
  type Pad,
  nodeOf,
} from "@/lib/games/warehouse/layout";
import { cn } from "@/lib/utils";

// The machines a pad takes, of those the mission offers.
export const acceptedOn = (blueprint: Blueprint, pad: Pad): readonly MachineKind[] =>
  blueprint.tray.filter((kind) => !pad.accepts || pad.accepts.includes(kind));

// The machines the mission offers, one chosen at a time, with how many stand and may.
export function Tray({
  blueprint,
  floor,
  picked,
  onPick,
}: {
  blueprint: Blueprint;
  floor: Floor;
  picked: MachineKind | undefined;
  onPick: (kind: MachineKind) => void;
}) {
  const t = useTranslations("Game.warehouse");
  const name = useId();

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-sm font-medium">{t("floor.tray")}</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {blueprint.tray.map((kind) => {
          const placed = floor.nodes.filter((node) => !node.fixed && node.kind === kind).length;
          const allowed = blueprint.budget?.[kind];
          const wanted = blueprint.needs?.[kind];
          const machine = t(`machines.${kind}`);

          return (
            <ChoiceRow key={kind}>
              <input
                type="radio"
                name={name}
                className={choiceInput}
                checked={picked === kind}
                onChange={() => {
                  onPick(kind);
                }}
              />
              <span className="min-w-0 text-sm">
                {allowed !== undefined
                  ? t("floor.budget", { machine, placed, allowed })
                  : wanted !== undefined
                    ? t("floor.needs", { machine, count: wanted })
                    : machine}
              </span>
            </ChoiceRow>
          );
        })}
      </div>
    </fieldset>
  );
}

// The floor as a list: every place, what stands there and how busy it is at the moment shown. It is
// the control surface of the floor, for a mouse, a finger and a keyboard alike; the scene beside it
// shows the same.
export function FloorList({
  blueprint,
  floor,
  places,
  selected,
  loadOf,
  isDown,
  onSelect,
  onRemove,
}: {
  blueprint: Blueprint;
  floor: Floor;
  places: (id: string) => string;
  selected: string | undefined;
  // Undefined before a shift has run.
  loadOf: (id: string) => number | undefined;
  isDown: (id: string) => boolean;
  onSelect: (id: string) => void;
  onRemove: (id: string) => void;
}) {
  const t = useTranslations("Game.warehouse");
  const spots = [...blueprint.fixtures, ...blueprint.pads].sort(
    (a, b) => a.col - b.col || a.row - b.row,
  );

  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-medium">{t("floor.title")}</h3>
      <ul className="flex flex-col gap-1.5">
        {spots.map((spot) => {
          const node = nodeOf(floor, spot.id);
          const pad = blueprint.pads.find(({ id }) => id === spot.id);
          const place = places(spot.id);
          const load = node && node.kind !== "dock" ? loadOf(spot.id) : undefined;
          const machines = pad
            ? acceptedOn(blueprint, pad)
                .map((kind) => t(`machines.${kind}`))
                .join(", ")
            : "";
          const canRemove = node !== undefined && pad !== undefined && blueprint.tray.length > 0;

          return (
            <li key={spot.id} className="flex items-stretch gap-1.5">
              <button
                type="button"
                data-testid={`place-${spot.id}`}
                aria-pressed={selected === spot.id}
                onClick={() => {
                  onSelect(spot.id);
                }}
                onKeyDown={(event) => {
                  if ((event.key === "Delete" || event.key === "Backspace") && canRemove) {
                    event.preventDefault();
                    onRemove(spot.id);
                  }
                }}
                className={cn(
                  "flex min-h-11 min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-0.5 rounded-tile border bg-background px-3 py-2 text-left text-sm hover:border-wood/60 aria-pressed:border-wood aria-pressed:bg-accent",
                  !node && "border-dashed",
                )}
              >
                {!node && <Plus aria-hidden="true" className="size-4 shrink-0 text-wood" />}
                <span className="min-w-0 flex-1">
                  {!node
                    ? t("floor.empty", { place, machines })
                    : place === t(`machines.${node.kind}`)
                      ? place
                      : t("floor.pad", { place, machine: t(`machines.${node.kind}`) })}
                </span>
                {node && !node.fixed && node.name !== node.id && pad?.name !== undefined && (
                  <code className="rounded-xs bg-muted px-1.5 text-xs">{node.name}</code>
                )}
                {node?.kind === "desk" && (
                  <code className="rounded-xs bg-muted px-1.5 text-xs">{node.name}</code>
                )}
                {node && isDown(spot.id) ? (
                  <span className="flex items-center gap-1.5 text-xs text-destructive">
                    <StatusShape status="error" />
                    {t("floor.down")}
                  </span>
                ) : (
                  load !== undefined && (
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                      <StatusShape status={load >= 0.9 ? "check" : "ok"} />
                      {t("floor.load", { percent: Math.round(load * 100) })}
                    </span>
                  )
                )}
              </button>
              {canRemove && (
                <Button
                  type="button"
                  variant="outline"
                  size="icon-touch"
                  aria-label={t("floor.remove", { place })}
                  onClick={() => {
                    onRemove(spot.id);
                  }}
                >
                  <X aria-hidden="true" />
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
