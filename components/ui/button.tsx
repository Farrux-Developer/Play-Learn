import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// The buttons: pills. Focus is the site's one indicator, the accent outline of app/globals.css.
// Only the travel of a press or a hover animates (none under reduced motion); colours change at
// once. The primary key also leans toward the pointer (lib/pointer.ts).

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center border border-transparent text-sm font-medium whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive motion-safe:transition-[translate] motion-safe:duration-150 motion-safe:ease-press [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // The key: a pill in the world's gradient with night ink on it (`realm-key` in
        // app/globals.css), coral to amber where no world is chosen.
        default: "realm-key rounded-full font-semibold",
        // A second pill: glass with a hairline.
        outline:
          "rounded-full border-border bg-card bg-clip-padding shadow-glass backdrop-blur-md hover:bg-accent active:not-aria-[haspopup]:translate-y-px aria-expanded:bg-accent motion-safe:hover:not-active:-translate-y-0.5",
        // A neutral fill with a hairline.
        secondary:
          "rounded-full border-border bg-secondary bg-clip-padding text-secondary-foreground hover:bg-accent active:not-aria-[haspopup]:translate-y-px aria-expanded:bg-accent",
        // An underline only, drawn in the accent on hover and while what it opens is open. An icon has
        // no line to underline, so an icon button takes a round hit area instead (compound below).
        ghost:
          "decoration-wood underline-offset-4 hover:underline active:not-aria-[haspopup]:translate-y-px aria-expanded:underline",
        // A status, so it carries the status's colour as text on its own faint tint, which stays
        // at 4.5:1 or more in both themes (tests/app/theme-contrast.test.ts).
        destructive:
          "rounded-full border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20 active:not-aria-[haspopup]:translate-y-px",
        link: "rounded-xs text-wood decoration-wood underline-offset-4 hover:underline",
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
        className: "rounded-full",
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
