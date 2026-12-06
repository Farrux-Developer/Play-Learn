import type { Locale } from "next-intl";
import { tracksIn } from "@/content";
import type { Lesson, Module, Track } from "@/content/schema";
import { routing } from "@/i18n/routing";

// The course in one language, as the tests of the course material read it.
export type Course = {
  locale: Locale;
  tracks: readonly Track[];
  // content/<language>/
  folder: URL;
  modules: { track: Track; module: Module }[];
  lessons: { track: Track; module: Module; lesson: Lesson; theory: URL }[];
};

function courseIn(locale: Locale): Course {
  const tracks = tracksIn(locale);
  const folder = new URL(`../../content/${locale}/`, import.meta.url);
  const modules = tracks.flatMap((track) => track.modules.map((module) => ({ track, module })));
  const lessons = modules.flatMap(({ track, module }) =>
    module.lessons.map((lesson) => ({
      track,
      module,
      lesson,
      theory: new URL(`${track.slug}/${module.slug}/${lesson.slug}.mdx`, folder),
    })),
  );

  return { locale, tracks, folder, modules, lessons };
}

export const courses: readonly Course[] = routing.locales.map(courseIn);

// The heading that closes every lesson's theory.
export const summaryHeading: Readonly<Record<Locale, string>> = {
  uz: "Eng muhimi",
  ru: "Главное",
  en: "Key points",
};
