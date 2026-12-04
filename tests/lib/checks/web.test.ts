import { describe, expect, it } from "vitest";
import { buildWebDocument, startsWithDoctype } from "@/lib/checks/web";

const count = (text: string, part: string) => text.split(part).length - 1;

describe("buildWebDocument", () => {
  it("wraps a fragment in a page that carries the styles", () => {
    const page = buildWebDocument({ html: "<h1>Привет</h1>", css: "h1 { color: red; }" });

    // No attributes of its own, so checks see only what the learner wrote.
    expect(page).toMatch(/^<!doctype html><html><head>/);
    expect(page).toContain("<style>h1 { color: red; }</style></head><body><h1>Привет</h1></body>");
    expect(page).toContain('<meta charset="utf-8" data-sandbox>');
  });

  it("never lets the page run scripts or load anything but pictures", () => {
    for (const html of ["<p></p>", "<!DOCTYPE html><html><head></head><body></body></html>"]) {
      const page = buildWebDocument({ html, css: "" });

      expect(page).toContain("default-src 'none'; style-src 'unsafe-inline'; img-src * data:");
    }
  });

  it("keeps a whole document written by the learner", () => {
    const html =
      '<!DOCTYPE html>\n<html lang="en">\n<head>\n<title>Моя страница</title>\n</head>\n<body></body>\n</html>';

    const page = buildWebDocument({ html, css: "body { margin: 0; }" });

    expect(count(page.toLowerCase(), "<!doctype")).toBe(1);
    expect(page).toContain('<html lang="en">');
    expect(page).toContain("<title>Моя страница</title>");
    // The policy comes first, and the stylesheet last, so it wins like a later file would.
    expect(page.indexOf("Content-Security-Policy")).toBeLessThan(page.indexOf("<title>"));
    expect(page.indexOf("body { margin: 0; }")).toBeLessThan(page.indexOf("</head>"));
    expect(page.indexOf("body { margin: 0; }")).toBeGreaterThan(page.indexOf("<title>"));
  });

  it("adds a head to a document that lacks one", () => {
    const page = buildWebDocument({ html: "<html><body>x</body></html>", css: "p {}" });

    expect(page).toMatch(
      /<html><head><meta charset="utf-8" data-sandbox>[\s\S]*<style>p \{\}<\/style><\/head><body>/,
    );
  });

  it("keeps the stylesheet inside its element", () => {
    const page = buildWebDocument({ html: "", css: 'p::after { content: "</style><b>"; }' });

    expect(count(page, "</style>")).toBe(1);
  });
});

describe("startsWithDoctype", () => {
  it("finds the declaration at the start, after spaces and comments", () => {
    expect(startsWithDoctype("<!DOCTYPE html><html></html>")).toBe(true);
    expect(startsWithDoctype("\n  <!-- заметка -->\n<!doctype html>")).toBe(true);
    expect(startsWithDoctype("<html><!DOCTYPE html></html>")).toBe(false);
    expect(startsWithDoctype("")).toBe(false);
  });
});
