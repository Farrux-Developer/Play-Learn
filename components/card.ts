import { cva } from "class-variance-authority";

// The one surface of the design system: a pane of glass. A faint fill that blurs the world behind
// it, a hairline edge, 26 px corners (`rounded-tile`), light along its top and a soft shadow under
// it (`glass` in app/globals.css).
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
      // The plain pane.
      solid: "glass",
      // A pane with its world's band across the top, in the world's two colours: the parent or
      // the card names the direction with a `dir-*` class, else the page's world shows. The band
      // lies over the top 6 px, inside the padding of a card that has any.
      band: "tile-band glass",
      // An opaque pane with its world's band, for a HUD that lies over a picture or a canvas,
      // where text on glass could not be judged (and the picture behind it changes).
      hud: "tile-band bg-popover shadow-glass",
      // Dark glass that keeps the night's colours on any page: an editor, text over a picture.
      // Put `dark` on the card as well, so its text takes the night's colours.
      scrim: "scrim",
    },
    // A card that is a link as a whole: its edge takes the world's accent on hover and while
    // focus is inside it, and it rises by 4 px. No tilt, no glow.
    interactive: {
      true: "tile-rise focus-within:border-wood hover:border-wood",
      false: "",
    },
  },
  defaultVariants: {
    padding: "roomy",
    surface: "solid",
    interactive: false,
  },
});
