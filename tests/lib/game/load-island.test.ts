import { describe, expect, it } from "vitest";
import { islandsIn } from "@/content/islands";
import { routing } from "@/i18n/routing";
import { loadIsland, loadableIslands } from "@/lib/game/load-island";

describe.each(routing.locales)("loadIsland in %s", (locale) => {
  const islands = islandsIn(locale);

  it("knows every island", () => {
    expect(loadableIslands(locale).sort()).toEqual(islands.map((island) => island.track).sort());
  });

  it("loads the same island the language lists", async () => {
    for (const island of islands) {
      expect(await loadIsland(locale, island.track)).toBe(island);
    }
  });

  it("rejects an island that does not exist", async () => {
    let message = "";
    try {
      await loadIsland(locale, "toString");
    } catch (error) {
      message = error instanceof Error ? error.message : "";
    }

    expect(message).toContain("toString");
  });
});
