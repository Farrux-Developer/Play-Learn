import type { Module } from "@/content/schema";
import { arraysObjects } from "@/content/uz/web/javascript/arrays-objects";
import { conditionsLoops } from "@/content/uz/web/javascript/conditions-loops";
import { domEvents } from "@/content/uz/web/javascript/dom-events";
import { functions } from "@/content/uz/web/javascript/functions";
import { variablesTypes } from "@/content/uz/web/javascript/variables-types";

export const javascript: Module = {
  id: "web-javascript",
  slug: "javascript",
  title: "JavaScript",
  description:
    "Sahifalarni oʻylashga, hisoblashga va harakatlarga javob berishga majbur qiladigan til.",
  lessons: [variablesTypes, conditionsLoops, functions, arraysObjects, domEvents],
};
