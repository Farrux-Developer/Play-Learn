// The messages between the page and the dispatch worker.

import type { Run, StageKind } from "@/lib/games/backend/simulate";
import type { Request } from "@/lib/games/backend/traffic";

export type DispatchRequest = {
  kind: StageKind;
  source: string;
  traffic: readonly Request[];
  reference: string;
};

export type DispatchResponse = { run: Run };
