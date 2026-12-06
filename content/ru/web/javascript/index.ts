import type { Module } from "@/content/schema";
import { arraysObjects } from "@/content/ru/web/javascript/arrays-objects";
import { conditionsLoops } from "@/content/ru/web/javascript/conditions-loops";
import { domEvents } from "@/content/ru/web/javascript/dom-events";
import { functions } from "@/content/ru/web/javascript/functions";
import { variablesTypes } from "@/content/ru/web/javascript/variables-types";

export const javascript: Module = {
  id: "web-javascript",
  slug: "javascript",
  title: "JavaScript",
  description: "Язык, который заставляет страницы думать, считать и отвечать на действия.",
  lessons: [variablesTypes, conditionsLoops, functions, arraysObjects, domEvents],
};
