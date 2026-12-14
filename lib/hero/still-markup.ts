import { arrangementList, frameClass, shownOn } from "@/components/hero/hero-frame";
import {
  buildIllustration,
  SHADOW_STOPS,
  STILL_DISC,
  type StillArrangement,
} from "@/lib/hero/illustration";
import { SHADOW_INK } from "@/lib/hero/rete";
import { frameAspect } from "@/lib/hero/view";
import { cn } from "@/lib/utils";

// Every value below is a number, a colour or a name of our own: nothing needs escaping.

type Paint = { d: string; fill: string; day: string };

// A shape has its night colour as its colour and its day colour in `--d`, which app/globals.css puts
// in its place when the page is not dark (`.hero-faces > *`).
const shape = ({ d, fill, day }: Paint) => `<path d="${d}" color="${fill}" style="--d:${day}"/>`;

// One arrangement's still, drawn in its frame: the faint girih disc, the soft shadows, the wood
// band, its inner ring and its scale, then the islands standing on it, far to near.
function still({ arrangement, width, height, rete }: StillArrangement): string {
  // Each picture keeps its own gradients: one that is not displayed cannot lend them to the other.
  const shadow = (theme: keyof typeof SHADOW_INK) => `hero-${arrangement}-shadow-${theme}`;
  const gradients = (["night", "day"] as const).map((theme) => {
    const stops = SHADOW_STOPS.map(
      ({ offset, opacity }) =>
        `<stop offset="${String(offset)}" stop-color="${SHADOW_INK[theme]}" stop-opacity="${String(opacity)}"/>`,
    );

    return `<radialGradient id="${shadow(theme)}">${stops.join("")}</radialGradient>`;
  });
  const shadows = rete.shadows.map(
    ({ matrix }) =>
      `<circle r="1" transform="matrix(${matrix.join(" ")})" fill="url(#${shadow("night")})" style="--s:url(#${shadow("day")})"/>`,
  );
  // A hairline in each face's own colour closes the seams between neighbouring faces.
  const islands = rete.islands.map(
    ({ id, paths }) =>
      `<g data-island="${id}" class="hero-faces" stroke-width="0.6" stroke-linejoin="round">${paths.map(shape).join("")}</g>`,
  );

  return [
    `<svg viewBox="0 0 ${String(width)} ${String(height)}" preserveAspectRatio="xMidYMid meet"`,
    // The rete may reach past the frame; the stage, the scene's own box, cuts it where the scene
    // does.
    ` class="${cn(frameClass, shownOn[arrangement], "overflow-visible")}"`,
    ` style="--frame:${String(frameAspect(arrangement))}" aria-hidden="true" focusable="false">`,
    `<defs>${gradients.join("")}</defs>`,
    `<path d="${rete.disc}" fill="${STILL_DISC.color}" fill-opacity="${String(STILL_DISC.opacity)}"/>`,
    `<g class="hero-shadows">${shadows.join("")}</g>`,
    `<g class="hero-faces" stroke-width="0">${[rete.band, rete.inner, rete.scale].map(shape).join("")}</g>`,
    ...islands,
    "</svg>",
  ].join("");
}

let drawn: string | undefined;

// The hero as a flat picture, drawn from the same model as the 3D scene (lib/hero/illustration.ts),
// once per arrangement; the stylesheet shows the one the stage's shape calls for. It holds both
// themes, so the page is right before any script has run. Projecting the landmarks takes over a
// second, so a process does it once; only the build asks.
export function stillMarkup(): string {
  drawn ??= ((art) => arrangementList.map((each) => still(art[each])).join(""))(
    buildIllustration(),
  );

  return drawn;
}
