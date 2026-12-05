import type { Module } from "@/content/schema";
import { componentsJsx } from "@/content/uz/web/react/components-jsx";
import { effectsForms } from "@/content/uz/web/react/effects-forms";
import { listsConditions } from "@/content/uz/web/react/lists-conditions";
import { props } from "@/content/uz/web/react/props";
import { stateEvents } from "@/content/uz/web/react/state-events";

export const react: Module = {
  id: "web-react",
  slug: "react",
  title: "React",
  description: "Maʼlumot oʻzgarishi bilan oʻzi yangilanadigan komponentlardan interfeys yigʻish.",
  lessons: [componentsJsx, props, listsConditions, stateEvents, effectsForms],
};
