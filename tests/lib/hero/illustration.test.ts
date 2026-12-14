// The hero's still (lib/hero/illustration.ts): the landmarks, the rete, its girih disc and the
// shadow discs, drawn through the hero's camera at rest in both arrangements, within the face
// budget, so that the canvas fades in over it without a jump.
import { describe, expect, it } from "vitest";
import { HERO_BUDGET } from "@/lib/hero/budget";
import {
  buildIllustration,
  buildLandmarkStills,
  SHADOW_STOPS,
  STILL_DISC,
  STILL_HEIGHT,
  type StillArrangement,
} from "@/lib/hero/illustration";
import { arrangements, nameAnchor } from "@/lib/hero/layout";
import { RETE } from "@/lib/hero/rete";
import { frameAspect, frameCamera, heroShade, namePlaces, projectPoint } from "@/lib/hero/view";
import { hexToRgb, rgbToHex } from "@/lib/landmarks/colour";
import { GILT } from "@/lib/landmarks/tones";

const art = buildIllustration();
const both = [art.wide, art.tall] as const;

// The corners of the still's paths, in the picture's units: each loop is "M x y", then "l" with
// steps relative to the corner before, then "z".
function points(d: string) {
  const tokens = d.match(/[Mlz]|-?(?:\d+(?:\.\d+)?|\.\d+)/g) ?? [];
  const corners: { x: number; y: number }[] = [];
  let command = "";
  let numbers: number[] = [];
  const flush = () => {
    for (let index = 0; index + 1 < numbers.length; index += 2) {
      const [dx, dy] = [numbers[index], numbers[index + 1]];
      const last = corners.at(-1);
      corners.push(command === "l" && last ? { x: last.x + dx, y: last.y + dy } : { x: dx, y: dy });
    }
    numbers = [];
  };
  for (const token of tokens) {
    if (/^[Mlz]$/.test(token)) {
      flush();
      command = token;
    } else {
      numbers.push(Number(token));
    }
  }
  flush();

  return corners;
}

const loops = (d: string) => d.split("M").length - 1;

const islandsOf = (still: StillArrangement) => still.rete.islands;

const islandPoints = (still: StillArrangement, id: string) =>
  islandsOf(still)
    .filter((island) => island.id === id)
    .flatMap(({ paths }) => paths.flatMap(({ d }) => points(d)));

const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

describe.each(both)("the still in the $arrangement", (still) => {
  const { arrangement } = still;

  it("is drawn in its arrangement's frame", () => {
    expect(still.height).toBe(STILL_HEIGHT);
    expect(still.width).toBeCloseTo(STILL_HEIGHT * frameAspect(arrangement));
  });

  it("keeps within 1,200 faces", () => {
    expect(HERO_BUDGET.stillFaces).toBe(1_200);
    expect(still.faces).toBeLessThanOrEqual(HERO_BUDGET.stillFaces);
    const { shadows, islands } = still.rete;
    const counted = 4 + shadows.length + islands.reduce((total, { faces }) => total + faces, 0);
    expect(still.faces).toBe(counted);
  });

  it("draws every island once, far to near", () => {
    const { slots } = arrangements[arrangement];
    const depths = islandsOf(still).map(({ id }) => {
      const slot = slots.find((each) => each.id === id);

      return projectPoint(frameCamera(arrangement), slot?.position ?? [0, 0, 0]).depth;
    });

    expect(new Set(islandsOf(still).map(({ id }) => id)).size).toBe(slots.length);
    expect(depths).toEqual([...depths].sort((a, b) => b - a));
    for (const island of islandsOf(still)) {
      expect(island.faces, island.id).toBeGreaterThan(60);
      expect(loops(island.paths.map(({ d }) => d).join(""))).toBeGreaterThanOrEqual(island.faces);
    }
  });

  it("draws the rete, its girih disc and a shadow under every island", () => {
    const { slots } = arrangements[arrangement];

    const { rete } = still;

    // The band and the inner ring are rings with a hole: two loops each.
    expect(loops(rete.band.d)).toBe(2);
    expect(loops(rete.inner.d)).toBe(2);
    expect(loops(rete.scale.d)).toBe(RETE.ticks);
    expect(points(rete.disc)).toHaveLength(RETE.discSegments);
    expect(points(rete.band.d)).toHaveLength(RETE.segments * 2);
    expect(rete.shadows.map(({ id }) => id).sort()).toEqual(slots.map(({ id }) => id).sort());
  });

  it("puts each shadow under its island, wider than tall, as a disc seen from above is", () => {
    for (const { id, matrix } of still.rete.shadows) {
      const [a, b, c, d, e] = matrix;
      const xs = islandPoints(still, id).map(({ x }) => x);

      expect(e).toBeGreaterThan(Math.min(...xs));
      expect(e).toBeLessThan(Math.max(...xs));
      // Across the disc spans more of the picture than front to back.
      expect(Math.hypot(a, b)).toBeGreaterThan(Math.hypot(c, d) * 1.2);
    }
  });

  it("keeps the islands inside the frame", () => {
    const drawn = islandsOf(still).flatMap(({ paths }) => paths.flatMap(({ d }) => points(d)));

    expect(drawn.length).toBeGreaterThan(500);
    for (const { x, y } of drawn) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(still.width);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(still.height);
    }
  });

  it("hangs every island's root tip just above its name", () => {
    const camera = frameCamera(arrangement);
    for (const slot of arrangements[arrangement].slots) {
      const tip = projectPoint(camera, nameAnchor(slot));
      const lowest = Math.max(...islandPoints(still, slot.id).map(({ y }) => y));
      const place = namePlaces(arrangement).find(({ id }) => id === slot.id);

      // The root's tip is cut a little off its axis, a few pixels at most.
      expect(Math.abs(lowest / still.height - tip.y), slot.id).toBeLessThan(0.025);
      // The name sits below its island.
      expect(place?.top ?? 0, slot.id).toBeGreaterThan(lowest / still.height);
    }
  });

  it("gives every shape a night colour and a day colour", () => {
    const { band, inner, scale, islands } = still.rete;
    const paints = [band, inner, scale, ...islands.flatMap(({ paths }) => paths)];

    for (const { fill, day } of paints) {
      expect(fill).toMatch(/^#[0-9a-f]{6}$/);
      expect(day).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(paints.some(({ fill, day }) => fill !== day)).toBe(true);
  });

  it("shades the wood band as the scene does, by night and by day", () => {
    expect(still.rete.band.fill).toBe(rgbToHex(heroShade(GILT, [0, 1, 0], 0)));
    expect(still.rete.band.day).toBe(rgbToHex(heroShade(GILT, [0, 1, 0], 1)));
  });

  it("joins neighbouring shapes of one colour into one path", () => {
    for (const { paths } of islandsOf(still)) {
      paths.slice(1).forEach((next, index) => {
        const path = paths[index];
        expect(next.fill !== path.fill || next.day !== path.day).toBe(true);
      });
    }
  });
});

describe("the still's shared look", () => {
  it("fills the girih disc as faintly as the scene's pattern between its lines", () => {
    expect(STILL_DISC.opacity).toBeCloseTo(RETE.discOpacity * RETE.discFloor);
    expect(STILL_DISC.opacity).toBeLessThan(0.05);
  });

  it("fades a shadow from its middle to nothing at its edge", () => {
    expect(SHADOW_STOPS[0]).toEqual({ offset: 0, opacity: RETE.shadowOpacity });
    expect(SHADOW_STOPS.at(-1)).toEqual({ offset: 1, opacity: 0 });
    SHADOW_STOPS.slice(1).forEach((next, index) => {
      expect(next.opacity).toBeLessThan(SHADOW_STOPS[index].opacity);
    });
  });

  it("is the same on every build", () => {
    expect(buildIllustration()).toEqual(art);
  });

  it("lights the islands' tops more by day than by night", () => {
    const tops = (still: StillArrangement, key: "fill" | "day") =>
      islandsOf(still)
        .flatMap(({ paths }) => paths)
        .reduce((sum, paint) => sum + luminance(paint[key]), 0);

    expect(tops(art.wide, "day")).toBeGreaterThan(tops(art.wide, "fill"));
  });
});

// Each landmark alone, for the hall's cards and its shared island: the hero's own faces, cut to
// their own box, so the hall's still is the landmark its preview shows.
describe("buildLandmarkStills", () => {
  const stills = buildLandmarkStills();

  it("draws each landmark with the faces the hero draws it with", () => {
    for (const island of art.wide.rete.islands) {
      const still = stills[island.id];
      expect(still.paths).toEqual(island.paths);
      expect(still.faces).toBe(island.faces);
    }
  });

  it("holds every corner of the landmark inside its box", () => {
    for (const still of Object.values(stills)) {
      const [x, y, width, height] = still.viewBox;
      expect(width).toBeGreaterThan(0);
      expect(height).toBeGreaterThan(0);
      for (const { d } of still.paths) {
        for (const corner of points(d)) {
          expect(corner.x).toBeGreaterThanOrEqual(x);
          expect(corner.x).toBeLessThanOrEqual(x + width);
          expect(corner.y).toBeGreaterThanOrEqual(y);
          expect(corner.y).toBeLessThanOrEqual(y + height);
        }
      }
    }
  });
});
