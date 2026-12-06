import type { Module } from "@/content/schema";
import { cssBasics } from "@/content/uz/web/html-css/css-basics";
import { firstPage } from "@/content/uz/web/html-css/first-page";
import { flexboxGrid } from "@/content/uz/web/html-css/flexbox-grid";
import { formsSemantics } from "@/content/uz/web/html-css/forms-semantics";
import { textLinksImages } from "@/content/uz/web/html-css/text-links-images";

export const htmlCss: Module = {
  id: "web-html-css",
  slug: "html-css",
  title: "HTML va CSS",
  description:
    "Veb-sahifa nimalardan iborat va uni qanday qilib chiroyli hamda qulay qilish mumkin.",
  lessons: [firstPage, textLinksImages, formsSemantics, cssBasics, flexboxGrid],
};
