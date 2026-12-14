import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { layoutNamespaces } from "@/i18n/messages";

const layout = readFileSync("app/[locale]/layout.tsx", "utf8");
const provider = readFileSync("components/theme-provider.tsx", "utf8");
const toggle = readFileSync("components/theme-toggle.tsx", "utf8");

describe("the theme provider", () => {
  it("marks <html> with suppressHydrationWarning and the dark class a visitor gets without scripts", () => {
    const html = /<html[^>]*>/.exec(layout)?.[0] ?? "";

    expect(html).toContain("suppressHydrationWarning");
    expect(html).toMatch(/className=\{`\$\{fontVariables\} dark`\}/);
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
  });

  // The library's own pause ran on every page load and restyled the whole page twice; the button
  // pauses the transitions for the switch itself.
  it("stops the transitions only when the button switches the theme", () => {
    expect(provider).not.toMatch(/\bdisableTransitionOnChange\b/);
    expect(toggle).toMatch(/pauseTransitions\(\);\s*setTheme\(/);
  });

  it("hands the Theme messages to the browser on every page", () => {
    expect(layoutNamespaces).toContain("Theme");
  });
});
