// The course in Uzbek: every track, in the order the catalog shows them.

import { aiTrack } from "@/content/uz/ai";
import { backendTrack } from "@/content/uz/backend";
import { gameDevTrack } from "@/content/uz/game-dev";
import { webTrack } from "@/content/uz/web";
import type { Track } from "@/content/schema";

export const tracks: readonly Track[] = [webTrack, aiTrack, backendTrack, gameDevTrack];
