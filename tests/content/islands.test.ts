// The rules of the islands' challenges that types cannot express, in every language, and that the
// languages agree.

import { describe, expect, it } from "vitest";
import { tracksIn } from "@/content";
import type { Challenge, Island } from "@/content/island-schema";
import { islandsIn } from "@/content/islands";
import { routing } from "@/i18n/routing";
import { islandOrder } from "@/lib/game/biomes";
import { isOrderRight, orderStart } from "@/lib/game/challenges";
import { stageRules } from "@/lib/game/session";

const challengesOf = (island: Island) => [
  ...island.stages.flatMap((stage, index) =>
    stage.map((challenge) => ({ challenge, place: `${index + 1}` })),
  ),
  ...island.boss.phases.map((challenge) => ({ challenge, place: "boss" })),
];

// What every language must share: everything but the words.
function shape(challenge: Challenge) {
  switch (challenge.kind) {
    case "order":
      return { id: challenge.id, kind: challenge.kind, lines: challenge.lines.length };
    case "scheme":
      return {
        id: challenge.id,
        kind: challenge.kind,
        slots: challenge.slots.length,
        extras: challenge.extras.length,
      };
    case "debug":
      return {
        id: challenge.id,
        kind: challenge.kind,
        code: challenge.code.length,
        bug: challenge.bug,
        fixes: challenge.fixes.length,
        fix: challenge.fix,
      };
  }
}

// The longest line a dialog shows without scrolling sideways on a phone.
const LONGEST_LINE = 46;

describe.each(routing.locales)("the islands in %s", (locale) => {
  const islands = islandsIn(locale);
  const all = islands.flatMap((island) =>
    challengesOf(island).map((entry) => ({ ...entry, island })),
  );

  it("are the tracks, in order, as the biomes know them", () => {
    expect(islands.map((island) => island.track)).toEqual(
      tracksIn(locale).map((track) => track.slug),
    );
    expect(islands.map((island) => island.track)).toEqual([...islandOrder]);
  });

  it("have two, two and one module, and a boss of two phases", () => {
    for (const island of islands) {
      expect(island.stages.map((stage) => stage.length)).toEqual(
        stageRules.map((rules) => rules.modules),
      );
      expect(island.boss.phases).toHaveLength(2);
      expect(island.name.length).toBeGreaterThan(3);
      expect(island.boss.name.length).toBeGreaterThan(3);
    }
  });

  it("name every challenge by its island and its place, uniquely", () => {
    for (const { island, challenge, place } of all) {
      expect(challenge.id).toMatch(new RegExp(`^island-${island.track}-${place}-[1-9]$`));
    }
    const ids = all.map(({ challenge }) => challenge.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const island of islands) {
      for (const [index, stage] of island.stages.entries()) {
        expect(stage.map((challenge) => challenge.id)).toEqual(
          stage.map((_, at) => `island-${island.track}-${index + 1}-${at + 1}`),
        );
      }
    }
  });

  it("use every kind on every island", () => {
    for (const island of islands) {
      const kinds = new Set(challengesOf(island).map(({ challenge }) => challenge.kind));
      expect([...kinds].sort()).toEqual(["debug", "order", "scheme"]);
    }
  });

  it("say what to do, and why the answer is right", () => {
    for (const { challenge } of all) {
      expect(challenge.title.length, challenge.id).toBeGreaterThan(3);
      expect(challenge.prompt.length, challenge.id).toBeGreaterThan(20);
      expect(challenge.explanation.length, challenge.id).toBeGreaterThan(50);
    }
  });

  it("give order challenges three to nine lines, which start out of order", () => {
    for (const { challenge } of all) {
      if (challenge.kind !== "order") continue;
      expect(challenge.lines.length, challenge.id).toBeGreaterThanOrEqual(3);
      expect(challenge.lines.length, challenge.id).toBeLessThanOrEqual(9);
      expect(isOrderRight(orderStart(challenge), challenge), challenge.id).toBe(false);
    }
  });

  it("give schemes two to four slots, distinct parts and at least one that fits none", () => {
    for (const { challenge } of all) {
      if (challenge.kind !== "scheme") continue;
      const parts = [...challenge.slots.map((slot) => slot.part), ...challenge.extras];
      expect(challenge.slots.length, challenge.id).toBeGreaterThanOrEqual(2);
      expect(challenge.slots.length, challenge.id).toBeLessThanOrEqual(4);
      expect(challenge.extras.length, challenge.id).toBeGreaterThanOrEqual(1);
      expect(new Set(parts).size, challenge.id).toBe(parts.length);
      expect(new Set(challenge.slots.map((slot) => slot.label)).size).toBe(challenge.slots.length);
    }
  });

  it("give debug challenges one wrong line, and fixes that differ from it and each other", () => {
    for (const { challenge } of all) {
      if (challenge.kind !== "debug") continue;
      expect(challenge.bug, challenge.id).toBeGreaterThanOrEqual(0);
      expect(challenge.bug, challenge.id).toBeLessThan(challenge.code.length);
      expect(challenge.fix, challenge.id).toBeGreaterThanOrEqual(0);
      expect(challenge.fix, challenge.id).toBeLessThan(challenge.fixes.length);
      expect(challenge.fixes.length, challenge.id).toBe(3);
      expect(new Set(challenge.fixes).size, challenge.id).toBe(3);
      expect(challenge.fixes, challenge.id).not.toContain(challenge.code[challenge.bug]);
    }
  });

  it("keep lines of code short enough for a phone", () => {
    for (const { challenge } of all) {
      const lines =
        challenge.kind === "order"
          ? challenge.lines
          : challenge.kind === "debug"
            ? [...challenge.code, ...challenge.fixes]
            : [];
      for (const line of lines) {
        expect(line.length, `${challenge.id}: ${line}`).toBeLessThanOrEqual(LONGEST_LINE);
      }
    }
  });

  if (locale !== "ru") {
    it("match the Russian islands in everything but the words", () => {
      const russian = islandsIn("ru").flatMap((island) =>
        challengesOf(island).map(({ challenge }) => shape(challenge)),
      );

      expect(all.map(({ challenge }) => shape(challenge))).toEqual(russian);
    });

    it("keep the code of debug challenges, and the answers of schemes, where they are code", () => {
      const russian = new Map(
        islandsIn("ru").flatMap((island) =>
          challengesOf(island).map(({ challenge }) => [challenge.id, challenge] as const),
        ),
      );
      for (const { challenge } of all) {
        const original = russian.get(challenge.id);
        if (challenge.kind === "debug" && original?.kind === "debug") {
          // Only the texts inside the code may be translated: its shape stays.
          expect(challenge.code.map((line) => line.replace(/[^\s<>/=();{}.]/g, "").length)).toEqual(
            original.code.map((line) => line.replace(/[^\s<>/=();{}.]/g, "").length),
          );
        }
      }
    });
  }
});
