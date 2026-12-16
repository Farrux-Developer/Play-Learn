import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { layoutNamespaces } from "@/i18n/messages";

const layout = readFileSync("app/[locale]/layout.tsx", "utf8");
const provider = readFileSync("components/theme-provider.tsx", "utf8");

describe("the theme provider", () => {
  it("marks <html> with suppressHydrationWarning and the class dark, so a visitor without scripts gets the night", () => {
    const html = /<html[^>]*>/.exec(layout)?.[0] ?? "";

    expect(html).toContain("suppressHydrationWarning");
    expect(html).toContain("className={`${fontVariables} dark`}");
  });

  it("is the first element in <body>, so that its script runs before anything paints", () => {
    const body = layout.slice(layout.indexOf("<body"));
    const first = /<([A-Z]\w*)/.exec(body.slice(body.indexOf(">") + 1));

    expect(first?.[1]).toBe("ThemeProvider");
  });

  it("is set up as the request has it", () => {
    expect(provider).toContain('attribute="class"');
    expect(provider).toContain('defaultTheme="dark"');
    expect(provider).toMatch(/\benableSystem\b/);
    expect(provider).toMatch(/\bdisableTransitionOnChange\b/);
  });

  it("hands the Theme messages to the browser on every page", () => {
    expect(layoutNamespaces).toContain("Theme");
  });
});
