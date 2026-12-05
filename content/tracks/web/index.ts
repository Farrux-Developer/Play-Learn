import type { Track } from "@/content/schema";
import { htmlCss } from "@/content/tracks/web/html-css";
import { javascript } from "@/content/tracks/web/javascript";
import { react } from "@/content/tracks/web/react";

export const webTrack: Track = {
  id: "web",
  slug: "web",
  title: "Web-разработка с нуля",
  description:
    "От первой HTML-страницы до интерактивного приложения на React: разметка, стили, язык JavaScript и компоненты.",
  difficulty: "beginner",
  modules: [htmlCss, javascript, react],
};
