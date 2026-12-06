import type { Module } from "@/content/schema";
import { collisionDetection } from "@/content/en/game-dev/physics-loops/collision-detection";
import { collisionResponse } from "@/content/en/game-dev/physics-loops/collision-response";
import { loopTimestep } from "@/content/en/game-dev/physics-loops/loop-timestep";
import { motion } from "@/content/en/game-dev/physics-loops/motion";
import { statePerformance } from "@/content/en/game-dev/physics-loops/state-performance";

export const physicsLoops: Module = {
  id: "game-physics-loops",
  slug: "physics-loops",
  title: "Physics and game loops",
  description:
    "A game loop with a fixed step, motion, collisions and states: every game rests on these.",
  lessons: [loopTimestep, motion, collisionDetection, collisionResponse, statePerformance],
};
