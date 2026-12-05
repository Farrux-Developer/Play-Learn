import type { Module } from "@/content/schema";
import { complexity } from "@/content/en/backend/algorithms/complexity";
import { dataStructures } from "@/content/en/backend/algorithms/data-structures";
import { recursionTrees } from "@/content/en/backend/algorithms/recursion-trees";
import { search } from "@/content/en/backend/algorithms/search";
import { sorting } from "@/content/en/backend/algorithms/sorting";

export const algorithms: Module = {
  id: "backend-algorithms",
  slug: "algorithms",
  title: "Algorithms and data structures",
  description:
    "How fast code works: judging speed, search, sorting, stacks, queues, trees and graphs.",
  lessons: [complexity, search, sorting, dataStructures, recursionTrees],
};
