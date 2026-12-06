import { describe, expect, it } from "vitest";
import { CarouselDriver } from "@/lib/hero/driver";
import { FLIGHT_SECONDS } from "@/lib/hero/flight";

// Runs the driver for `seconds` at 60 frames a second, from `start` milliseconds.
function play(driver: CarouselDriver, seconds: number, start = 0): number {
  let now = start;
  for (let frame = 0; frame <= seconds * 60; frame += 1) {
    now = start + (frame * 1000) / 60;
    driver.tick(now);
  }

  return now;
}

describe("CarouselDriver", () => {
  it("turns by itself and tells when another island comes to the front", () => {
    const driver = new CarouselDriver();
    const fronts: number[] = [];
    driver.subscribe(() => fronts.push(driver.front));
    play(driver, 20);

    expect(fronts[0]).toBe(1);
  });

  it("steps to the next island from the keyboard", () => {
    const driver = new CarouselDriver();
    driver.step(1);
    play(driver, 1.5);

    expect(driver.front).toBe(1);
    driver.step(-1);
    driver.step(-1);
    play(driver, 1.5, 2000);
    expect(driver.front).toBe(3);
  });

  it("tells a click from a drag", () => {
    const driver = new CarouselDriver();
    driver.grab(0);
    driver.drag(3, 800, 16);
    driver.release();
    expect(driver.wasDrag).toBe(false);

    driver.grab(100);
    driver.drag(40, 800, 116);
    driver.release();
    expect(driver.wasDrag).toBe(true);
  });

  it("flies to an island, turning it to the front, and cannot start a second flight", () => {
    const driver = new CarouselDriver();
    expect(driver.open(2)).toBe(true);
    expect(driver.open(1)).toBe(false);
    driver.step(1);
    play(driver, FLIGHT_SECONDS + 0.1);

    expect(driver.front).toBe(2);
    expect(driver.flight).toEqual({ index: 2, progress: 1, heading: "out" });
  });

  it("waits at the island it came back from, then flies back to rest", () => {
    const driver = new CarouselDriver();
    driver.arriveAt(3);
    play(driver, 1);
    expect(driver.flight).toEqual({ index: 3, progress: 1, heading: "waiting" });
    expect(driver.front).toBe(3);

    driver.comeBack();
    play(driver, FLIGHT_SECONDS + 0.1, 2000);
    expect(driver.flight).toBeNull();
    expect(driver.front).toBe(3);
  });

  it("jumps instead of flying for visitors who prefer less motion", () => {
    const driver = new CarouselDriver();
    driver.setStill(true);
    driver.open(1);
    driver.tick(0);
    driver.tick(16);

    expect(driver.flight?.progress).toBe(1);
    expect(driver.front).toBe(1);
  });

  it("holds still while the pointer rests on an island, and tells who listens", () => {
    const driver = new CarouselDriver();
    let calls = 0;
    driver.subscribe(() => (calls += 1));
    driver.hover(2);
    driver.hover(2);
    const now = play(driver, 1);
    const rotation = driver.spin.rotation;
    play(driver, 5, now);

    expect(calls).toBe(1);
    expect(Math.abs(driver.spin.rotation - rotation)).toBeLessThan(0.05);
  });

  it("drops a flight that was under way when the page is shown again", () => {
    const driver = new CarouselDriver();
    driver.open(1);
    driver.reset();

    expect(driver.isFlying).toBe(false);
  });
});
