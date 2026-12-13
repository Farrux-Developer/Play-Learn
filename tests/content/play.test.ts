import { describe, expect, it } from "vitest";
import { labWordsIn } from "@/content/play";
import { routing } from "@/i18n/routing";
import { labLevels } from "@/lib/play/lab";

// The words of the games on the 3D engine (content/<language>/play/).
describe.each(routing.locales)("the engine's test scene in %s", (locale) => {
  const words = labWordsIn(locale);

  it("has words for every level, and for no other", () => {
    expect(Object.keys(words.levels)).toEqual(labLevels.map((level) => level.id));
  });

  it("has a hint for every step of the tutorial, for keys and for a touch screen", () => {
    for (const level of labLevels) {
      const { tutorial } = words.levels[level.id];
      expect(Object.keys(tutorial)).toEqual(level.tutorial.map((step) => step.id));
      for (const hint of Object.values(tutorial)) {
        // A short line, read while playing.
        expect(hint.keys.length).toBeLessThanOrEqual(110);
        expect(hint.touch.length).toBeLessThanOrEqual(110);
        // A touch screen has no keys to name.
        expect(hint.touch).not.toMatch(/\{\w+\}/);
      }
    }
  });

  it("keeps to the language's own letters and signs", () => {
    const all = JSON.stringify(words);
    expect(all).not.toMatch(/['`]/);
    if (locale !== "ru") expect(all).not.toMatch(/[Ѐ-ӿ]/);
  });
});
