import type { Module } from "@/content/schema";
import { complexity } from "@/content/tracks/backend/algorithms/complexity";
import { dataStructures } from "@/content/tracks/backend/algorithms/data-structures";
import { recursionTrees } from "@/content/tracks/backend/algorithms/recursion-trees";
import { search } from "@/content/tracks/backend/algorithms/search";
import { sorting } from "@/content/tracks/backend/algorithms/sorting";

export const algorithms: Module = {
  id: "backend-algorithms",
  slug: "algorithms",
  title: "Алгоритмы и структуры данных",
  description:
    "Как работает быстрый код: оценка скорости, поиск, сортировка, стеки, очереди, деревья и графы.",
  lessons: [complexity, search, sorting, dataStructures, recursionTrees],
};
