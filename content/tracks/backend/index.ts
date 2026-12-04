import type { Track } from "@/content/schema";
import { algorithms } from "@/content/tracks/backend/algorithms";
import { apiArchitecture } from "@/content/tracks/backend/api-architecture";
import { databases } from "@/content/tracks/backend/databases";

export const backendTrack: Track = {
  id: "backend",
  slug: "backend",
  title: "Backend-инженерия",
  description:
    "То, что работает за кулисами сайтов и приложений: алгоритмы, базы данных, API и архитектура.",
  difficulty: "advanced",
  modules: [algorithms, databases, apiArchitecture],
};
