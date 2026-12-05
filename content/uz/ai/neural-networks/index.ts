import type { Module } from "@/content/schema";
import { activations } from "@/content/uz/ai/neural-networks/activations";
import { backpropagation } from "@/content/uz/ai/neural-networks/backpropagation";
import { layersForward } from "@/content/uz/ai/neural-networks/layers-forward";
import { perceptron } from "@/content/uz/ai/neural-networks/perceptron";
import { training } from "@/content/uz/ai/neural-networks/training";

export const neuralNetworks: Module = {
  id: "ai-neural-networks",
  slug: "neural-networks",
  title: "Neyron tarmoqlar",
  description:
    "Bitta neyrondan koʻp qatlamli tarmoqqacha: faollashtirish, toʻgʻri oʻtish, teskari tarqalish va oʻqitish.",
  lessons: [perceptron, activations, layersForward, backpropagation, training],
};
