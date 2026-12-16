"use client";

import { useTranslations } from "next-intl";
import { MissionGame } from "@/components/games/mission/mission-game";
import { useWarehouseSteps } from "@/components/games/mission/use-steps";
import { FloorPlay } from "@/components/games/warehouse/floor-play";
import { RacePlay } from "@/components/games/warehouse/race-play";
import { RackPlay } from "@/components/games/warehouse/rack-play";
import type { WarehouseWords } from "@/content/warehouse-schema";
import { BOSS_WAREHOUSE, warehouseMissions } from "@/content/games/warehouse";
import { useWarehouseStore } from "@/store/warehouse-store";

// Warehouse-Server, the Backend island's game: sixteen missions in four worlds and Black Friday, in
// which the learner runs a warehouse that is a server: requests come as parcels, and the machines
// that route, guard, answer, cache, queue and share them are the learner's
// (docs/superpowers/specs/2026-12-11-warehouse-server-design.md).
export function WarehouseGame({ words }: { words: WarehouseWords }) {
  const t = useTranslations("Game.warehouse");
  const stepsOf = useWarehouseSteps();
  const missions = warehouseMissions.map((mission, index) => {
    const group = t(`worlds.${mission.world}`);

    return {
      id: mission.id,
      title: words[mission.id].title,
      group,
      label: t("mission", { number: index + 1, world: group }),
      words: words[mission.id],
      steps: stepsOf(mission),
      isBug: mission.isBug === true,
    };
  });

  return (
    <MissionGame
      game="warehouse"
      island="backend"
      missions={missions}
      boss={BOSS_WAREHOUSE}
      store={useWarehouseStore}
    >
      {(context) => {
        const mission = warehouseMissions[context.index];
        const common = { words: words[mission.id], context };
        if (mission.kind === "sql") return <RackPlay mission={mission} {...common} />;
        if (mission.kind === "race") return <RacePlay mission={mission} {...common} />;

        return <FloorPlay mission={mission} isBoss={mission.id === BOSS_WAREHOUSE} {...common} />;
      }}
    </MissionGame>
  );
}
