import type { Track } from "@/content/schema";
import { mlBasics } from "@/content/uz/ai/ml-basics";
import { neuralNetworks } from "@/content/uz/ai/neural-networks";
import { projects } from "@/content/uz/ai/projects";

export const aiTrack: Track = {
  id: "ai",
  slug: "ai",
  title: "Sunʼiy intellekt va mashinali oʻqitish",
  description:
    "Kompyuter misollardan qanday oʻrganadi: oʻrtacha qiymatlar va birinchi modeldan neyron tarmoqlar hamda oʻz loyihalaringizgacha.",
  difficulty: "intermediate",
  modules: [mlBasics, neuralNetworks, projects],
};
