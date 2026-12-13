import RAPIER from "@dimforge/rapier3d-compat";
import { beforeAll, describe, expect, it } from "vitest";
import { CharacterDriver } from "@/lib/play/character-driver";
import { CRATE_SIZE, labLevels, type LabLevel, moverAt } from "@/lib/play/lab";
import type { Vec3 } from "@/lib/play/module";
import {
  CHARACTER,
  DAMPING,
  DEFAULT_TUNING,
  groupsOf,
  PHYSICS,
  SURFACES,
} from "@/lib/play/physics";

// The engine's test scene in a real Rapier world, without a picture: the character walks it as a
// learner would, so every level can be finished with the physics as configured.

const dt = PHYSICS.step;

function build(level: LabLevel) {
  const world = new RAPIER.World({ x: 0, y: -DEFAULT_TUNING.gravity, z: 0 });
  world.timestep = dt;
  world.integrationParameters.maxCcdSubsteps = PHYSICS.ccdSubsteps;
  const box = ([x, y, z]: Vec3) =>
    RAPIER.ColliderDesc.cuboid(x / 2, y / 2, z / 2).setCollisionGroups(groupsOf("world"));
  for (const solid of level.solids) {
    const half = (solid.tilt ?? 0) / 2;
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.fixed()
        .setTranslation(...solid.at)
        .setRotation({ x: Math.sin(half), y: 0, z: 0, w: Math.cos(half) }),
    );
    world.createCollider(box(solid.size).setFriction(SURFACES[solid.surface].friction), body);
  }
  const kinematic = (at: Vec3) =>
    world.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(...at));
  const movers = level.movers.map((mover) => {
    const body = kinematic(mover.from);
    world.createCollider(box(mover.size), body);

    return { mover, body };
  });
  if (level.gate) world.createCollider(box(level.gate.size), kinematic(level.gate.at));
  const crate = (at: Vec3) => {
    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(...at)
        .setCcdEnabled(true)
        .setLinearDamping(DAMPING.linear)
        .setAngularDamping(DAMPING.angular),
    );
    const half = CRATE_SIZE / 2;
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(half, half, half)
        .setFriction(SURFACES.wood.friction)
        .setRestitution(SURFACES.wood.restitution)
        .setCollisionGroups(groupsOf("crate")),
      body,
    );

    return body;
  };
  const crates = level.crates.map(crate);
  const body = kinematic(level.start);
  const collider = world.createCollider(
    RAPIER.ColliderDesc.capsule(CHARACTER.halfHeight, CHARACTER.radius).setCollisionGroups(
      groupsOf("character"),
    ),
    body,
  );
  const driver = new CharacterDriver({
    world,
    body,
    collider,
    makeRay: (origin, direction) => new RAPIER.Ray(origin, direction),
    noSensors: RAPIER.QueryFilterFlags.EXCLUDE_SENSORS,
  });
  let time = 0;

  return {
    world,
    at: () => body.translation(),
    crate,
    crates,
    driver,
    time: () => time,
    step: (x: number, z: number, isJumpPressed = false) => {
      driver.step({ x, z, isJumpPressed, isJumpHeld: true }, DEFAULT_TUNING, dt);
      time += dt;
      for (const { mover, body: platform } of movers) {
        const [px, py, pz] = moverAt(mover, time);
        platform.setNextKinematicTranslation({ x: px, y: py, z: pz });
      }
      world.step();
    },
  };
}

type Run = ReturnType<typeof build>;

// Goes toward -z until it passes `z`, jumping as it passes each of `jumps`.
function walkTo(run: Run, z: number, jumps: readonly number[] = [], seconds = 8) {
  const left = [...jumps];
  for (let step = 0; step < seconds * 60 && run.at().z > z; step += 1) {
    const next = left.at(0);
    const isJump = next !== undefined && run.at().z <= next;
    if (isJump) left.shift();
    run.step(0, -1, isJump);
  }
}

const wait = (run: Run, seconds: number) => {
  for (let step = 0; step < seconds * 60; step += 1) run.step(0, 0);
};

const levelNamed = (id: string): LabLevel => {
  const level = labLevels.find((one) => one.id === id);
  if (!level) throw new Error(`There is no level "${id}".`);

  return level;
};

beforeAll(async () => {
  await RAPIER.init();
});

describe("the platforms level", () => {
  const level = levelNamed("platforms");

  it("is walked, jumped and ridden to its goal", () => {
    const run = build(level);
    wait(run, 0.5);
    expect(run.driver.state.isGrounded).toBe(true);

    // Up the steps without a jump: the controller climbs them by itself.
    walkTo(run, -6.6);
    expect(run.at().y).toBeGreaterThan(1.4);
    // Over the gap, then up to the next platform.
    walkTo(run, -12.4, [-8.3]);
    wait(run, 0.2);
    expect(run.at().y).toBeGreaterThan(1.4);
    walkTo(run, -17, [-13.2]);
    wait(run, 0.2);
    expect(run.at().y).toBeGreaterThan(2.4);

    // Waits for the platform to come back, steps on it, and is carried over without moving.
    const mover = level.movers.at(0);
    if (!mover) throw new Error("The level has no moving platform.");
    while (run.time() % mover.seconds > dt * 2) run.step(0, 0);
    walkTo(run, -19.6);
    wait(run, 0.2);
    const before = run.at().z;
    while (run.time() % mover.seconds < mover.seconds / 2) run.step(0, 0);
    expect(before - run.at().z).toBeGreaterThan(5);

    // Off it, up the ramp, to the goal.
    walkTo(run, level.goal[2] + 0.4, [], 6);
    wait(run, 0.2);
    const end = run.at();
    expect(Math.hypot(end.x - level.goal[0], end.z - level.goal[2])).toBeLessThan(1);
    expect(end.y).toBeGreaterThan(level.goal[1]);
  });

  it("is walked smoothly, on the ground and on the moving platform", () => {
    const run = build(level);
    const mover = level.movers.at(0);
    if (!mover) throw new Error("The level has no moving platform.");
    for (const start of [level.start, [mover.from[0], 2.65, mover.from[2] + 1.2] as const]) {
      run.driver.placeAt({ x: start[0], y: start[1], z: start[2] });
      wait(run, 0.4);
      for (let step = 0; step < 10; step += 1) run.step(0, -1);
      // Once under way, no step may stand still: that is what a stutter is.
      for (let step = 0; step < 15; step += 1) {
        const before = run.at().z;
        run.step(0, -1);
        expect(before - run.at().z).toBeGreaterThan(0.05);
      }
    }
  });

  it("cannot be crossed without jumping", () => {
    const run = build(level);
    walkTo(run, -12, [], 5);

    expect(run.at().y).toBeLessThan(0);
  });
});

describe("the crates level", () => {
  const level = levelNamed("crates");

  it("lets the character push a crate onto the plate", () => {
    const run = build(level);
    const crate = run.crates.at(0);
    const { plate } = level;
    if (!crate || !plate) throw new Error("The level has no crate or no plate.");
    run.driver.placeAt({ x: plate.at[0], y: 0.8, z: 4 });
    wait(run, 0.3);
    for (let step = 0; step < 8 * 60 && crate.translation().z > plate.at[2]; step += 1) {
      run.step(0, -1);
    }

    expect(crate.translation().z).toBeLessThanOrEqual(plate.at[2] + 0.05);
    expect(Math.abs(crate.translation().x - plate.at[0])).toBeLessThan(1);
    // A restart frees the world: nothing may still hold a part of it.
    run.driver.dispose();
    expect(() => {
      run.world.free();
    }).not.toThrow();
  });

  it("stops a crate thrown at a thin wall, and lets crates fall asleep", () => {
    const run = build(level);
    const fast = run.crate([0, 1, 4]);
    fast.setLinvel({ x: 400, y: 0, z: 0 }, true);
    wait(run, 0.5);
    expect(fast.translation().x).toBeLessThan(8.5);
    wait(run, 6);
    expect(run.crates.every((crate) => crate.isSleeping())).toBe(true);
  });

  it("keeps its gate shut to the character", () => {
    const run = build(level);
    walkTo(run, -12, [-6.5], 4);

    expect(run.at().z).toBeGreaterThan(-8);
  });
});
