import { cva } from "class-variance-authority";

// The one surface of the design system: a panel in the card colour with a border, lifted off the
// page by the first level of depth. `glass` lets the page's colours show through it; a direction
// gives it a border in that direction's gradient; `interactive` is a card that is a link as a
// whole, which rises toward the pointer.
export const cardVariants = cva("rounded-xl border text-card-foreground shadow-rest", {
  variants: {
    surface: {
      solid: "bg-card",
      // app/globals.css: the card's colour, not quite opaque, over a blur of the page.
      glass: "glass",
    },
    padding: {
      // A section of a page: the progress, a task, a question, the sign-in card.
      roomy: "p-5 sm:p-6",
      // A row of a list, a note, a block of code.
      compact: "p-4",
      // A canvas, or content that brings its own padding.
      none: "",
    },
    // A border in the direction's gradient, in place of the plain one (app/globals.css, `.edge`).
    direction: {
      none: "",
      web: "edge edge-web border-transparent",
      ai: "edge edge-ai border-transparent",
      backend: "edge edge-backend border-transparent",
      "game-dev": "edge edge-game border-transparent",
    },
    interactive: {
      // It rises under the pointer, in its direction's glow, and tilts toward it where it has the
      // `data-tilt` attribute (components/tilt-effect.tsx). Focus shows on its border.
      true: "group relative transition-[border-color,box-shadow] focus-within:border-ring hover:shadow-glow",
      false: "",
    },
  },
  defaultVariants: {
    surface: "solid",
    padding: "roomy",
    direction: "none",
    interactive: false,
  },
});
