// The hero's picture as the page's HTML (lib/hero/still-markup.ts), and what a browser gets in its
// place: it is most of the home page's weight, and may not travel twice.
import { gzipSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { buildIllustration } from "@/lib/hero/illustration";
import { stillMarkup } from "@/lib/hero/still-markup";
import { stillMarkup as inBrowser } from "@/lib/hero/still-markup.browser";

const markup = stillMarkup();

describe("the still's markup", () => {
  it("draws both arrangements, every shape in the night's colour and the day's", () => {
    const art = buildIllustration();
    const shapes = [art.wide, art.tall].flatMap(({ rete }) => [
      rete.band,
      rete.inner,
      rete.scale,
      ...rete.islands.flatMap(({ paths }) => paths),
    ]);

    expect(markup.match(/<svg /g)).toHaveLength(2);
    expect(markup.match(/data-island="/g)).toHaveLength(8);
    expect(
      markup.match(/<path d="[^"]+" color="#[\da-f]{6}" style="--d:#[\da-f]{6}"\/>/g),
    ).toHaveLength(shapes.length);
    expect(markup).not.toMatch(/undefined|NaN|\[object/);
  });

  it("keeps within 48 KB, as it travels", () => {
    expect(gzipSync(markup).length).toBeLessThan(48 * 1024);
  });

  it("is not sent to a browser a second time", () => {
    expect(inBrowser()).toBe("");
  });
});
