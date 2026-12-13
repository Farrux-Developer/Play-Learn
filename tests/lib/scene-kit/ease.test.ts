import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { astrolabe } from "@/lib/scene-kit/ease";

describe("astrolabe", () => {
  it("starts at 0, ends at 1, and stays there outside the move", () => {
    expect(astrolabe(0)).toBe(0);
    expect(astrolabe(1)).toBe(1);
    expect(astrolabe(-0.5)).toBe(0);
    expect(astrolabe(2)).toBe(1);
  });

  it("only ever moves forward, with no overshoot", () => {
    let last = 0;
    for (let step = 1; step <= 200; step += 1) {
      const value = astrolabe(step / 200);
      expect(value).toBeGreaterThanOrEqual(last);
      expect(value).toBeLessThanOrEqual(1);
      last = value;
    }
  });

  it("is quick to leave and slow to arrive, as cubic-bezier(0.2, 0, 0, 1) is", () => {
    // Half the time covers seven eighths of the way; the last tenth only the last half percent.
    expect(astrolabe(0.5)).toBeCloseTo(0.878, 3);
    expect(astrolabe(0.25)).toBeCloseTo(0.607, 3);
    expect(astrolabe(0.9)).toBeGreaterThan(0.995);
  });

  it("is the curve the stylesheet names --ease-astrolabe", () => {
    expect(readFileSync("app/globals.css", "utf8")).toContain(
      "--ease-astrolabe: cubic-bezier(0.2, 0, 0, 1);",
    );
  });
});
