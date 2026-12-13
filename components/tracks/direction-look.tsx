import type { ComponentType, SVGProps } from "react";
import { DirectionGlyph } from "@/components/direction-glyph";
import type { IslandSlug } from "@/lib/game/islands";

type DirectionLook = {
  // The class that sets the direction's colour on an element (app/globals.css: `dir-*`).
  dir: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
};

// A direction's glyph as an icon component: its island's landmark, drawn on the khatam's grid
// (components/direction-glyph.tsx).
function glyphOf(direction: IslandSlug) {
  function Glyph(props: SVGProps<SVGSVGElement>) {
    return <DirectionGlyph {...props} direction={direction} />;
  }
  return Glyph;
}

// Each direction's colour and glyph: Web Samarkand turquoise and a ribbed dome, AI lapis and an
// armillary tree, Backend Bukhara terracotta and a caravanserai gate, Game Dev marigold and a
// water wheel. A track's id is its island's slug.
const looks: Record<IslandSlug, DirectionLook> = {
  web: { dir: "dir-web", Icon: glyphOf("web") },
  ai: { dir: "dir-ai", Icon: glyphOf("ai") },
  backend: { dir: "dir-backend", Icon: glyphOf("backend") },
  "game-dev": { dir: "dir-game-dev", Icon: glyphOf("game-dev") },
};

const isDirection = (id: string): id is IslandSlug => Object.hasOwn(looks, id);

// The look of a track by its id; a track that is not one of the four takes the Web's.
export function directionLook(trackId: string): DirectionLook {
  return looks[isDirection(trackId) ? trackId : "web"];
}
