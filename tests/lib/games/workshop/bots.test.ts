// World Workshop's bots: the humans of workshop-feel need coyote time and a jump buffer both, and the
// cheat pit stays shut to a short coyote time; the skilled bots of workshop-difficulty tell the
// proposed curve from the starter's wall, the missing checkpoints, a falling curve and a wall at the
// end. The levels here are the ones K5 carries into content/games/workshop.ts; the measured numbers
// are in section 3 of the design document.

import { describe, expect, it } from "vitest";
import {
  type BotTeam,
  KNOB_VALUES,
  type Rules,
  type Settings,
  type WorkshopLevel,
} from "@/content/workshop-schema";
import {
  type BotRun,
  HUMAN_ANTICIPATION,
  HUMAN_REACTION,
  SKILLS,
  crossesPit,
  curveLevel,
  deathsBySection,
  finishedShare,
  flightTime,
  human,
  humansOf,
  jumpPointsOf,
  meanDeaths,
  pitWalker,
  sweep,
  teamOf,
} from "@/lib/games/workshop/bots";
import { enemyAt, reachedGoal, simulate } from "@/lib/games/workshop/engine";

const EARTH = 9.8;
const feelRules: Rules = { gravity: EARTH, jump: 7, run: 4, friction: 20, coyote: 0, buffer: 0 };
const ground = (left: number, right: number, top: number) => ({
  mesh: { left, right, bottom: top - 1, top },
});

// workshop-feel: four times a gap of 5.6 m down to a floor 1 m wide at the foot of a wall, which
// the hero climbs onto a ledge 3.9 m long; then the goal, the cheat pit of 7 m and its far side.
const GAP = 5.6;
const LEDGE = 3.9;
const PIT = 7;
const feel = (() => {
  const solids = [ground(0, 4, 2)];
  let x = 4;
  for (let index = 0; index < 4; index++) {
    x += GAP;
    solids.push(ground(x, x + 1, 1));
    x += 1;
    const top = index === 3 ? 6 : LEDGE;
    solids.push(ground(x, x + top, 2));
    x += top;
  }
  const goal = solids.length - 1;
  solids.push(ground(x + PIT, x + PIT + 4, 2));
  const level: WorkshopLevel = {
    width: x + PIT + 4,
    height: 10,
    solids,
    start: { x: 1, y: 2 },
    goal: { solid: goal, left: x - 6, right: x, rest: false },
  };
  return { level, pit: { start: { x: x - 5, y: 2 }, edge: x, far: goal + 1 } };
})();
const FEEL_SEED = 5;

const cleared = (coyote: number, buffer: number) => {
  const rules = { ...feelRules, coyote: coyote / 1000, buffer: buffer / 1000 };
  const points = jumpPointsOf(feel.level);
  return humansOf(FEEL_SEED, 10).filter((bot) =>
    reachedGoal(
      feel.level,
      simulate(feel.level, rules, human(bot, points, rules), { frames: false, maxSeconds: 30 }),
    ),
  ).length;
};

describe("helpers", () => {
  it("finds the edges a level asks to jump from, a step up included", () => {
    const rounded = jumpPointsOf(feel.level).map((point) =>
      [point.left, point.edge, point.top].map((value) => Math.round(value * 100) / 100),
    );
    expect(rounded.slice(0, 3)).toEqual([
      [0, 4, 2],
      [9.6, 10.6, 1],
      [10.6, 14.5, 2],
    ]);
    // Nine edges up to the goal, and the far side of the pit.
    expect(rounded).toHaveLength(10);
  });

  it("times a jump to a height", () => {
    expect(flightTime(feelRules, 0)).toBeCloseTo((2 * 7) / EARTH, 9);
    expect(flightTime(feelRules, -1)).toBeGreaterThan(flightTime(feelRules, 0));
    expect(flightTime(feelRules, 3)).toBeNaN();
  });

  it("draws the same humans from the same seed, in their ranges", () => {
    const humans = humansOf(FEEL_SEED, 10);
    expect(humansOf(FEEL_SEED, 10)).toEqual(humans);
    for (const bot of humans) {
      expect(bot.reaction).toBeGreaterThanOrEqual(HUMAN_REACTION[0]);
      expect(bot.reaction).toBeLessThanOrEqual(HUMAN_REACTION[1]);
      expect(bot.anticipation).toBeGreaterThanOrEqual(HUMAN_ANTICIPATION[0]);
      expect(bot.anticipation).toBeLessThanOrEqual(HUMAN_ANTICIPATION[1]);
    }
  });
});

describe("workshop-feel", () => {
  it("lets 10 of 10 humans through with the solution's 120 and 120 ms, and none with 0 and 0", () => {
    expect(cleared(120, 120)).toBe(10);
    expect(cleared(0, 0)).toBe(0);
  });

  it("needs both: no buffer or too little coyote time keeps more than two humans back", () => {
    for (const buffer of KNOB_VALUES.buffer) expect(cleared(40, buffer)).toBeLessThan(8);
    for (const coyote of KNOB_VALUES.coyote) expect(cleared(coyote, 0)).toBeLessThan(8);
    expect(cleared(80, 40)).toBe(8);
    expect(cleared(200, 200)).toBe(10);
  });

  it("keeps the 7 m pit shut to coyote times up to 200 ms, and open to 300 and 500", () => {
    const crosses = KNOB_VALUES.coyote.filter((coyote) =>
      crossesPit(feel.level, { ...feelRules, coyote: coyote / 1000 }, feel.pit),
    );
    expect(crosses).toEqual([300, 500]);
  });

  it("walks the pit's edge to its last moment on the ground with no coyote time", () => {
    const run = simulate(
      {
        ...feel.level,
        start: feel.pit.start,
        goal: { solid: feel.pit.far, left: 0, right: Infinity, rest: false },
      },
      feelRules,
      pitWalker(feel.pit.edge, feelRules),
      { maxSeconds: 3 },
    );
    const jump = run.jumps.at(0);
    expect(jump?.x).toBeGreaterThan(feel.pit.edge + 0.3 - 4 / 60 - 1e-9);
    expect(jump?.x).toBeLessThanOrEqual(feel.pit.edge + 0.3);
  });
});

// workshop-difficulty: a lower, slower jump, so the gap widths from 1 to 3 m matter; coyote time
// and the buffer are set right, as the mission before taught.
const curveRules: Rules = {
  gravity: EARTH,
  jump: 5,
  run: 3,
  friction: 20,
  coyote: 0.1,
  buffer: 0.1,
};
const team: BotTeam = {
  seed: 10,
  teams: [
    { skill: "novice", count: 15 },
    { skill: "player", count: 15 },
    { skill: "expert", count: 10 },
  ],
};

const play = (settings: Settings) =>
  sweep(curveLevel(settings, curveRules), curveRules, team, {
    lives: 5,
    checkpoints: settings.checkpoints ?? 0,
    enemySpeed: settings.enemySpeed ?? 1,
    maxSeconds: 60,
  });

// The five goals of the mission's table.
const goalsOf = (runs: readonly BotRun[]) => {
  const sections = deathsBySection(runs, 4);
  const total = sections.reduce((sum, count) => sum + count, 0);
  return {
    novices: finishedShare(runs, "novice") >= 60,
    experts: finishedShare(runs, "expert") >= 95,
    deaths: meanDeaths(runs, "novice") >= 1,
    rising: sections.every((count, index) => index === 0 || count >= (sections[index - 1] ?? 0)),
    spread: total > 0 && Math.max(...sections) <= total / 2,
  };
};

const SOLUTION: Settings = {
  gap1: 1,
  gap2: 1.5,
  gap3: 2,
  gap4: 2,
  enemySpeed: 1,
  checkpoints: 3,
};
const STARTER: Settings = { gap1: 3, gap2: 3, gap3: 3, gap4: 3, enemySpeed: 3, checkpoints: 0 };

describe("the skilled bots", () => {
  it("are 15 novices, 15 players and 10 experts, the same from the same seed", () => {
    const bots = teamOf(team);
    expect(bots.map((bot) => bot.skill).join()).toBe(
      [
        ...Array<string>(15).fill("novice"),
        ...Array<string>(15).fill("player"),
        ...Array<string>(10).fill("expert"),
      ].join(),
    );
    expect(teamOf(team)).toEqual(bots);
    for (const bot of bots) {
      expect(bot.reaction).toBeGreaterThanOrEqual(SKILLS[bot.skill].reaction[0]);
      expect(bot.reaction).toBeLessThanOrEqual(SKILLS[bot.skill].reaction[1]);
    }
  });

  it("builds the curve's level: four sections, the checkpoints, the enemies turning on time", () => {
    const level = curveLevel(SOLUTION, curveRules);
    // Each section: a platform of 8 m, a gap, a step of 3 m, a gap.
    expect(level.sections).toEqual([13.5, 27.5, 42.5]);
    expect(level.width).toBe(61);
    expect(level.enemies).toHaveLength(4);
    level.enemies?.forEach((enemy, index) => {
      const start = index === 0 ? 0 : (level.sections?.[index - 1] ?? 0) - 0.5;
      const arrival = (start + 0.5 - level.start.x) / curveRules.run;
      expect(enemyAt(enemy, 1, arrival)).toBeCloseTo(enemy.right, 6);
      expect(enemyAt(enemy, 1, arrival + 0.1)).toBeLessThan(enemy.right);
    });
  });

  it("plays the same sweep twice", () => {
    const first = play(SOLUTION).map((run) => [run.finished, run.deaths.length]);
    expect(play(SOLUTION).map((run) => [run.finished, run.deaths.length])).toEqual(first);
  });
});

describe("workshop-difficulty", () => {
  it("passes the solution's curve on all five goals", () => {
    const runs = play(SOLUTION);
    expect(goalsOf(runs)).toEqual({
      novices: true,
      experts: true,
      deaths: true,
      rising: true,
      spread: true,
    });
    expect(deathsBySection(runs, 4)).toEqual([5, 9, 9, 16]);
    expect(finishedShare(runs, "novice")).toBeCloseTo(73.3, 1);
  });

  it("fails the starter's wall on the novices, the curve and the spread", () => {
    const runs = play(STARTER);
    expect(goalsOf(runs)).toMatchObject({ novices: false, rising: false, spread: false });
    expect(finishedShare(runs, "novice")).toBe(0);
    expect(finishedShare(runs, "expert")).toBe(100);
  });

  it("fails without checkpoints, a falling curve, and a wall at the end", () => {
    expect(goalsOf(play({ ...SOLUTION, checkpoints: 0 })).novices).toBe(false);
    expect(goalsOf(play({ ...SOLUTION, gap1: 2, gap2: 2, gap3: 1.5, gap4: 1 })).rising).toBe(false);
    const wall = goalsOf(play({ ...SOLUTION, gap1: 1, gap2: 1, gap3: 1, gap4: 3 }));
    expect(wall).toMatchObject({ novices: false, spread: false });
  });
});
