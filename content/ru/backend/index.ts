import type { Track } from "@/content/schema";
import { algorithms } from "@/content/ru/backend/algorithms";
import { apiArchitecture } from "@/content/ru/backend/api-architecture";
import { databases } from "@/content/ru/backend/databases";

export const backendTrack: Track = {
  id: "backend",
  slug: "backend",
  title: "Backend-инженерия",
  description:
    "То, что работает за кулисами сайтов и приложений: алгоритмы, базы данных, API и архитектура.",
  difficulty: "advanced",
  modules: [algorithms, databases, apiArchitecture],
};
