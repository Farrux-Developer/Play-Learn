"use client";

import { useTranslations } from "next-intl";
import { ForestPlay } from "@/components/games/forest/forest-play";
import { MissionBriefing } from "@/components/games/mission-briefing";
import { MissionGame } from "@/components/games/mission/mission-game";
import type { ForestWords } from "@/content/forest-schema";
import { BOSS_FOREST, forestMissions } from "@/content/games/forest";
import { useForestStore } from "@/store/forest-store";

// Neuro-Forest, the AI island's game: fifteen missions in six worlds, in which the learner teaches
// the creatures of a forest to tell good berries from bad ones
// (docs/superpowers/specs/2026-12-11-neuro-forest-design.md).
export function ForestGame({ words }: { words: ForestWords }) {
  const t = useTranslations("Game.forest");
  const missions = forestMissions.map((mission) => ({
    id: mission.id,
    title: words[mission.id].title,
    group: t(`worlds.${mission.world}`),
  }));
  const labelOf = (index: number) =>
    t("mission", { number: index + 1, world: missions[index].group });

  return (
    <MissionGame
      game="forest"
      island="ai"
      missions={missions}
      boss={BOSS_FOREST}
      store={useForestStore}
      opening={<MissionBriefing words={words[forestMissions[0].id]} label={labelOf(0)} />}
    >
      {(context) => {
        const mission = forestMissions[context.index];

        return (
          <ForestPlay
            mission={mission}
            words={words[mission.id]}
            label={labelOf(context.index)}
            isBoss={mission.id === BOSS_FOREST}
            context={context}
          />
        );
      }}
    </MissionGame>
  );
}
