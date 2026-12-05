import type { Module } from "@/content/schema";
import { activations } from "@/content/en/ai/neural-networks/activations";
import { backpropagation } from "@/content/en/ai/neural-networks/backpropagation";
import { layersForward } from "@/content/en/ai/neural-networks/layers-forward";
import { perceptron } from "@/content/en/ai/neural-networks/perceptron";
import { training } from "@/content/en/ai/neural-networks/training";

export const neuralNetworks: Module = {
  id: "ai-neural-networks",
  slug: "neural-networks",
  title: "Neural networks",
  description:
    "From one neuron to a network of many layers: activations, the forward pass, backpropagation and training.",
  lessons: [perceptron, activations, layersForward, backpropagation, training],
};
