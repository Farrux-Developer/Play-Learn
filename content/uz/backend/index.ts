import type { Track } from "@/content/schema";
import { algorithms } from "@/content/uz/backend/algorithms";
import { apiArchitecture } from "@/content/uz/backend/api-architecture";
import { databases } from "@/content/uz/backend/databases";

export const backendTrack: Track = {
  id: "backend",
  slug: "backend",
  title: "Backend muhandisligi",
  description:
    "Sayt va ilovalarning parda ortida ishlaydigan qismi: algoritmlar, maʼlumotlar bazalari, API va arxitektura.",
  difficulty: "advanced",
  modules: [algorithms, databases, apiArchitecture],
};
