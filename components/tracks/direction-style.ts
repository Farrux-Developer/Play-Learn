import type { DirectionId } from "@/lib/content";

// Each direction's look across the site, the same as its island's in the hero, from its tokens in
// app/globals.css: a dot, a border, its gradient, the tint of a surface (an `after:` layer over
// the background, so that what sits on it is judged against a solid colour), and the shade of it
// that reads as small text. The base colours are fills and borders; text takes the ink.
export const directionStyles: Record<
  DirectionId,
  {
    dot: string;
    border: string;
    hoverBorder: string;
    gradient: string;
    tint: string;
    ink: string;
    icon: string;
  }
> = {
  web: {
    dot: "bg-web",
    border: "border-web/60",
    hoverBorder: "hover:border-web focus-within:border-web",
    gradient: "from-web-from to-web-to",
    tint: "after:bg-web/15",
    ink: "text-web-ink",
    icon: "text-web-ink",
  },
  ai: {
    dot: "bg-ai",
    border: "border-ai/60",
    hoverBorder: "hover:border-ai focus-within:border-ai",
    gradient: "from-ai-from to-ai-to",
    tint: "after:bg-ai/15",
    ink: "text-ai-ink",
    icon: "text-ai-ink",
  },
  backend: {
    dot: "bg-backend",
    border: "border-backend/60",
    hoverBorder: "hover:border-backend focus-within:border-backend",
    gradient: "from-backend-from to-backend-to",
    tint: "after:bg-backend/12",
    ink: "text-backend-ink",
    icon: "text-backend-ink",
  },
  "game-dev": {
    dot: "bg-game",
    border: "border-game/60",
    hoverBorder: "hover:border-game focus-within:border-game",
    gradient: "from-game-from to-game-to",
    tint: "after:bg-game/12",
    ink: "text-game-ink",
    icon: "text-game-ink",
  },
};

// A surface in a direction's colour: the background, with the tint over it. Position it, and round
// both it and its `after:` layer, where it is used.
export const tintedSurface =
  "isolate bg-background after:pointer-events-none after:absolute after:inset-0 after:-z-1";

// The name the veil of the hero's flight and the band at the top of a track page share, so that
// the browser morphs one into the other.
export const VEIL_TRANSITION = "direction-veil";
