// The carousel (lib/hero/carousel.ts): it turns by itself, is held, thrown and turned by hand, and
// brings a chosen island to the front.
import { describe, expect, it } from "vitest";
import {
  dragCarousel,
  islandAt,
  namePlaceAt,
  placeAt,
  restCarousel,
  SPIN_SECONDS,
  stepCarousel,
  turnLeft,
} from "@/lib/hero/carousel";
import { arrangements } from "@/lib/hero/layout";
import { frameAspect, frameCamera, NAME_HEIGHT, namePlaces, projectPoint } from "@/lib/hero/view";
import { ISLAND } from "@/lib/landmarks/strata";
import { landmarkIds } from "@/lib/landmarks/tones";

const FRAME = 1 / 60;
const idle = { chosen: null, shown: null, isHeld: false, isSlowed: false } as const;
const SPIN_RATE = (2 * Math.PI) / SPIN_SECONDS;

function play(
  carousel: ReturnType<typeof restCarousel>,
  seconds: number,
  input: Parameters<typeof stepCarousel>[2],
) {
  for (let frame = 0; frame < seconds / FRAME; frame += 1) stepCarousel(carousel, FRAME, input);

  return carousel;
}

const arrangementsBoth = ["wide", "tall"] as const;

describe("the carousel", () => {
  it("rests where the still draws the islands and their names", () => {
    for (const arrangement of arrangementsBoth) {
      const places = namePlaces(arrangement);
      for (const slot of arrangements[arrangement].slots) {
        const { position, scale } = placeAt(arrangement, restCarousel(), slot.index);
        expect(scale).toBe(1);
        slot.position.forEach((value, axis) => {
          expect(position[axis]).toBeCloseTo(value, 10);
        });
        const name = namePlaceAt(arrangement, restCarousel(), slot.index);
        expect(name.x).toBeCloseTo(places[slot.index].x, 10);
        expect(name.top).toBeCloseTo(places[slot.index].top, 10);
      }
    }
  });

  it("turns by itself, slowly, and comes to its speed without a jump", () => {
    const carousel = restCarousel();
    stepCarousel(carousel, FRAME, idle);
    expect(carousel.rate).toBeLessThan(SPIN_RATE / 10);
    play(carousel, 10, idle);
    expect(carousel.rate).toBeCloseTo(SPIN_RATE, 4);
    expect(SPIN_SECONDS).toBeGreaterThanOrEqual(60);
  });

  it("slows to a stop while it is held, and goes on after", () => {
    const carousel = play(restCarousel(), 4, idle);
    play(carousel, 5, { ...idle, isHeld: true });
    expect(carousel.rate).toBeLessThan(0.001);
    play(carousel, 4, idle);
    expect(carousel.rate).toBeGreaterThan(SPIN_RATE * 0.9);
  });

  it("slows down under a mouse, and never stops there", () => {
    const carousel = play(restCarousel(), 8, idle);
    play(carousel, 10, { ...idle, isSlowed: true });
    expect(carousel.rate).toBeGreaterThan(SPIN_RATE * 0.2);
    expect(carousel.rate).toBeLessThan(SPIN_RATE * 0.6);
  });

  it("starts an island on its way to the front softly", () => {
    const carousel = restCarousel();
    carousel.angle += 2;
    const id = landmarkIds[0];
    const steps = [0, 0, 0].map(() => {
      const before = carousel.angle;
      stepCarousel(carousel, FRAME, { ...idle, chosen: id });

      return Math.abs(carousel.angle - before);
    });
    expect(steps[0]).toBeLessThan(0.02);
    expect(steps[1]).toBeGreaterThan(steps[0]);
    expect(steps[2]).toBeGreaterThan(steps[1]);
  });

  it("brings the chosen island to the front, larger, and stands still", () => {
    for (const arrangement of arrangementsBoth) {
      for (const [index, id] of landmarkIds.entries()) {
        const carousel = play(restCarousel(), 7, idle);
        play(carousel, 4, { ...idle, chosen: id });
        expect(Math.abs(turnLeft(carousel, id))).toBeLessThan(1e-3);
        const place = placeAt(arrangement, carousel, index);
        expect(place.position[0]).toBeCloseTo(0, 2);
        expect(place.scale).toBeGreaterThan(1.4);
        const before = carousel.angle;
        play(carousel, 2, { ...idle, chosen: id });
        expect(carousel.angle).toBeCloseTo(before, 3);
        for (const other of [0, 1, 2, 3].filter((slot) => slot !== index)) {
          const back = placeAt(arrangement, carousel, other);
          expect(back.scale).toBeLessThan(0.7);
          expect(back.position[2]).toBeLessThan(place.position[2]);
        }
      }
    }
  });

  it("turns the short way round", () => {
    const carousel = restCarousel();
    for (const id of landmarkIds) {
      expect(Math.abs(turnLeft(carousel, id))).toBeLessThanOrEqual(Math.PI);
    }
  });

  it("follows a drag and keeps its speed when let go, within a limit", () => {
    const carousel = restCarousel();
    const before = carousel.angle;
    dragCarousel(carousel, 100, 1000, 0.1);
    expect(carousel.angle).toBeGreaterThan(before);
    expect(carousel.rate).toBeGreaterThan(1);
    dragCarousel(carousel, 900, 1000, 0.001);
    expect(carousel.rate).toBe(2.5);
    dragCarousel(carousel, 900, 0, 0.1);
    expect(carousel.rate).toBe(2.5);
  });

  it("finds the island under a point, and none on empty ground", () => {
    for (const arrangement of arrangementsBoth) {
      const aspect = frameAspect(arrangement);
      const carousel = restCarousel();
      for (const [index, id] of landmarkIds.entries()) {
        const { position } = placeAt(arrangement, carousel, index);
        const middle = projectPoint(frameCamera(arrangement), position);
        expect(islandAt(arrangement, carousel, middle, aspect)).toBe(id);
      }
      expect(islandAt(arrangement, carousel, { x: 0.01, y: 0.01 }, aspect)).toBeNull();
    }
  });

  it("keeps every island and name inside the frame, all the way round and when one is chosen", () => {
    for (const arrangement of arrangementsBoth) {
      const camera = frameCamera(arrangement);
      const check = (carousel: ReturnType<typeof restCarousel>) => {
        for (const index of [0, 1, 2, 3]) {
          const { position, scale } = placeAt(arrangement, carousel, index);
          const [x, y, z] = position;
          // The landmarks reach 2 units up at most, near the middle of the island.
          for (const [dx, dy, dz] of [
            [0, 2, 0],
            [ISLAND.radius, 0, 0],
            [-ISLAND.radius, 0, 0],
          ]) {
            const point = projectPoint(camera, [x + dx * scale, y + dy * scale, z + dz * scale]);
            expect(point.x).toBeGreaterThan(0);
            expect(point.x).toBeLessThan(1);
            expect(point.y).toBeGreaterThan(0);
          }
          const name = namePlaceAt(arrangement, carousel, index);
          expect(name.top + NAME_HEIGHT).toBeLessThan(1);
        }
      };
      for (let step = 0; step < 48; step += 1) {
        const carousel = restCarousel();
        carousel.angle = (step / 48) * 2 * Math.PI;
        check(carousel);
      }
      for (const id of landmarkIds) check(play(restCarousel(), 4, { ...idle, chosen: id }));
    }
  });
});
