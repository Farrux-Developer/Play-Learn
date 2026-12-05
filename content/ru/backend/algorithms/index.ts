import type { Module } from "@/content/schema";
import { complexity } from "@/content/ru/backend/algorithms/complexity";
import { dataStructures } from "@/content/ru/backend/algorithms/data-structures";
import { recursionTrees } from "@/content/ru/backend/algorithms/recursion-trees";
import { search } from "@/content/ru/backend/algorithms/search";
import { sorting } from "@/content/ru/backend/algorithms/sorting";

export const algorithms: Module = {
  id: "backend-algorithms",
  slug: "algorithms",
  title: "Алгоритмы и структуры данных",
  description:
    "Как работает быстрый код: оценка скорости, поиск, сортировка, стеки, очереди, деревья и графы.",
  lessons: [complexity, search, sorting, dataStructures, recursionTrees],
};
