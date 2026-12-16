"use client";

import { useTranslations } from "next-intl";
import { ForestPlay } from "@/components/games/forest/forest-play";
import { MissionGame } from "@/components/games/mission/mission-game";
import { useForestSteps } from "@/components/games/mission/use-steps";
import type { ForestWords } from "@/content/forest-schema";
import { BOSS_FOREST, forestMissions } from "@/content/games/forest";
import { useForestStore } from "@/store/forest-store";

// Neuro-Forest, the AI island's game: fifteen missions in six worlds, in which the learner teaches
// the creatures of a forest to tell good berries from bad ones
// (docs/superpowers/specs/2026-12-11-neuro-forest-design.md).
export function ForestGame({ words }: { words: ForestWords }) {
  const t = useTranslations("Game.forest");
  const stepsOf = useForestSteps();
  const missions = forestMissions.map((mission, index) => {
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
      game="forest"
      island="ai"
      missions={missions}
      boss={BOSS_FOREST}
      store={useForestStore}
    >
      {(context) => {
        const mission = forestMissions[context.index];

        return (
          <ForestPlay
            mission={mission}
            words={words[mission.id]}
            isBoss={mission.id === BOSS_FOREST}
            context={context}
          />
        );
      }}
    </MissionGame>
  );
}
