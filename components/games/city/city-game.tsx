"use client";

import { useTranslations } from "next-intl";
import { CityHud } from "@/components/games/city/city-hud";
import { MissionPlay } from "@/components/games/city/mission-play";
import { MissionGame } from "@/components/games/mission/mission-game";
import { useCitySteps } from "@/components/games/mission/use-steps";
import type { CityWords } from "@/content/city-schema";
import { BOSS_MISSION, cityMissions } from "@/content/games/city";
import { useCityStore } from "@/store/city-store";

// Coder City, the Web island's game: sixteen missions in four worlds and the Chaos Troll, in which
// the learner builds a city out of HTML, CSS and JavaScript
// (docs/superpowers/specs/2026-12-11-coder-city-design.md).
export function CityGame({ words }: { words: CityWords }) {
  const t = useTranslations("Game.city");
  const stepsOf = useCitySteps();
  const missions = cityMissions.map((mission, index) => {
    const group = t(`worlds.${mission.world}`);

    return {
      id: mission.id,
      title: words[mission.id].title,
      group,
      label:
        mission.id === BOSS_MISSION
          ? t("bossLabel")
          : t("mission", { number: index + 1, world: group }),
      words: words[mission.id],
      steps: stepsOf(mission),
      isBug: mission.isBug === true,
    };
  });

  return (
    <MissionGame
      game="city"
      island="web"
      missions={missions}
      boss={BOSS_MISSION}
      store={useCityStore}
      renderMap={(props) => <CityHud {...props} words={words} missions={cityMissions} />}
    >
      {(context) => {
        const mission = cityMissions[context.index];

        return <MissionPlay mission={mission} words={words[mission.id]} context={context} />;
      }}
    </MissionGame>
  );
}
