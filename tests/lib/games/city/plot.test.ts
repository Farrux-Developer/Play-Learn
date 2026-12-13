import { describe, expect, it } from "vitest";
import { plotDocument } from "@/lib/games/city/plot";
import { turnOf } from "@/lib/games/city/snapshot";

describe("the plot's page", () => {
  const page = plotDocument({ html: '<main class="street"></main>', css: ".street{gap:8px}" });

  it("puts the learner's HTML inside the plot, and their CSS after the base", () => {
    expect(page).toContain('<div id="city"><main class="street"></main></div>');
    expect(page.indexOf(":where(#city)")).toBeLessThan(page.indexOf(".street{gap:8px}"));
  });

  it("refuses every request", () => {
    expect(page).toContain("default-src 'none'");
  });

  it("gives the kit its sizes with rules that weigh nothing", () => {
    expect(page).toContain(":where(#city) :where(.house){width:56px;height:56px}");
  });

  it("puts the troll's rules between the base and the learner's", () => {
    const besieged = plotDocument({ html: "", css: ".mine{}" }, { before: ".troll{}" });

    expect(besieged.indexOf(".troll{}")).toBeLessThan(besieged.indexOf(".mine{}"));
  });

  it("cannot be closed early by the learner's CSS", () => {
    expect(plotDocument({ html: "", css: "</style><b>" })).toContain("<\\/style><b>");
  });

  it("drops what could reach outside the frame", () => {
    const strange = plotDocument({
      html: '<meta http-equiv="refresh" content="0"><base href="x"><script>1</script><p></p>',
      css: "",
    });

    expect(strange).not.toMatch(/<(base|script)\b/);
    expect(strange).not.toContain("refresh");
    expect(strange).toContain("<p></p>");
  });
});

describe("the turn of a transform", () => {
  it("reads a matrix and the rotate property, either way round", () => {
    expect(turnOf("none", "none")).toBe(0);
    expect(turnOf("matrix(0.965926, 0.258819, -0.258819, 0.965926, 0, 0)", "none")).toBeCloseTo(
      15,
      1,
    );
    expect(turnOf("none", "-30deg")).toBe(-30);
    expect(turnOf("none", "0.25turn")).toBe(90);
    expect(turnOf("none", "1 1 0 45deg")).toBe(45);
    expect(turnOf("none", "270deg")).toBe(-90);
  });
});
