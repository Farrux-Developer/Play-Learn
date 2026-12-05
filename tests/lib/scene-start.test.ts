import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SCENE_SETTLE_MS, whenSceneMayStart } from "@/lib/scene-start";

// A stand-in for `window`: an EventTarget with a document that reports its load state.
function fakeWindow(readyState: DocumentReadyState = "complete") {
  return Object.assign(new EventTarget(), { document: { readyState } });
}

describe("whenSceneMayStart", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("reports ready on the first interaction, once", () => {
    const page = fakeWindow();
    const onReady = vi.fn();
    whenSceneMayStart(page, onReady);

    page.dispatchEvent(new Event("pointermove"));
    page.dispatchEvent(new Event("keydown"));
    vi.advanceTimersByTime(SCENE_SETTLE_MS);

    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it.each(["pointerdown", "pointermove", "touchstart", "keydown", "wheel", "scroll"])(
    "treats %s as an interaction",
    (type) => {
      const page = fakeWindow();
      const onReady = vi.fn();
      whenSceneMayStart(page, onReady);

      page.dispatchEvent(new Event(type));

      expect(onReady).toHaveBeenCalledTimes(1);
    },
  );

  it("reports ready 4 seconds after loading when nobody interacts", () => {
    const onReady = vi.fn();
    whenSceneMayStart(fakeWindow(), onReady);

    vi.advanceTimersByTime(3999);
    expect(onReady).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it("waits for the page to load before the delay starts", () => {
    const page = fakeWindow("loading");
    const onReady = vi.fn();
    whenSceneMayStart(page, onReady);

    vi.advanceTimersByTime(10 * SCENE_SETTLE_MS);
    expect(onReady).not.toHaveBeenCalled();

    page.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(SCENE_SETTLE_MS - 1);
    expect(onReady).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1);
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it("stops listening after cleanup", () => {
    const page = fakeWindow("loading");
    const onReady = vi.fn();
    const stop = whenSceneMayStart(page, onReady);

    stop();
    page.dispatchEvent(new Event("pointermove"));
    page.dispatchEvent(new Event("load"));
    vi.advanceTimersByTime(SCENE_SETTLE_MS);

    expect(onReady).not.toHaveBeenCalled();
  });
});
