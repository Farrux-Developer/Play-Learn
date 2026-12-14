"use client";

import { useTranslations } from "next-intl";
import { MissionGame } from "@/components/games/mission/mission-game";
import { useWorkshopSteps } from "@/components/games/mission/use-steps";
import { BossPlay } from "@/components/games/workshop/boss-play";
import { CodePlay } from "@/components/games/workshop/code-play";
import { CollidersPlay } from "@/components/games/workshop/colliders-play";
import { OrderPlay } from "@/components/games/workshop/order-play";
import { PlacePlay } from "@/components/games/workshop/place-play";
import { ShaderPlay } from "@/components/games/workshop/shader-play";
import { SharedGame } from "@/components/games/workshop/shared-game";
import { TunePlay } from "@/components/games/workshop/tune-play";
import { workshopMissions } from "@/content/games/workshop";
import { WORKSHOP_BOSS, type WorkshopWords } from "@/content/workshop-schema";
import { useWorkshopStore } from "@/store/workshop-store";

// World Workshop, the Game Dev island's game: fourteen missions in five stations and the Lag, in
// which the learner makes what a game is made of (gravity, a loop, a feel, a portal) and plays it;
// then builds a game of their own, publishes it into the portal and defends it
// (docs/superpowers/specs/2026-12-11-world-workshop-design.md). A link to a published game opens it
// above the missions.
export function WorkshopGame({ words }: { words: WorkshopWords }) {
  const t = useTranslations("Game.workshop");
  const stepsOf = useWorkshopSteps();
  const missions = workshopMissions.map((mission, index) => {
    const group = words.stations[mission.station];

    return {
      id: mission.id,
      title: words.missions[mission.id].title,
      group,
      label:
        mission.id === WORKSHOP_BOSS
          ? t("bossLabel")
          : t("mission", { number: index + 1, station: group }),
      words: words.missions[mission.id],
      steps: stepsOf(mission),
      isBug: mission.isBug === true,
    };
  });

  return (
    <div className="flex flex-col gap-6">
      <SharedGame />
      <MissionGame
        game="workshop"
        island="game-dev"
        missions={missions}
        boss={WORKSHOP_BOSS}
        store={useWorkshopStore}
      >
        {(context) => {
          const mission = workshopMissions[context.index];
          const common = {
            words: words.missions[mission.id],
            context,
          };
          switch (mission.kind) {
            case "tune":
              return <TunePlay mission={mission} {...common} />;
            case "code":
              return <CodePlay mission={mission} {...common} />;
            case "order":
              return <OrderPlay mission={mission} {...common} />;
            case "place":
              return <PlacePlay mission={mission} {...common} />;
            case "shader":
              return <ShaderPlay mission={mission} {...common} />;
            case "colliders":
              return <CollidersPlay mission={mission} {...common} />;
            case "boss":
              return <BossPlay mission={mission} {...common} />;
          }
        }}
      </MissionGame>
    </div>
  );
}
