// Which of a game's "how to play" steps (`Game.<game>.steps`) a mission shows: by what the learner
// does in it, so that missions played alike are explained alike.

import type { CityMission } from "@/content/city-schema";
import type { ForestMission } from "@/content/forest-schema";
import type { WarehouseMission } from "@/content/warehouse-schema";
import type { WorkshopMission } from "@/content/workshop-schema";

export function citySteps(mission: CityMission) {
  if (mission.kind === "code") return mission.isBug === true ? "bugCode" : "code";
  if (mission.isBoss === true) return "boss";
  if (mission.isBug === true) return "bug";
  if (mission.hasWidth === true) return "width";

  return mission.edits.includes("html") ? "html" : "css";
}

export function forestSteps(mission: ForestMission) {
  return mission.kind === "label" && mission.isBug === true ? "mislabel" : mission.kind;
}

export function warehouseSteps(mission: WarehouseMission) {
  if (mission.kind !== "code") return mission.kind;
  if (mission.isBug === true) return "bug";

  return mission.blueprint.tray.length > 0 ? "buildCode" : "code";
}

export function workshopSteps(mission: WorkshopMission) {
  return mission.kind === "code" && mission.isBug === true ? "bug" : mission.kind;
}
