import type { Track } from "@/content/schema";
import { htmlCss } from "@/content/ru/web/html-css";
import { javascript } from "@/content/ru/web/javascript";
import { react } from "@/content/ru/web/react";

export const webTrack: Track = {
  id: "web",
  slug: "web",
  title: "Web-разработка с нуля",
  description:
    "От первой HTML-страницы до интерактивного приложения на React: разметка, стили, язык JavaScript и компоненты.",
  difficulty: "beginner",
  modules: [htmlCss, javascript, react],
};
