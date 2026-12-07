// Every challenge of the worlds is checked the way the app checks it: its solution passes and its
// starting state does not. HTML and CSS challenges need a browser: tests/e2e/world-levels.spec.ts.

import * as esbuild from "esbuild-wasm";
import type { Locale } from "next-intl";
import { afterAll, describe, expect, it } from "vitest";
import type { BlocksChallenge, CodeChallenge } from "@/content/world-schema";
import { compileSource } from "@/lib/sandbox/compile";
import { sandboxModules } from "@/lib/sandbox/modules";
import { type CheckOutcome, failedOutcome } from "@/lib/sandbox/outcome";
import { runCodeTask } from "@/lib/sandbox/run-code";
import { isArrangementAccepted } from "@/lib/world/blocks";
import { sandboxMessages } from "@/tests/helpers/messages";
import { worldCourses } from "@/tests/content/worlds";

afterAll(async () => {
  await esbuild.stop();
});

async function check(challenge: CodeChallenge, source: string, locale: Locale) {
  const messages = sandboxMessages[locale];
  const compiled = await compileSource(esbuild, source, "javascript", messages);
  if (!compiled.ok) return failedOutcome(compiled.error);

  return runCodeTask(
    { compiled: compiled.code, language: "javascript", tests: challenge.tests, world: true },
    sandboxModules,
    messages,
  );
}

function problems(outcome: CheckOutcome): string[] {
  const failed = outcome.results
    .filter((result) => !result.passed)
    .map((result) => `${result.name}: ${result.message ?? ""}`);

  return outcome.error === undefined ? failed : [outcome.error];
}

describe.each(worldCourses)("the worlds in $locale", ({ locale, worlds }) => {
  const challenges = worlds.flatMap((world) => world.levels.flatMap((level) => level.challenges));
  const blocks = challenges.filter((item): item is BlocksChallenge => item.kind === "blocks");
  const code = challenges.filter((item): item is CodeChallenge => item.kind === "code");

  it("have challenges of each kind", () => {
    expect(blocks.length).toBeGreaterThan(0);
    expect(code.length).toBeGreaterThan(0);
  });

  it.each(blocks)("$id: the reference arrangement is accepted, the tray is not", (challenge) => {
    const tray = challenge.blocks.map((block) => ({ block: block.id, depth: 0 }));

    expect(isArrangementAccepted(challenge.accepted[0], challenge)).toBe(true);
    expect(isArrangementAccepted(tray, challenge)).toBe(false);
  });

  it.each(code)("$id: the solution passes every test", async (challenge) => {
    const outcome = await check(challenge, challenge.solution, locale);

    expect(problems(outcome)).toEqual([]);
    expect(outcome.passed).toBe(true);
  });

  it.each(code)("$id: the starting code does not pass", async (challenge) => {
    expect((await check(challenge, challenge.starter, locale)).passed).toBe(false);
  });
});
