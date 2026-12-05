import type { Module } from "@/content/schema";
import { clustering } from "@/content/tracks/ai/projects/clustering";
import { digitRecognition } from "@/content/tracks/ai/projects/digit-recognition";
import { recommendations } from "@/content/tracks/ai/projects/recommendations";
import { spamFilter } from "@/content/tracks/ai/projects/spam-filter";
import { textGeneration } from "@/content/tracks/ai/projects/text-generation";

export const projects: Module = {
  id: "ai-projects",
  slug: "projects",
  title: "Практические проекты",
  description:
    "Собираем рабочие системы: фильтр спама, рекомендации, распознавание цифр, кластеры и генератор текста.",
  lessons: [spamFilter, recommendations, digitRecognition, clustering, textGeneration],
};
