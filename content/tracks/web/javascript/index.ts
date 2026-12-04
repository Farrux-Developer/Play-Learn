import type { Module } from "@/content/schema";
import { arraysObjects } from "@/content/tracks/web/javascript/arrays-objects";
import { conditionsLoops } from "@/content/tracks/web/javascript/conditions-loops";
import { domEvents } from "@/content/tracks/web/javascript/dom-events";
import { functions } from "@/content/tracks/web/javascript/functions";
import { variablesTypes } from "@/content/tracks/web/javascript/variables-types";

export const javascript: Module = {
  id: "web-javascript",
  slug: "javascript",
  title: "JavaScript",
  description: "Язык, который заставляет страницы думать, считать и отвечать на действия.",
  lessons: [variablesTypes, conditionsLoops, functions, arraysObjects, domEvents],
};
