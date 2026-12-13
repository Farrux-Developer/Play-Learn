import { describe, expect, it } from "vitest";

import { cn } from "@/lib/utils";

// Prettier's Tailwind plugin sorts the classes in a call to `cn`, which would undo the order
// these tests are about; under another name it leaves them alone.
const join = cn;
const set = (classes: string) => new Set(classes.split(" "));

describe("cn", () => {
  it("keeps a custom font size next to a text colour", () => {
    expect(set(join("text-heading text-foreground"))).toEqual(set("text-heading text-foreground"));
    expect(set(join("text-label", "text-muted-foreground"))).toEqual(
      set("text-label text-muted-foreground"),
    );
  });

  it("lets a later size of either kind win", () => {
    expect(join("text-title text-heading")).toBe("text-heading");
    expect(join("text-heading text-sm")).toBe("text-sm");
    expect(join("text-sm text-heading")).toBe("text-heading");
  });

  it("keeps sizes of different variants apart", () => {
    expect(set(join("text-heading sm:text-title"))).toEqual(set("text-heading sm:text-title"));
    expect(join("sm:text-sm sm:text-display")).toBe("sm:text-display");
  });

  it("treats rounded-tile as a radius", () => {
    expect(join("rounded-tile rounded-full")).toBe("rounded-full");
    expect(join("rounded-full rounded-tile")).toBe("rounded-tile");
    expect(set(join("rounded-tile p-4 p-2"))).toEqual(set("p-2 rounded-tile"));
  });

  it("merges everything else as before", () => {
    expect(join("p-4 p-2", false, { "text-sm": true })).toBe("p-2 text-sm");
    expect(join("text-red-500 text-foreground")).toBe("text-foreground");
  });
});
