import { describe, expect, it, vi } from "vitest";
import { supportsWebGL2 } from "@/lib/webgl";

describe("supportsWebGL2", () => {
  it("is false when the browser gives no WebGL 2 context", () => {
    expect(supportsWebGL2(() => ({ getContext: () => null }))).toBe(false);
  });

  it("is false when asking for a context throws", () => {
    const canvas = {
      getContext: () => {
        throw new Error("blocked");
      },
    };

    expect(supportsWebGL2(() => canvas)).toBe(false);
  });

  it("is true, and releases the probe context", () => {
    const loseContext = vi.fn();
    const getContext = vi.fn(() => ({ getExtension: () => ({ loseContext }) }));

    expect(supportsWebGL2(() => ({ getContext }))).toBe(true);
    expect(getContext).toHaveBeenCalledWith("webgl2");
    expect(loseContext).toHaveBeenCalledTimes(1);
  });
});
