import type { Module } from "@/content/schema";
import { componentsJsx } from "@/content/en/web/react/components-jsx";
import { effectsForms } from "@/content/en/web/react/effects-forms";
import { listsConditions } from "@/content/en/web/react/lists-conditions";
import { props } from "@/content/en/web/react/props";
import { stateEvents } from "@/content/en/web/react/state-events";

export const react: Module = {
  id: "web-react",
  slug: "react",
  title: "React",
  description: "Building interfaces out of components that update themselves as the data changes.",
  lessons: [componentsJsx, props, listsConditions, stateEvents, effectsForms],
};
