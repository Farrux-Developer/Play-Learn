// What the page and the training worker say to each other.

import type { Fruit, Settings, Training } from "@/lib/games/ai/network";

export type TrainRequest = { settings: Settings; fruit: readonly Fruit[]; check: readonly Fruit[] };
export type TrainResponse = { training: Training };
