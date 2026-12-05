import { describe, expect, it } from "vitest";
import { isInternalHref } from "@/lib/links";

describe("isInternalHref", () => {
  it("treats paths of this site as internal", () => {
    expect(isInternalHref("/tracks")).toBe(true);
    expect(isInternalHref("/")).toBe(true);
  });

  it("treats everything else as external", () => {
    for (const href of [
      "//evil.example",
      "https://developer.mozilla.org",
      "#section",
      "",
      undefined,
    ]) {
      expect(isInternalHref(href)).toBe(false);
    }
  });
});
