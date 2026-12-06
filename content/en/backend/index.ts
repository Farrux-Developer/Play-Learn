import type { Track } from "@/content/schema";
import { algorithms } from "@/content/en/backend/algorithms";
import { apiArchitecture } from "@/content/en/backend/api-architecture";
import { databases } from "@/content/en/backend/databases";

export const backendTrack: Track = {
  id: "backend",
  slug: "backend",
  title: "Backend engineering",
  description:
    "What works behind the scenes of sites and applications: algorithms, databases, APIs and architecture.",
  difficulty: "advanced",
  modules: [algorithms, databases, apiArchitecture],
};
