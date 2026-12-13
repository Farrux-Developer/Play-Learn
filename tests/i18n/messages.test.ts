import { describe, expect, it } from "vitest";
import { pickMessages } from "@/i18n/messages";
import en from "@/messages/en.json";

describe("pickMessages", () => {
  it("keeps the named namespaces, whole, and nothing else", () => {
    const picked = pickMessages(en, ["Header", "Footer"]);

    expect(Object.keys(picked)).toEqual(["Header", "Footer"]);
    expect(picked.Header).toBe(en.Header);
    expect(picked.Footer).toBe(en.Footer);
  });

  it("gives nothing for no names", () => {
    expect(pickMessages(en, [])).toEqual({});
  });
});
