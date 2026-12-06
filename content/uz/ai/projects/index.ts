import type { Module } from "@/content/schema";
import { clustering } from "@/content/uz/ai/projects/clustering";
import { digitRecognition } from "@/content/uz/ai/projects/digit-recognition";
import { recommendations } from "@/content/uz/ai/projects/recommendations";
import { spamFilter } from "@/content/uz/ai/projects/spam-filter";
import { textGeneration } from "@/content/uz/ai/projects/text-generation";

export const projects: Module = {
  id: "ai-projects",
  slug: "projects",
  title: "Amaliy loyihalar",
  description:
    "Ishlaydigan tizimlarni yigʻamiz: spam filtri, tavsiyalar, raqamlarni tanish, klasterlar va matn generatori.",
  lessons: [spamFilter, recommendations, digitRecognition, clustering, textGeneration],
};
