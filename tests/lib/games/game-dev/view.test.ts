import { describe, expect, it } from "vitest";
import { physicsStages } from "@/content/games/game-dev";
import { movement, simulate } from "@/lib/games/game-dev/physics";
import { boxFaces, points, robotFaces } from "@/lib/games/game-dev/view";

const coordinates = (text: string) => text.split(" ").map((pair) => pair.split(",").map(Number));

describe("the picture's shapes", () => {
  it("stay inside the 480 by 270 picture, so that none covers the text under it", () => {
    const faces = boxFaces(0, 20, -2, 3, 1);
    for (const shape of [faces.front, faces.top]) {
      for (const [x = NaN, y = NaN] of coordinates(points(shape))) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(480);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(270);
      }
    }
  });

  it("hold a robot that fell inside the picture too", () => {
    const [, slide] = physicsStages;
    const fall = simulate(slide.course, movement({ gravity: 9.8, jump: 0, run: 6, friction: 0 }));
    expect(fall.ending).toBe("fell");
    const robot = robotFaces(fall.x, fall.y);
    for (const [x = NaN, y = NaN] of coordinates(points(robot.front))) {
      expect(x).toBeLessThanOrEqual(480);
      expect(y).toBeLessThanOrEqual(270);
    }
  });
});
