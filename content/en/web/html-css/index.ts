import type { Module } from "@/content/schema";
import { cssBasics } from "@/content/en/web/html-css/css-basics";
import { firstPage } from "@/content/en/web/html-css/first-page";
import { flexboxGrid } from "@/content/en/web/html-css/flexbox-grid";
import { formsSemantics } from "@/content/en/web/html-css/forms-semantics";
import { textLinksImages } from "@/content/en/web/html-css/text-links-images";

export const htmlCss: Module = {
  id: "web-html-css",
  slug: "html-css",
  title: "HTML and CSS",
  description: "What a web page is made of, and how to make it good-looking and easy to use.",
  lessons: [firstPage, textLinksImages, formsSemantics, cssBasics, flexboxGrid],
};
