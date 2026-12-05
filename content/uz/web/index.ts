import type { Track } from "@/content/schema";
import { htmlCss } from "@/content/uz/web/html-css";
import { javascript } from "@/content/uz/web/javascript";
import { react } from "@/content/uz/web/react";

export const webTrack: Track = {
  id: "web",
  slug: "web",
  title: "Veb-dasturlash noldan",
  description:
    "Birinchi HTML-sahifadan React asosidagi interaktiv ilovagacha: belgilash, uslublar, JavaScript tili va komponentlar.",
  difficulty: "beginner",
  modules: [htmlCss, javascript, react],
};
