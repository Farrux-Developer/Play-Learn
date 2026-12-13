import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// The buttons: matte clay pieces. Focus is the site's one indicator, the wood outline of
// app/globals.css. Only the travel of a press or a hover animates (none under reduced motion);
// colours change at once. The primary key also leans toward the pointer (lib/pointer.ts).

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent text-sm font-medium whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive motion-safe:transition-[translate] motion-safe:duration-150 motion-safe:ease-press [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // The glazed key: a neutral tile, bone by night and lapis ink by day, its label in the
        // heading face, a wood keyline inside its edge, pressed 3 px into a static base
        // (`clay-key` in app/globals.css). The face is the button's own background.
        default: "clay-key rounded-tile bg-primary font-heading text-primary-foreground",
        // A second tile: the card with a hairline and the glaze.
        outline:
          "rounded-tile border-border bg-card bg-clip-padding shadow-clay hover:bg-accent active:not-aria-[haspopup]:translate-y-px aria-expanded:bg-accent motion-safe:hover:not-active:-translate-y-0.5",
        // A neutral fill with a hairline.
        secondary:
          "rounded-tile border-border bg-secondary bg-clip-padding text-secondary-foreground hover:bg-accent active:not-aria-[haspopup]:translate-y-px aria-expanded:bg-accent",
        // An underline only, drawn in wood on hover and while what it opens is open. An icon has
        // no line to underline, so an icon button takes a round hit area instead (compound below).
        ghost:
          "decoration-wood underline-offset-4 hover:underline active:not-aria-[haspopup]:translate-y-px aria-expanded:underline",
        // A status, so it carries the status's colour as text on its own faint tint, which stays
        // at 4.5:1 or more in both themes (tests/app/theme-contrast.test.ts).
        destructive:
          "rounded-tile border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 active:not-aria-[haspopup]:translate-y-px",
        link: "rounded-xs text-primary decoration-wood underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 px-2.5 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7",
        "icon-lg": "size-9",
        // What the app's own buttons use: 44px tall, a comfortable target for a finger.
        touch: "min-h-11 gap-1.5 px-4",
        "icon-touch": "size-11",
      },
    },
    compoundVariants: [
      {
        variant: "ghost",
        size: ["icon", "icon-xs", "icon-sm", "icon-lg", "icon-touch"],
        className: "rounded-full hover:bg-accent",
      },
      {
        variant: "ghost",
        size: ["default", "xs", "sm", "lg", "touch"],
        className: "rounded-tile",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
