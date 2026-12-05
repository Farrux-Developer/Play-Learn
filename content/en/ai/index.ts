import type { Track } from "@/content/schema";
import { mlBasics } from "@/content/en/ai/ml-basics";
import { neuralNetworks } from "@/content/en/ai/neural-networks";
import { projects } from "@/content/en/ai/projects";

export const aiTrack: Track = {
  id: "ai",
  slug: "ai",
  title: "AI and machine learning",
  description:
    "How a computer learns from examples: from averages and a first model to neural networks and projects of your own.",
  difficulty: "intermediate",
  modules: [mlBasics, neuralNetworks, projects],
};
