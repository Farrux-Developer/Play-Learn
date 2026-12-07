import { describe, expect, it } from "vitest";
import { webStages } from "@/content/games/web";
import { parseArrangement, parsePage, solutionSource, stageSource } from "@/lib/games/web/source";

const [blocks, flex, , boss] = webStages;

describe("a stage's page from the learner's draft", () => {
  it("starts from the stage's starter when there is no draft", () => {
    expect(stageSource(blocks, undefined)).toEqual({ html: "", css: blocks.css });
    expect(stageSource(flex, undefined)).toEqual({ html: flex.html, css: flex.starter });
    expect(stageSource(boss, undefined)).toEqual(boss.starter);
  });

  it("reads the learner's CSS, or both parts of the boss's page", () => {
    expect(stageSource(flex, ".bridge{}").css).toBe(".bridge{}");
    expect(stageSource(boss, JSON.stringify({ html: "<p></p>", css: "p{}" }))).toEqual({
      html: "<p></p>",
      css: "p{}",
    });
  });

  it("keeps only what a draft of blocks may hold: known blocks, each once, at sound depths", () => {
    const draft = JSON.stringify([
      { block: "plank-1", depth: 3 },
      { block: "bridge", depth: 0 },
      { block: "plank-1", depth: 1 },
      { block: "nothing", depth: 0 },
      { block: "lever" },
    ]);
    expect(parseArrangement(draft, blocks)).toEqual([
      { block: "plank-1", depth: 0 },
      { block: "bridge", depth: 0 },
    ]);
    expect(parseArrangement("not json", blocks)).toEqual([]);
    expect(parseArrangement(JSON.stringify({ block: "bridge" }), blocks)).toEqual([]);
  });

  it("falls back to the starter for a broken draft of a page", () => {
    expect(parsePage("{", boss.starter)).toEqual(boss.starter);
    expect(parsePage(JSON.stringify({ html: 4 }), boss.starter)).toEqual(boss.starter);
  });

  it("knows each stage's solution", () => {
    expect(solutionSource(flex)).toEqual({ html: flex.html, css: flex.solution });
    expect(solutionSource(boss)).toEqual(boss.solution);
    expect(solutionSource(blocks).html).toContain('<div class="bridge"><img');
  });
});
