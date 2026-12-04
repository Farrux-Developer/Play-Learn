import type { Module } from "@/content/schema";
import { collisionDetection } from "@/content/tracks/game-dev/physics-loops/collision-detection";
import { collisionResponse } from "@/content/tracks/game-dev/physics-loops/collision-response";
import { loopTimestep } from "@/content/tracks/game-dev/physics-loops/loop-timestep";
import { motion } from "@/content/tracks/game-dev/physics-loops/motion";
import { statePerformance } from "@/content/tracks/game-dev/physics-loops/state-performance";

export const physicsLoops: Module = {
  id: "game-physics-loops",
  slug: "physics-loops",
  title: "Физика и игровые циклы",
  description:
    "Игровой цикл с фиксированным шагом, движение, столкновения и состояния: на этом держится любая игра.",
  lessons: [loopTimestep, motion, collisionDetection, collisionResponse, statePerformance],
};
