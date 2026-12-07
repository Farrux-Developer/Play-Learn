// The rules of the learning worlds that types cannot express.

import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { tracksIn } from "@/content";
import type { Challenge, Level } from "@/content/world-schema";
import { trackLessons } from "@/lib/tracks";
import { worldCourses } from "@/tests/content/worlds";

const kebabCase = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const sceneKeys = ["planks", "plankColors", "platform", "stones", "sign", "crossed"];

const levelLessons = {
  skeleton: "web-first-page",
  styles: "web-css-basics",
  layout: "web-flexbox-grid",
  variables: "web-variables-types",
  loops: "web-conditions-loops",
};

// What a hint must not contain: the answer itself. For blocks, any block; for code, any line of
// the solution that the starter does not have (short lines such as `}` aside).
function answerParts(challenge: Challenge): string[] {
  const normal = (text: string) => text.trim().toLowerCase();
  if (challenge.kind === "blocks") return challenge.blocks.map((block) => normal(block.html));
  const [solution, starter] =
    challenge.kind === "code"
      ? [challenge.solution, challenge.starter]
      : [challenge.solution[challenge.editable], challenge.starter[challenge.editable]];
  const known = new Set(starter.split("\n").map(normal));

  return solution
    .split("\n")
    .map(normal)
    .filter((line) => line.length >= 6 && !known.has(line));
}

describe.each(worldCourses)("the worlds in $locale", ({ locale, worlds }) => {
  const levels = worlds.flatMap((world) => world.levels.map((level) => ({ world, level })));
  const challenges = levels.flatMap(({ level }) =>
    level.challenges.map((challenge) => ({ level, challenge })),
  );

  it("are the Web world, with its five levels in order", () => {
    expect(worlds.map((world) => world.id)).toEqual(["web"]);
    expect(worlds[0].slug).toBe("web");
    expect(worlds[0].title.length).toBeGreaterThan(5);
    expect(worlds[0].description.length).toBeGreaterThan(40);
    expect(
      Object.fromEntries(worlds[0].levels.map((level) => [level.slug, level.lessonId])),
    ).toEqual(levelLessons);
  });

  it("have no level file that no world uses", () => {
    const folder = new URL(`../../content/${locale}/worlds/`, import.meta.url);
    const files = readdirSync(folder, { recursive: true, encoding: "utf8" })
      .map((name) => name.replaceAll("\\", "/"))
      .filter((name) => name.endsWith(".ts") && !name.endsWith("index.ts"));

    expect(files.sort()).toEqual(
      levels.map(({ world, level }) => `${world.slug}/${level.slug}.ts`).sort(),
    );
  });

  it("base every level on a lesson of the reference", () => {
    const lessonIds = new Set(
      tracksIn(locale)
        .flatMap(trackLessons)
        .map((lesson) => lesson.id),
    );
    for (const { level } of levels) expect(lessonIds, level.id).toContain(level.lessonId);
  });

  it("name levels and challenges by the rules, which progress depends on", () => {
    for (const { world, level } of levels) {
      expect(level.slug).toMatch(kebabCase);
      expect(level.id).toBe(`world-${world.slug}-${level.slug}`);
      level.challenges.forEach((challenge, index) => {
        expect(challenge.id).toBe(`${level.id}-${String(index + 1)}`);
      });
    }
  });

  it("give every level a goal, a scene and one to three challenges", () => {
    for (const { level } of levels) {
      expect(level.title.length, level.id).toBeGreaterThan(3);
      expect(level.goal.length, level.id).toBeGreaterThan(20);
      expect(level.challenges.length, level.id).toBeGreaterThanOrEqual(1);
      expect(level.challenges.length, level.id).toBeLessThanOrEqual(3);
      expect(level.scene.gap, level.id).toBeGreaterThan(0);
      expect(Number.isInteger(level.scene.slots) && level.scene.slots > 0, level.id).toBe(true);
    }
  });

  it("keep the theory short: three to six beats, each and all within their length", () => {
    for (const { level } of levels) {
      expect(level.mentor.length, level.id).toBeGreaterThanOrEqual(3);
      expect(level.mentor.length, level.id).toBeLessThanOrEqual(6);
      for (const beat of level.mentor) expect(beat.text.length, beat.text).toBeLessThanOrEqual(280);
      const total = level.mentor.reduce((sum, beat) => sum + beat.text.length, 0);
      expect(total, level.id).toBeLessThanOrEqual(1200);
    }
  });

  it("let a beat show only what the scene has", () => {
    const tries = levels.flatMap(({ level }: { level: Level }) =>
      level.mentor.flatMap((beat) => (beat.type === "try" ? [{ level, beat }] : [])),
    );
    for (const { level, beat } of tries) {
      expect(beat.button.length, level.id).toBeGreaterThan(0);
      for (const key of Object.keys(beat.scene)) expect(sceneKeys, level.id).toContain(key);
      if (beat.scene.planks) expect(beat.scene.planks, level.id).toHaveLength(level.scene.slots);
      if (beat.scene.plankColors) {
        expect(beat.scene.plankColors, level.id).toHaveLength(level.scene.slots);
      }
    }
  });

  it("say what success is for every challenge", () => {
    for (const { challenge } of challenges) {
      expect(challenge.title.length, challenge.id).toBeGreaterThan(3);
      expect(challenge.goal.length, challenge.id).toBeGreaterThan(20);
      expect(challenge.success.length, challenge.id).toBeGreaterThan(10);
    }
  });

  it("give three hints, each a question that does not give the answer away", () => {
    for (const { challenge } of challenges) {
      expect(challenge.hints, challenge.id).toHaveLength(3);
      const parts = answerParts(challenge);
      for (const hint of challenge.hints) {
        expect(hint.trim().endsWith("?"), hint).toBe(true);
        for (const part of parts) expect(hint.toLowerCase(), challenge.id).not.toContain(part);
      }
    }
  });

  it("make every challenge checkable", () => {
    for (const { challenge } of challenges) {
      if (challenge.kind === "blocks") {
        const ids = challenge.blocks.map((block) => block.id);
        expect(new Set(ids).size, challenge.id).toBe(ids.length);
        expect(challenge.accepted.length, challenge.id).toBeGreaterThan(0);
        for (const placement of challenge.accepted.flat()) {
          expect(ids, challenge.id).toContain(placement.block);
        }
      } else if (challenge.kind === "web") {
        expect(challenge.checks.length, challenge.id).toBeGreaterThan(0);
        expect(Object.keys(challenge.measure).length, challenge.id).toBeGreaterThan(0);
        const fixed = challenge.editable === "css" ? "html" : "css";
        expect(challenge.solution[fixed], challenge.id).toBe(challenge.starter[fixed]);
      } else {
        expect(challenge.tests.length, challenge.id).toBeGreaterThan(0);
      }
    }
  });
});
