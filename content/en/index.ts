// The course in English: every track, in the order the catalog shows them.

import { aiTrack } from "@/content/en/ai";
import { backendTrack } from "@/content/en/backend";
import { gameDevTrack } from "@/content/en/game-dev";
import { webTrack } from "@/content/en/web";
import type { Track } from "@/content/schema";

export const tracks: readonly Track[] = [webTrack, aiTrack, backendTrack, gameDevTrack];
