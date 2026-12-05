import { cva } from "class-variance-authority";

// The one surface of the design system: a bordered panel in the card colour. Surfaces are told
// apart by their borders, never by shadows.
export const cardVariants = cva("rounded-xl border bg-card text-card-foreground", {
  variants: {
    padding: {
      // A section of a page: the progress, a task, a question, the sign-in card.
      roomy: "p-4 sm:p-6",
      // A row of a list, a note, a block of code.
      compact: "p-4",
      // A canvas, or content that brings its own padding.
      none: "",
    },
    // A card that is a link as a whole: it answers the pointer and shows where focus is.
    interactive: {
      true: "relative transition-colors focus-within:border-ring hover:border-primary",
      false: "",
    },
  },
  defaultVariants: {
    padding: "roomy",
    interactive: false,
  },
});
