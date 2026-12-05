import { describe, expect, it } from "vitest";
import { siteOrigin } from "@/lib/site-url";

describe("siteOrigin", () => {
  it("uses the production host that Vercel provides", () => {
    expect(siteOrigin("play-learn-farrux2.vercel.app")).toBe(
      "https://play-learn-farrux2.vercel.app",
    );
  });

  it("falls back to the local server without one", () => {
    expect(siteOrigin("")).toBe("http://localhost:3000");
  });
});
