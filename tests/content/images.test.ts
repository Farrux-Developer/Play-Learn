import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

function mdxFiles(directory: string): string[] {
  return readdirSync(directory, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => path.join(directory, file));
}

// Fenced code blocks and inline code spans: where lessons show markup rather than render it.
function withoutCode(mdx: string): string {
  return mdx.replace(/^```[\s\S]*?^```/gm, "").replace(/`[^`\n]*`/g, "");
}

// The app renders no images. Should a lesson ever need one, it goes through next/image, with
// explicit dimensions, rather than a bare <img> or a Markdown image.
describe("lesson theory", () => {
  it("shows images only inside code", () => {
    const files = mdxFiles("content/tracks");
    expect(files.length).toBeGreaterThan(0);

    for (const file of files) {
      const prose = withoutCode(readFileSync(file, "utf8"));
      expect(prose, file).not.toContain("<img");
      expect(prose, file).not.toContain("![");
    }
  });
});
