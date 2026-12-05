import type { Module } from "@/content/schema";
import { collisionDetection } from "@/content/uz/game-dev/physics-loops/collision-detection";
import { collisionResponse } from "@/content/uz/game-dev/physics-loops/collision-response";
import { loopTimestep } from "@/content/uz/game-dev/physics-loops/loop-timestep";
import { motion } from "@/content/uz/game-dev/physics-loops/motion";
import { statePerformance } from "@/content/uz/game-dev/physics-loops/state-performance";

export const physicsLoops: Module = {
  id: "game-physics-loops",
  slug: "physics-loops",
  title: "Fizika va oʻyin sikllari",
  description:
    "Belgilangan qadamli oʻyin sikli, harakat, toʻqnashuvlar va holatlar: har qanday oʻyin shularga tayanadi.",
  lessons: [loopTimestep, motion, collisionDetection, collisionResponse, statePerformance],
};
