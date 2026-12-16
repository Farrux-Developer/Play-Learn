"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { WarehouseScene } from "@/components/three/warehouse-scene";
import type { SlideProps } from "@/components/tour/slide-props";
import { warehouseMissions } from "@/content/games/warehouse";
import type { ShiftClock } from "@/lib/games/warehouse/clock";
import { floorOf } from "@/lib/games/warehouse/layout";
import type { ShiftView } from "@/lib/games/warehouse/protocol";
import { runInWarehouse } from "@/lib/games/warehouse/runner";
import type { FloorMission } from "@/lib/games/warehouse/shift";
import { endOf } from "@/lib/games/warehouse/view";

const mission = warehouseMissions.find(
  (one): one is FloorMission => one.id === "warehouse-black-friday",
);
// Seconds the shift takes on the screen.
const SECONDS = 9.4;

// Warehouse-Server on Black Friday: the parcels of a whole shift through a finished warehouse.
export default function BackendSlide({ isShown, isStill, onReady, onFail }: SlideProps) {
  const [shift, setShift] = useState<ShiftView>();
  const clock = useRef<ShiftClock>({ tick: 0 });
  const floor = useMemo(
    () => mission && floorOf(mission.blueprint, mission.solution.pieces, mission.solution.values),
    [],
  );

  useEffect(() => {
    if (!mission) return;
    let isCurrent = true;
    runInWarehouse({ kind: "check", mission, draft: mission.solution }).then((answer) => {
      if (isCurrent && answer.kind === "check") setShift(answer.shift);
    }, onFail);

    return () => {
      isCurrent = false;
    };
  }, [onFail]);

  const timeline = shift?.timeline;
  useEffect(() => {
    if (!isShown || !timeline || isStill) return;
    const from = performance.now();
    const end = endOf(timeline);
    let frame = requestAnimationFrame(function step(now) {
      clock.current.tick = Math.min(end, ((now - from) / 1000 / SECONDS) * end);
      frame = requestAnimationFrame(step);
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [isShown, isStill, timeline]);

  return (
    mission &&
    floor && (
      <WarehouseScene
        world={{
          stage: "floor",
          blueprint: mission.blueprint,
          floor,
          timeline,
          failures: [],
          selected: undefined,
        }}
        circle={0}
        clock={clock}
        frameloop={isStill ? "demand" : "always"}
        hasEffects={!isStill}
        onReady={onReady}
        onFail={onFail}
      />
    )
  );
}
