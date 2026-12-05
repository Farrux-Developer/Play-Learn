import { describe, expect, it } from "vitest";
import { tracksIn } from "@/content";
import { routing } from "@/i18n/routing";
import { loadTrack, loadableTracks } from "@/lib/game/load-track";

describe.each(routing.locales)("loadTrack in %s", (locale) => {
  const tracks = tracksIn(locale);

  it("knows every track of the course", () => {
    expect(loadableTracks(locale).sort()).toEqual(tracks.map((track) => track.slug).sort());
  });

  it("loads the same track the course lists", async () => {
    for (const track of tracks) {
      expect(await loadTrack(locale, track.slug)).toBe(track);
    }
  });

  it("rejects a track that does not exist", async () => {
    let message = "";
    try {
      await loadTrack(locale, "toString");
    } catch (error) {
      message = error instanceof Error ? error.message : "";
    }

    expect(message).toContain("toString");
  });
});
