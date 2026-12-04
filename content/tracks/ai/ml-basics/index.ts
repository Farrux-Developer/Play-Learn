import type { Module } from "@/content/schema";
import { classificationMetrics } from "@/content/tracks/ai/ml-basics/classification-metrics";
import { dataFeatures } from "@/content/tracks/ai/ml-basics/data-features";
import { gradientDescent } from "@/content/tracks/ai/ml-basics/gradient-descent";
import { linearRegression } from "@/content/tracks/ai/ml-basics/linear-regression";
import { whatIsMl } from "@/content/tracks/ai/ml-basics/what-is-ml";

export const mlBasics: Module = {
  id: "ai-ml-basics",
  slug: "ml-basics",
  title: "Основы машинного обучения",
  description:
    "Как компьютер учится на примерах: данные, первая модель, градиентный спуск и оценка качества.",
  lessons: [whatIsMl, dataFeatures, linearRegression, gradientDescent, classificationMetrics],
};
