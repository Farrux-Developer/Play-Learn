import { describe, expect, it } from "vitest";
import { ATTACKS, ATTACK_SECONDS, besiege, levelAt, secondsToNext } from "@/lib/games/city/chaos";
import { NARROW_WIDTH, PLOT_WIDTH } from "@/lib/games/city/plot";

const source = {
  html: '<main class="street">\n  <div class="house"></div>\n  <div class="house"></div>\n  <div class="house"></div>\n</main>\n',
  css: ".house { width: 80px; }",
};

const count = (html: string, text: string) => html.split(text).length - 1;

describe("the Chaos Troll's attacks", () => {
  it("leaves the plot alone at level 0", () => {
    expect(besiege(source, 0)).toEqual({ source, width: PLOT_WIDTH, before: "" });
  });

  it("squeezes the plot first", () => {
    expect(besiege(source, 1).width).toBe(NARROW_WIDTH);
    expect(besiege(source, 1).source).toEqual(source);
  });

  it("then brings three more houses into the street", () => {
    const { html } = besiege(source, 2).source;

    expect(count(html, 'class="house"')).toBe(6);
    expect(html.startsWith('<main class="street"><div class="house">')).toBe(true);
  });

  it("then thickens every house's walls with rules no class can undo", () => {
    const { before } = besiege(source, 3);

    expect(before).toContain("#city .house");
    expect(before).toContain("border");
  });

  it("then makes the third house a giant", () => {
    const besieged = besiege(source, 4);

    expect(count(besieged.source.html, 'class="house giant"')).toBe(1);
    expect(besieged.before).toContain("#city .giant");
    expect(besieged.source.css).toBe(source.css);
  });

  it("strikes every ATTACK_SECONDS, then over again", () => {
    const levels = [0, 19, 20, 40, 60, 80, 100].map(levelAt);

    expect(levels).toEqual([0, 0, 1, 2, 3, 4, 1]);
    expect(ATTACKS).toHaveLength(4);
    expect(secondsToNext(0)).toBe(ATTACK_SECONDS);
    expect(secondsToNext(25)).toBe(15);
  });
});
