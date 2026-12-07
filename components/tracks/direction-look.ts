import { BrainCircuit, Gamepad2, Globe, Server } from "lucide-react";
import type { ComponentType, SVGProps } from "react";

type DirectionLook = {
  // The class that sets the direction's colour on an element (app/globals.css: `dir-*`).
  dir: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

// Each direction's colour and icon: Web blue, AI violet, Backend emerald, Game Dev amber.
const looks: Record<string, DirectionLook> = {
  web: { dir: "dir-web", Icon: Globe },
  ai: { dir: "dir-ai", Icon: BrainCircuit },
  backend: { dir: "dir-backend", Icon: Server },
  "game-dev": { dir: "dir-game-dev", Icon: Gamepad2 },
};

// The look of a track by its id; a track that is not one of the four takes the Web's.
export function directionLook(trackId: string): DirectionLook {
  return looks[trackId] ?? { dir: "dir-web", Icon: Globe };
}
