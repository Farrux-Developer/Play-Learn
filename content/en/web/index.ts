import type { Track } from "@/content/schema";
import { htmlCss } from "@/content/en/web/html-css";
import { javascript } from "@/content/en/web/javascript";
import { react } from "@/content/en/web/react";

export const webTrack: Track = {
  id: "web",
  slug: "web",
  title: "Web development from scratch",
  description:
    "From your first HTML page to an interactive application in React: markup, styles, the JavaScript language and components.",
  difficulty: "beginner",
  modules: [htmlCss, javascript, react],
};
