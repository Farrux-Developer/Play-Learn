// The character in a Rapier world: the kinematic controller with the engine's rules around it. It is
// given the world, so it runs the same in the scene and in the tests. Only types are imported, so
// nothing here brings Rapier's WebAssembly with it.
import type {
  Collider,
  KinematicCharacterController,
  QueryFilterFlags,
  Ray,
  RigidBody,
  Vector,
  World,
} from "@dimforge/rapier3d-compat";
import {
  type CharacterInput,
  type CharacterState,
  planStep,
  settleStep,
  stillCharacter,
} from "@/lib/play/character";
import { CHARACTER, type PhysicsTuning, groupsOf } from "@/lib/play/physics";

const DOWN = { x: 0, y: -1, z: 0 } as const;
const UP = { x: 0, y: 1, z: 0 } as const;

type CharacterStep = { jumped: boolean; landing: number };

type DriverParts = {
  world: World;
  body: RigidBody;
  collider: Collider;
  // Rapier's own Ray, handed over because this file holds no Rapier.
  makeRay: (origin: Vector, direction: Vector) => Ray;
  // Rapier's EXCLUDE_SENSORS. A function that asks each collider would do the same and break the
  // world: Rapier holds its colliders while it calls the function, the question throws, and the
  // world can never be freed again.
  noSensors: QueryFilterFlags;
};

export class CharacterDriver {
  readonly state: CharacterState = stillCharacter();
  private readonly parts: DriverParts;
  private readonly controller: KinematicCharacterController;

  constructor(parts: DriverParts) {
    this.parts = parts;
    const controller = parts.world.createCharacterController(CHARACTER.skin);
    controller.setUp(UP);
    controller.setSlideEnabled(true);
    controller.setMaxSlopeClimbAngle(CHARACTER.maxSlope);
    controller.setMinSlopeSlideAngle(CHARACTER.minSlide);
    controller.enableAutostep(CHARACTER.autostep.maxHeight, CHARACTER.autostep.minWidth, false);
    controller.enableSnapToGround(CHARACTER.snapToGround);
    controller.setApplyImpulsesToDynamicBodies(true);
    controller.setCharacterMass(CHARACTER.mass);
    this.controller = controller;
  }

  dispose(): void {
    this.parts.world.removeCharacterController(this.controller);
  }

  // Puts the character somewhere, at rest.
  placeAt(at: Vector): void {
    Object.assign(this.state, stillCharacter());
    this.parts.body.setTranslation(at, true);
    this.parts.body.setNextKinematicTranslation(at);
  }

  // One fixed step: call it before the world steps.
  step(input: CharacterInput, tuning: PhysicsTuning, dt: number): CharacterStep {
    const { body, collider } = this.parts;
    const carried = this.state.isGrounded ? this.ground(CHARACTER.snapToGround)?.speed : undefined;
    const wish = planStep(this.state, input, tuning, dt);
    // Held to the ground while it walks down steps and slopes, let go of while it rises.
    if (this.state.vy > 0) this.controller.disableSnapToGround();
    else this.controller.enableSnapToGround(CHARACTER.snapToGround);

    const move = {
      x: wish.x + (carried?.x ?? 0) * dt,
      // Down with a platform it goes by the snap: pressed into the floor, it would stop dead.
      y: wish.y + Math.max(0, carried?.y ?? 0) * dt,
      z: wish.z + (carried?.z ?? 0) * dt,
    };
    this.controller.computeColliderMovement(
      collider,
      move,
      this.parts.noSensors,
      groupsOf("character"),
    );
    const moved = this.controller.computedMovement();
    const landing = settleStep(this.state, move, moved, this.controller.computedGrounded());
    const at = body.translation();
    body.setNextKinematicTranslation({ x: at.x + moved.x, y: at.y + moved.y, z: at.z + moved.z });

    return { jumped: wish.jumped, landing };
  }

  // What is under its middle, within `reach` below its feet: the height of it, and whether it stands
  // still (a place to come back to after a fall) or carries the character along.
  ground(reach: number): { height: number; isFixed: boolean; speed?: Vector } | undefined {
    const { world, body, collider, makeRay } = this.parts;
    const from = body.translation();
    const hit = world.castRay(
      makeRay(from, DOWN),
      CHARACTER.halfHeight + CHARACTER.radius + reach,
      true,
      this.parts.noSensors,
      groupsOf("character"),
      collider,
      body,
    );
    if (!hit) return undefined;
    const ground = hit.collider.parent();
    const at = { height: from.y - hit.timeOfImpact, isFixed: ground?.isFixed() ?? true };

    return ground?.isKinematic() ? { ...at, speed: ground.linvel() } : at;
  }
}
