import type { Module } from "@/content/schema";
import { classificationMetrics } from "@/content/en/ai/ml-basics/classification-metrics";
import { dataFeatures } from "@/content/en/ai/ml-basics/data-features";
import { gradientDescent } from "@/content/en/ai/ml-basics/gradient-descent";
import { linearRegression } from "@/content/en/ai/ml-basics/linear-regression";
import { whatIsMl } from "@/content/en/ai/ml-basics/what-is-ml";

export const mlBasics: Module = {
  id: "ai-ml-basics",
  slug: "ml-basics",
  title: "The basics of machine learning",
  description:
    "How a computer learns from examples: data, a first model, gradient descent and judging quality.",
  lessons: [whatIsMl, dataFeatures, linearRegression, gradientDescent, classificationMetrics],
};
