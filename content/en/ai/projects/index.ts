import type { Module } from "@/content/schema";
import { clustering } from "@/content/en/ai/projects/clustering";
import { digitRecognition } from "@/content/en/ai/projects/digit-recognition";
import { recommendations } from "@/content/en/ai/projects/recommendations";
import { spamFilter } from "@/content/en/ai/projects/spam-filter";
import { textGeneration } from "@/content/en/ai/projects/text-generation";

export const projects: Module = {
  id: "ai-projects",
  slug: "projects",
  title: "Practical projects",
  description:
    "We build working systems: a spam filter, recommendations, digit recognition, clusters and a text generator.",
  lessons: [spamFilter, recommendations, digitRecognition, clustering, textGeneration],
};
