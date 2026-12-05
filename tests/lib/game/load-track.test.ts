import { describe, expect, it } from "vitest";
import { tracks } from "@/content";
import { loadTrack, loadableTracks } from "@/lib/game/load-track";

describe("loadTrack", () => {
  it("knows every track of the course", () => {
    expect([...loadableTracks].sort()).toEqual(tracks.map((track) => track.slug).sort());
  });

  it("loads the same track the course lists", async () => {
    for (const track of tracks) {
      expect(await loadTrack(track.slug)).toBe(track);
    }
  });

  it("rejects a track that does not exist", async () => {
    let message = "";
    try {
      await loadTrack("toString");
    } catch (error) {
      message = error instanceof Error ? error.message : "";
    }

    expect(message).toContain("toString");
  });
});
