import type { Module } from "@/content/schema";
import { activations } from "@/content/ru/ai/neural-networks/activations";
import { backpropagation } from "@/content/ru/ai/neural-networks/backpropagation";
import { layersForward } from "@/content/ru/ai/neural-networks/layers-forward";
import { perceptron } from "@/content/ru/ai/neural-networks/perceptron";
import { training } from "@/content/ru/ai/neural-networks/training";

export const neuralNetworks: Module = {
  id: "ai-neural-networks",
  slug: "neural-networks",
  title: "Нейронные сети",
  description:
    "От одного нейрона до многослойной сети: активации, прямой проход, обратное распространение и обучение.",
  lessons: [perceptron, activations, layersForward, backpropagation, training],
};
