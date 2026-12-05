import type { Module } from "@/content/schema";
import { clustering } from "@/content/ru/ai/projects/clustering";
import { digitRecognition } from "@/content/ru/ai/projects/digit-recognition";
import { recommendations } from "@/content/ru/ai/projects/recommendations";
import { spamFilter } from "@/content/ru/ai/projects/spam-filter";
import { textGeneration } from "@/content/ru/ai/projects/text-generation";

export const projects: Module = {
  id: "ai-projects",
  slug: "projects",
  title: "Практические проекты",
  description:
    "Собираем рабочие системы: фильтр спама, рекомендации, распознавание цифр, кластеры и генератор текста.",
  lessons: [spamFilter, recommendations, digitRecognition, clustering, textGeneration],
};
