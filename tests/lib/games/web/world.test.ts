import { parseHTML } from "linkedom";
import { describe, expect, it } from "vitest";
import { webStages } from "@/content/games/web";
import { blocksHtml, silencePictures, sketchCss, worldDocument } from "@/lib/games/web/world";

const blocks = webStages[0].blocks;

describe("the world's page", () => {
  it("puts the learner's HTML inside the world, and their CSS after the base", () => {
    const page = worldDocument({ html: '<div class="bridge"></div>', css: ".bridge{gap:8px}" });
    const { document } = parseHTML(page);
    expect(document.querySelector("#world > div.bridge")).not.toBeNull();
    const styles = [...document.querySelectorAll("style")].map((style) => style.textContent);
    expect(styles).toHaveLength(2);
    expect(styles[1]).toBe(".bridge{gap:8px}");
    expect(page).toContain("img-src data:");
  });

  it("cannot be ended early by the learner's CSS", () => {
    const page = worldDocument({ html: "", css: "</style><script>alert(1)</script>" });
    expect(page).not.toContain("</style><script>");
  });

  it("never fetches a picture: every src points at a pixel of its own", () => {
    const html = silencePictures(
      '<img class="plank" src="plank.svg" alt=""><img src=\'x.png\'><img alt="" src=y.gif>',
    );
    expect(html).not.toMatch(/plank\.svg|x\.png|y\.gif/);
    expect(html.match(/src="data:image\/gif/g)).toHaveLength(3);
  });

  it("adds the sketch's look without a rule that could move a box", () => {
    const css = sketchCss("#000");
    expect(css).toContain("outline");
    expect(css).not.toMatch(
      /(^|[{;])\s*(width|height|left|top|margin|padding|display|position)\s*:/,
    );
  });
});

describe("the HTML of an arrangement of blocks", () => {
  it("nests each block in the one before it that is a level shallower", () => {
    const html = blocksHtml(webStages[0].solution, blocks);
    const { document } = parseHTML(`<body>${html}</body>`);
    expect(document.querySelectorAll("div.bridge > img.plank")).toHaveLength(4);
    expect(document.querySelector("body > button.lever")).not.toBeNull();
    expect(html).toContain('src="plank.svg"');
  });

  it("leaves a plank that is not nested on the page itself", () => {
    const html = blocksHtml(
      [
        { block: "bridge", depth: 0 },
        { block: "plank-1", depth: 0 },
      ],
      blocks,
    );
    expect(html).toBe('<div class="bridge"></div><img class="plank" src="plank.svg" alt="">');
  });

  it("skips blocks it does not know, and is empty for an empty page", () => {
    expect(blocksHtml([{ block: "nothing", depth: 0 }], blocks)).toBe("");
    expect(blocksHtml([], blocks)).toBe("");
  });
});
