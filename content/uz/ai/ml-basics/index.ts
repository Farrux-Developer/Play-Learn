import type { Module } from "@/content/schema";
import { classificationMetrics } from "@/content/uz/ai/ml-basics/classification-metrics";
import { dataFeatures } from "@/content/uz/ai/ml-basics/data-features";
import { gradientDescent } from "@/content/uz/ai/ml-basics/gradient-descent";
import { linearRegression } from "@/content/uz/ai/ml-basics/linear-regression";
import { whatIsMl } from "@/content/uz/ai/ml-basics/what-is-ml";

export const mlBasics: Module = {
  id: "ai-ml-basics",
  slug: "ml-basics",
  title: "Mashinali oʻqitish asoslari",
  description:
    "Kompyuter misollardan qanday oʻrganadi: maʼlumotlar, birinchi model, gradiyent tushish va sifatni baholash.",
  lessons: [whatIsMl, dataFeatures, linearRegression, gradientDescent, classificationMetrics],
};
