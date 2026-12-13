// "Code under the hood" is shown while the learner works, so it must be code, follow what they
// set, and never give the answer of a mission in which they write the code themselves.

import { describe, expect, it } from "vitest";
import { forestMissions } from "@/content/games/forest";
import { warehouseMissions } from "@/content/games/warehouse";
import { workshopMissions } from "@/content/games/workshop";
import { hoodOfCity } from "@/lib/games/city/hood";
import { hoodOf } from "@/lib/games/forest/hood";
import { parseAnswer } from "@/lib/games/forest/source";
import { hoodOfOrders, hoodOfQuery } from "@/lib/games/warehouse/hood";
import { hoodOfEngine } from "@/lib/games/workshop/hood";
import { compileSource } from "@/lib/sandbox/compile";
import { sandboxMessages } from "@/tests/helpers/messages";

const compiles = async (code: string) => {
  const esbuild = await import("esbuild-wasm");

  return compileSource(esbuild, code, "javascript", sandboxMessages.en);
};

describe("the code under the hood", () => {
  it("is JavaScript that compiles in every mission of Neuro-Forest", async () => {
    for (const mission of forestMissions) {
      const code = hoodOf(mission, parseAnswer(mission, undefined));
      expect((await compiles(code)).ok, mission.id).toBe(true);
      if (mission.kind === "code") {
        for (const line of mission.keyLines) expect(code).not.toContain(line);
      }
    }
  });

  it("is the engine that calls the function of World Workshop's code missions", async () => {
    for (const mission of workshopMissions) {
      if (!("fn" in mission)) continue;
      const code = hoodOfEngine(mission.fn);
      expect(code, mission.id).toContain(`${mission.fn}(`);
      expect((await compiles(code)).ok, mission.id).toBe(true);
      for (const line of mission.keyLines) expect(code, mission.id).not.toContain(line);
    }
  });

  it("sends the warehouse's SQL as the learner wrote it", async () => {
    const missions = warehouseMissions.filter((mission) => "starter" in mission);
    expect(missions.length).toBeGreaterThan(0);
    const sql = "SELECT id\nFROM orders;";
    for (const code of [hoodOfQuery(sql), hoodOfOrders(sql)]) {
      expect(code).toContain("SELECT id");
      expect((await compiles(code)).ok).toBe(true);
    }
  });

  it("puts the parts of the city's page where a browser wants them", () => {
    const page = hoodOfCity({ html: "<p>Hi</p>", css: "p { color: red; }", code: "run();" });
    expect(page.indexOf("color: red")).toBeLessThan(page.indexOf("</head>"));
    expect(page.indexOf("<p>Hi</p>")).toBeGreaterThan(page.indexOf("<body>"));
    expect(page.indexOf("run();")).toBeGreaterThan(page.indexOf("<p>Hi</p>"));
    expect(hoodOfCity({ html: "", css: "" })).not.toContain("<script");
  });
});
