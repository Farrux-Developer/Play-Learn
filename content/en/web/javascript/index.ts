import type { Module } from "@/content/schema";
import { arraysObjects } from "@/content/en/web/javascript/arrays-objects";
import { conditionsLoops } from "@/content/en/web/javascript/conditions-loops";
import { domEvents } from "@/content/en/web/javascript/dom-events";
import { functions } from "@/content/en/web/javascript/functions";
import { variablesTypes } from "@/content/en/web/javascript/variables-types";

export const javascript: Module = {
  id: "web-javascript",
  slug: "javascript",
  title: "JavaScript",
  description: "The language that makes pages think, calculate and answer what people do.",
  lessons: [variablesTypes, conditionsLoops, functions, arraysObjects, domEvents],
};
