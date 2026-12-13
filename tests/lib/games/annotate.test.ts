import { describe, expect, it } from "vitest";
import {
  LEADER,
  type Placement,
  type Point,
  type Size,
  annotations,
  leaderPath,
  placeAnnotation,
  screenPoint,
} from "@/lib/games/annotate";

const layer: Size = { width: 800, height: 450 };
const callout: Size = { width: 180, height: 64 };

function place(anchor: Point, size: Size = layer, box: Size = callout): Placement {
  const placement = placeAnnotation(anchor, size, box);
  if (placement === undefined) throw new Error("no placement");

  return placement;
}

// Each segment's angle, in degrees from the level, folded into 0 to 180.
function angles(path: readonly Point[]): number[] {
  return path.slice(1).map((point, index) => {
    const from = path[index];
    const degrees = (Math.atan2(point.y - from.y, point.x - from.x) * 180) / Math.PI;

    return (degrees + 360) % 180;
  });
}

const isHalfPixel = (value: number) => value - Math.floor(value) === 0.5;

// Whether a point lies on the callout's border: in its outermost row or column of pixels.
function onEdge(point: Point, { callout: { x, y } }: Placement, box: Size = callout): boolean {
  const inside =
    point.x >= x && point.x <= x + box.width && point.y >= y && point.y <= y + box.height;
  const nearEdge =
    point.x - x <= 0.5 ||
    x + box.width - point.x <= 0.5 ||
    point.y - y <= 0.5 ||
    y + box.height - point.y <= 0.5;

  return inside && nearEdge;
}

describe("annotations", () => {
  it("finds a game's annotation by its object's id", () => {
    const table = annotations([
      { id: "row", label: "A row of houses", snippet: '<section class="row">' },
      { id: "gravity", label: "Gravity", snippet: "gravity: 9.8" },
    ]);

    expect(table.get("gravity")?.snippet).toBe("gravity: 9.8");
    expect(table.get("nothing")).toBeUndefined();
  });

  it("refuses two annotations of one id", () => {
    expect(() =>
      annotations([
        { id: "a", label: "One" },
        { id: "a", label: "Two" },
      ]),
    ).toThrow(/"a"/);
  });
});

describe("screenPoint", () => {
  it("maps the view's corners and middle onto the layer, y downward", () => {
    expect(screenPoint({ x: -1, y: 1, z: 0 }, layer)).toEqual({ x: 0, y: 0 });
    expect(screenPoint({ x: 1, y: -1, z: 0 }, layer)).toEqual({ x: 800, y: 450 });
    expect(screenPoint({ x: 0, y: 0, z: 0.5 }, layer)).toEqual({ x: 400, y: 225 });
  });

  it("has no point for what is behind the camera, past the far plane or out of view", () => {
    expect(screenPoint({ x: 0, y: 0, z: 1.2 }, layer)).toBeUndefined();
    expect(screenPoint({ x: 0, y: 0, z: -1.5 }, layer)).toBeUndefined();
    expect(screenPoint({ x: 1.01, y: 0, z: 0 }, layer)).toBeUndefined();
    expect(screenPoint({ x: Number.NaN, y: 0, z: 0 }, layer)).toBeUndefined();
  });
});

describe("placeAnnotation", () => {
  it("has nothing to place for an object outside the layer", () => {
    expect(placeAnnotation({ x: -1, y: 100 }, layer, callout)).toBeUndefined();
    expect(placeAnnotation({ x: 100, y: 451 }, layer, callout)).toBeUndefined();
    expect(placeAnnotation({ x: Number.NaN, y: 100 }, layer, callout)).toBeUndefined();
  });

  it("climbs at 45° from an object low on the left, then runs level into the callout's left side", () => {
    const placement = place({ x: 200, y: 300 });

    expect(placement.side).toBe("right");
    const [anchor, elbow, end] = placement.path;
    expect(anchor).toEqual({ x: 200.5, y: 300.5 });
    expect(elbow).toEqual({ x: 200.5 + LEADER.rise, y: 300.5 - LEADER.rise });
    expect(end).toEqual({ x: elbow.x + LEADER.shoulder, y: elbow.y });
    expect(end.x).toBe(placement.callout.x + 0.5);
    // The callout is centred on the elbow.
    expect(Math.abs(placement.callout.y + callout.height / 2 - elbow.y)).toBeLessThanOrEqual(1);
  });

  it("turns toward the middle: left of an object on the right, falling from one high up", () => {
    const placement = place({ x: 650, y: 80 });

    expect(placement.side).toBe("left");
    const [anchor, elbow, end] = placement.path;
    expect(elbow.x).toBeLessThan(anchor.x);
    expect(elbow.y).toBeGreaterThan(anchor.y);
    expect(end.x).toBe(placement.callout.x + callout.width - 0.5);
  });

  it("stands the callout over the object on a phone, the leader dropping straight into it", () => {
    const phone = { width: 360, height: 240 };
    const wide = { width: 240, height: 56 };
    const placement = place({ x: 180, y: 200 }, phone, wide);

    expect(placement.side).toBe("above");
    expect(placement.path).toHaveLength(2);
    const [anchor, end] = placement.path;
    expect(end.x).toBe(anchor.x);
    expect(end.y).toBe(placement.callout.y + wide.height - 0.5);
    expect(placement.callout.x).toBeGreaterThanOrEqual(LEADER.margin);
    expect(placement.callout.x + wide.width).toBeLessThanOrEqual(phone.width - LEADER.margin);
  });

  it("stands it under an object high on a phone, turning level into a callout held inside", () => {
    const phone = { width: 360, height: 240 };
    const wide = { width: 320, height: 56 };
    const placement = place({ x: 4, y: 20 }, phone, wide);

    expect(placement.side).toBe("below");
    expect(placement.path).toHaveLength(3);
    expect(angles(placement.path)).toEqual([90, 0]);
    expect(placement.callout.x).toBe(LEADER.margin);
  });

  it("lets a callout too big for the room cover its object rather than leave the layer", () => {
    const tiny = { width: 200, height: 90 };
    const placement = place({ x: 100, y: 60 }, tiny, { width: 180, height: 80 });

    expect(placement.path).toHaveLength(1);
  });

  it("writes the leader as a path", () => {
    expect(
      leaderPath([
        { x: 0.5, y: 10.5 },
        { x: 4.5, y: 6.5 },
      ]),
    ).toBe("M0.5 10.5L4.5 6.5");
  });

  // Everywhere on layers of a desktop, a tablet and a phone: the callout inside the layer, the
  // leader on the khatam grid, crisp, and ending on the callout's edge.
  it("keeps every leader on the grid and every callout inside, wherever the object is", () => {
    const layers: Size[] = [layer, { width: 768, height: 432 }, { width: 343, height: 230 }];
    const boxes: Size[] = [callout, { width: 240, height: 96 }, { width: 120.4, height: 40.6 }];
    let placed = 0;
    // Thousands of placements: each broken rule is written down, and the list is checked once at
    // the end, so the test stays fast and still names every place that fails.
    const violations: string[] = [];

    for (const size of layers) {
      for (const box of boxes) {
        const fits =
          box.width <= size.width - 2 * LEADER.margin &&
          box.height <= size.height - 2 * LEADER.margin;
        for (let x = 0; x <= size.width; x += 17) {
          for (let y = 0; y <= size.height; y += 13) {
            const placement = place({ x, y }, size, box);
            const whole = { width: Math.ceil(box.width), height: Math.ceil(box.height) };
            const where = `${String(size.width)}x${String(size.height)}, box ${String(box.width)}x${String(box.height)}, at ${String(x)},${String(y)}`;
            const check = (holds: boolean, rule: string) => {
              if (!holds) violations.push(`${where}: ${rule}`);
            };
            placed += 1;

            check(
              Number.isInteger(placement.callout.x) && Number.isInteger(placement.callout.y),
              "the callout is on whole pixels",
            );
            if (fits) {
              check(
                placement.callout.x >= LEADER.margin && placement.callout.y >= LEADER.margin,
                "the callout keeps the margin at the top left",
              );
              check(
                placement.callout.x + whole.width <= Math.floor(size.width) - LEADER.margin &&
                  placement.callout.y + whole.height <= Math.floor(size.height) - LEADER.margin,
                "the callout keeps the margin at the bottom right",
              );
            }
            check(
              placement.path.every((point) => isHalfPixel(point.x) && isHalfPixel(point.y)),
              "the leader is crisp",
            );
            check(
              angles(placement.path).every((angle) => [0, 45, 90, 135].includes(angle)),
              "the leader is on the khatam grid",
            );
            if (placement.path.length > 1) {
              check(
                onEdge(placement.path[placement.path.length - 1], placement, whole),
                "the leader ends on the callout's edge",
              );
            }
          }
        }
      }
    }

    expect(placed).toBeGreaterThan(1000);
    expect(violations).toEqual([]);
  });
});
