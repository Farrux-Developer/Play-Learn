import { describe, expect, it } from "vitest";
import { TIPS, gaze, guidePlaceOf } from "@/lib/guide";
import en from "@/messages/en.json";

describe("the guide", () => {
  it("knows where it stands", () => {
    const places = {
      "/": "home",
      "/play": "hall",
      "/play/lab": "lab",
      "/play/web/layout": "worlds",
      "/game/web": "web",
      "/game/game-dev": "game-dev",
      "/game/unknown": "hall",
      "/tracks/web/first-page": "lessons",
    };
    for (const [path, place] of Object.entries(places)) {
      expect(guidePlaceOf(path), path).toBe(place);
    }
  });

  it("has as many tips as it counts, in every place", () => {
    for (const [place, tips] of Object.entries(en.Guide.tips)) {
      expect(Object.keys(tips), place).toHaveLength(TIPS);
    }
  });

  it("looks toward the pointer, never farther than its eyes reach", () => {
    expect(gaze(0, 0, 3)).toEqual({ x: 0, y: 0 });
    const far = gaze(900, 1200, 3);
    expect(Math.hypot(far.x, far.y)).toBeCloseTo(3);
    expect(gaze(16, 0, 3).x).toBeCloseTo(0.3);
  });
});
