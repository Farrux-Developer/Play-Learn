import { cva } from "class-variance-authority";

// The one surface of the design system: a glazed tile. Its fill is the card colour, its edge a
// hairline, its corners cut straight where the browser can (`rounded-tile`), and its depth the
// glaze: light caught on its top edge and a hairline of shade under it (`shadow-glaze`).
export const cardVariants = cva("rounded-tile border text-card-foreground", {
  variants: {
    padding: {
      // A section of a page: the progress, a task, a question, the sign-in card.
      roomy: "p-5 sm:p-7",
      // A row of a list, a note, a block of code.
      compact: "p-4 sm:p-5",
      // A canvas, or content that brings its own padding.
      none: "",
    },
    surface: {
      // The plain tile.
      solid: "bg-card shadow-glaze",
      // A tile with its direction's band across the top, the girih cut into it: the parent or the
      // card names the direction with a `dir-*` class. The band lies over the top 6 px, inside the
      // padding of a card that has any.
      band: "tile-band bg-card shadow-glaze",
    },
    // A card that is a link as a whole: its border turns gilt on hover and while focus is inside
    // it, and it rises by 2 px. No tilt, no glow.
    interactive: {
      true: "tile-rise focus-within:border-gilt hover:border-gilt",
      false: "",
    },
  },
  defaultVariants: {
    padding: "roomy",
    surface: "solid",
    interactive: false,
  },
});
