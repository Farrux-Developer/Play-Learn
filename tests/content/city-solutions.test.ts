// Coder City's JavaScript missions are checked the way the game checks them: their solutions pass
// every test, their starters do not, and a run that captures the page reports it after the clicks.
// The HTML and CSS missions need a browser: tests/e2e/city-game.spec.ts.

import * as esbuild from "esbuild-wasm";
import { afterAll, describe, expect, it } from "vitest";
import type { CodeMission } from "@/content/city-schema";
import { cityMissions } from "@/content/games/city";
import { compileSource } from "@/lib/sandbox/compile";
import { sandboxModules } from "@/lib/sandbox/modules";
import { failedOutcome } from "@/lib/sandbox/outcome";
import { type CodeRequest, runCodeTask } from "@/lib/sandbox/run-code";
import { sandboxMessages } from "@/tests/helpers/messages";

afterAll(async () => {
  await esbuild.stop();
});

const messages = sandboxMessages.en;

const codeMissions = cityMissions.filter(
  (mission): mission is CodeMission => mission.kind === "code",
);

async function run(
  mission: CodeMission,
  source: string,
  options: { tests?: CodeMission["tests"]; capture?: CodeRequest["capture"] } = {},
) {
  const compiled = await compileSource(esbuild, source, mission.language, messages);
  if (!compiled.ok) return failedOutcome(compiled.error);

  return runCodeTask(
    {
      compiled: compiled.code,
      language: mission.language,
      tests: options.tests ?? mission.tests,
      html: mission.page.html,
      capture: options.capture,
    },
    sandboxModules,
    messages,
  );
}

describe.each(codeMissions)("the mission $id", (mission) => {
  it("passes with its solution", async () => {
    const outcome = await run(mission, mission.solution);

    expect(outcome.error).toBeUndefined();
    expect(outcome.results.filter((result) => !result.passed)).toEqual([]);
    expect(outcome.passed).toBe(true);
  });

  it("fails with its starter", async () => {
    const outcome = await run(mission, mission.starter);

    expect(outcome.passed).toBe(false);
  });

  it("captures its page after its code ran", async () => {
    const outcome = await run(mission, mission.solution, { tests: [], capture: [] });

    expect(outcome.error).toBeUndefined();
    expect(outcome.page).toBeTypeOf("string");
  });
});

describe("a capture", () => {
  const find = (id: string) => {
    const mission = codeMissions.find((candidate) => candidate.id === id);
    if (!mission) throw new Error(`No mission ${id}`);
    return mission;
  };

  it("shows the lamps lit by the code", async () => {
    const outcome = await run(find("city-lamps"), find("city-lamps").solution, {
      tests: [],
      capture: [],
    });

    expect(outcome.page?.match(/class="lamp on"/g)).toHaveLength(5);
  });

  it("clicks the targets in order before it reads the page", async () => {
    const mission = find("city-traffic-light");
    const once = await run(mission, mission.solution, { tests: [], capture: [mission.targets[0]] });
    const twice = await run(mission, mission.solution, {
      tests: [],
      capture: [mission.targets[0], mission.targets[0]],
    });

    expect(once.page).toContain('class="light green"');
    expect(twice.page).toContain('class="light red"');
  });

  it("shows what React rendered, and the fountain that was clicked", async () => {
    const mission = find("city-fountains");
    const outcome = await run(mission, mission.solution, {
      tests: [],
      capture: [mission.targets[1]],
    });

    expect(outcome.page?.match(/class="fountain/g)).toHaveLength(3);
    expect(outcome.page?.match(/class="fountain on"/g)).toHaveLength(1);
  });

  it("reports an error that a click sets off", async () => {
    const mission = find("city-traffic-light");
    const broken = 'document.querySelector("#light").addEventListener("click", () => { boom(); });';
    const outcome = await run(mission, broken, { tests: [], capture: [mission.targets[0]] });

    expect(outcome.error).toBeDefined();
    expect(outcome.page).toBeUndefined();
  });
});
