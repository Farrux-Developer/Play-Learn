// The messages between the page and the lab worker.

import type { CodeStage } from "@/content/games/game-dev";
import type { StageRun } from "@/lib/games/game-dev/run";

export type LabRequest = { stage: CodeStage; source: string };

export type LabResponse = { result: StageRun };
