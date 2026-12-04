import type { Module } from "@/content/schema";
import { cssBasics } from "@/content/tracks/web/html-css/css-basics";
import { firstPage } from "@/content/tracks/web/html-css/first-page";
import { flexboxGrid } from "@/content/tracks/web/html-css/flexbox-grid";
import { formsSemantics } from "@/content/tracks/web/html-css/forms-semantics";
import { textLinksImages } from "@/content/tracks/web/html-css/text-links-images";

export const htmlCss: Module = {
  id: "web-html-css",
  slug: "html-css",
  title: "HTML и CSS",
  description: "Из чего состоит веб-страница и как сделать её красивой и удобной.",
  lessons: [firstPage, textLinksImages, formsSemantics, cssBasics, flexboxGrid],
};
