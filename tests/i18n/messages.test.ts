import { describe, expect, it } from "vitest";
import { pickMessages } from "@/i18n/messages";
import en from "@/messages/en.json";

describe("pickMessages", () => {
  it("keeps the named namespaces, whole, and nothing else", () => {
    const picked = pickMessages(en, ["Header", "Progress"]);

    expect(Object.keys(picked)).toEqual(["Header", "Progress"]);
    expect(picked.Header).toBe(en.Header);
    expect(picked.Progress).toBe(en.Progress);
  });

  it("gives nothing for no names", () => {
    expect(pickMessages(en, [])).toEqual({});
  });
});
