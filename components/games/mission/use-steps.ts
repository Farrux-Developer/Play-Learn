import { useTranslations } from "next-intl";
import type { CityMission } from "@/content/city-schema";
import type { ForestMission } from "@/content/forest-schema";
import type { WarehouseMission } from "@/content/warehouse-schema";
import type { WorkshopMission } from "@/content/workshop-schema";
import { citySteps, forestSteps, warehouseSteps, workshopSteps } from "@/lib/games/steps";

// How a mission is played, before "Check": what to press, and what to watch while doing it.
export type StepWords = { readonly act: string; readonly watch: string };

export function useCitySteps(): (mission: CityMission) => StepWords {
  const t = useTranslations("Game.city.steps");

  return (mission) => {
    const key = citySteps(mission);

    return { act: t(`${key}.act`), watch: t(`${key}.watch`) };
  };
}

export function useForestSteps(): (mission: ForestMission) => StepWords {
  const t = useTranslations("Game.forest.steps");

  return (mission) => {
    const key = forestSteps(mission);

    return { act: t(`${key}.act`), watch: t(`${key}.watch`) };
  };
}

export function useWarehouseSteps(): (mission: WarehouseMission) => StepWords {
  const t = useTranslations("Game.warehouse.steps");

  return (mission) => {
    const key = warehouseSteps(mission);

    return { act: t(`${key}.act`), watch: t(`${key}.watch`) };
  };
}

export function useWorkshopSteps(): (mission: WorkshopMission) => StepWords {
  const t = useTranslations("Game.workshop.steps");

  return (mission) => {
    const key = workshopSteps(mission);

    return { act: t(`${key}.act`), watch: t(`${key}.watch`) };
  };
}
