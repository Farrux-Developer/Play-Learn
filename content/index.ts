// Every track of the course, in the order the catalog shows them. Register new tracks here.

import type { Track } from "@/content/schema";
import { aiTrack } from "@/content/tracks/ai";
import { backendTrack } from "@/content/tracks/backend";
import { gameDevTrack } from "@/content/tracks/game-dev";
import { webTrack } from "@/content/tracks/web";

export const tracks: readonly Track[] = [webTrack, aiTrack, backendTrack, gameDevTrack];
