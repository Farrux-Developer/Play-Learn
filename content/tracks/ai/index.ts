import type { Track } from "@/content/schema";
import { mlBasics } from "@/content/tracks/ai/ml-basics";
import { neuralNetworks } from "@/content/tracks/ai/neural-networks";
import { projects } from "@/content/tracks/ai/projects";

export const aiTrack: Track = {
  id: "ai",
  slug: "ai",
  title: "AI и машинное обучение",
  description:
    "Как компьютер учится на примерах: от средних значений и первой модели до нейронных сетей и собственных проектов.",
  difficulty: "intermediate",
  modules: [mlBasics, neuralNetworks, projects],
};
