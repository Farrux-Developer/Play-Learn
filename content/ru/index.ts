// The course in Russian: every track, in the order the catalog shows them.

import { aiTrack } from "@/content/ru/ai";
import { backendTrack } from "@/content/ru/backend";
import { gameDevTrack } from "@/content/ru/game-dev";
import { webTrack } from "@/content/ru/web";
import type { Track } from "@/content/schema";

export const tracks: readonly Track[] = [webTrack, aiTrack, backendTrack, gameDevTrack];
