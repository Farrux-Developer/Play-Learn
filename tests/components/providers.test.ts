import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Every page loads the providers, so a library mounted there ships to every visitor.
describe("Providers", () => {
  it("keeps TanStack Query out of the providers that every page loads", () => {
    const source = readFileSync("components/providers.tsx", "utf8");

    expect(source).not.toContain("@tanstack/react-query");
    expect(source).not.toContain("@/lib/query-client");
  });
});
