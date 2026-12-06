import type { Module } from "@/content/schema";
import { componentsJsx } from "@/content/ru/web/react/components-jsx";
import { effectsForms } from "@/content/ru/web/react/effects-forms";
import { listsConditions } from "@/content/ru/web/react/lists-conditions";
import { props } from "@/content/ru/web/react/props";
import { stateEvents } from "@/content/ru/web/react/state-events";

export const react: Module = {
  id: "web-react",
  slug: "react",
  title: "React",
  description: "Сборка интерфейсов из компонентов, которые сами обновляются вслед за данными.",
  lessons: [componentsJsx, props, listsConditions, stateEvents, effectsForms],
};
