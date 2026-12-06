import { describe, expect, it } from "vitest";
import { readMode } from "@/lib/theme/mode";

// An element that has the given classes, as far as readMode can tell.
const withClasses = (...names: string[]) => ({
  classList: { contains: (name: string) => names.includes(name) },
});

describe("readMode", () => {
  it("reads dark when the dark class is on the root", () => {
    expect(readMode(withClasses("antialiased", "dark"))).toBe("dark");
  });

  it("reads light when it is not, whatever else the root has", () => {
    expect(readMode(withClasses("light"))).toBe("light");
    expect(readMode(withClasses())).toBe("light");
  });
});
