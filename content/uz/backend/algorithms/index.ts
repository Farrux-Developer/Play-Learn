import type { Module } from "@/content/schema";
import { complexity } from "@/content/uz/backend/algorithms/complexity";
import { dataStructures } from "@/content/uz/backend/algorithms/data-structures";
import { recursionTrees } from "@/content/uz/backend/algorithms/recursion-trees";
import { search } from "@/content/uz/backend/algorithms/search";
import { sorting } from "@/content/uz/backend/algorithms/sorting";

export const algorithms: Module = {
  id: "backend-algorithms",
  slug: "algorithms",
  title: "Algoritmlar va maʼlumotlar tuzilmalari",
  description:
    "Tez kod qanday ishlaydi: tezlikni baholash, qidiruv, saralash, steklar, navbatlar, daraxtlar va graflar.",
  lessons: [complexity, search, sorting, dataStructures, recursionTrees],
};
