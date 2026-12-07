import { cva } from "class-variance-authority";

// The one surface of the design system: a softly lifted panel with large corners. Its depth is a
// layered shadow in the ink's hue (`shadow-soft`), its edge a hairline border, and its fill the
// card colour, or a direction's pastel wash, or glass.
export const cardVariants = cva("rounded-3xl border text-card-foreground", {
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
      // The plain card.
      solid: "bg-card shadow-soft",
      // A direction's colour washed in from a corner, with a gradient edge: the parent names the
      // direction with a `dir-*` class.
      wash: "border-gradient bg-dir-wash shadow-soft",
      // Glass, for a small surface with only the page behind it: never over a canvas.
      glass: "glass shadow-soft",
    },
    // A card that is a link as a whole: it rises on hover and shows where focus is.
    interactive: {
      true: "lift focus-within:border-ring hover:border-primary/40",
      false: "",
    },
  },
  defaultVariants: {
    padding: "roomy",
    surface: "solid",
    interactive: false,
  },
});
