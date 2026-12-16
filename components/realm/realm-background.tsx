import Image, { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { hubPicture, realmPictures } from "@/components/realm/realm-images";
import type { Realm } from "@/lib/realms";
import { cn } from "@/lib/utils";

// next/image draws a blurred copy of the picture while the picture itself loads.
const blurred = "blur";
// What a picture that is the first thing a visitor sees asks of the browser: fetch it at once, first.
const first = { loading: "eager", fetchPriority: "high" } as const;
const later = { loading: "lazy" } as const;
// How wide next/image thinks the backdrop shows: few pixels make it soft (see below).
const ambientWidth = "48px";

type RealmBackgroundProps = {
  // The world to show; without one, the quiet map of all four.
  realm?: Realm;
  // `ambient`: the page's backdrop, fixed behind everything, soft, darkened by a veil
  // and a vignette, drifting a little as the page scrolls. `scene`: the world itself, sharp,
  // filling the box it is put in (a track's opening), with a veil that deepens toward its foot.
  variant?: "ambient" | "scene";
  // Only for a picture that is the first thing a visitor sees, so that it is fetched at once.
  priority?: boolean;
  // How wide the picture shows, for next/image to pick a file (a card's window is narrow).
  sizes?: string;
  className?: string;
};

// A world's picture as a background, on every page (components/realm/realm-backdrop.tsx puts the
// ambient one behind each page). It is decoration: hidden from assistive technology, and marked
// `data-decoration`, which the accessibility scan hides (tests/e2e/helpers/axe.ts), because axe
// cannot judge text over a picture. The veils in app/globals.css (`realm-veil`) are what keeps every
// text over it at 4.5:1 in the worst case, worked out there.
//
// A phone held upright gets the world's own upright picture when one exists
// (components/realm/realm-images.ts), else the wide one cropped round the world's heart.
export function RealmBackground({
  realm,
  variant = "ambient",
  priority = false,
  sizes: shownSizes,
  className,
}: RealmBackgroundProps) {
  const picture = realm ? realmPictures[realm] : hubPicture;
  const isAmbient = variant === "ambient";
  // The backdrop is soft because it has few pixels: about 48 of them across, stretched over the
  // screen by the browser, look like a blur of some 24 px and cost nothing to draw (app/globals.css,
  // `.realm-image-ambient`). A sharp picture takes the width it shows at.
  const sizes = shownSizes ?? (isAmbient ? ambientWidth : "100vw");
  const style = { "--focus": `${String(picture.focus * 100)}%` } as CSSProperties;
  const imageClass = cn("realm-image object-cover", isAmbient && "realm-image-ambient");

  return (
    <div
      aria-hidden="true"
      data-decoration=""
      data-realm-background={realm ?? "hub"}
      className={cn(
        "realm-background overflow-hidden",
        isAmbient ? "fixed inset-0 -z-10" : "absolute inset-0",
        className,
      )}
      style={style}
    >
      {picture.mobile ? (
        <ArtDirected
          wide={picture.image}
          upright={picture.mobile}
          sizes={sizes}
          priority={priority}
          className={imageClass}
        />
      ) : (
        <Image
          src={picture.image}
          alt=""
          fill
          sizes={sizes}
          // The backdrop is soft already, and a placeholder is a blur filter of its own to draw.
          {...(isAmbient ? {} : { placeholder: blurred })}
          {...(priority ? first : later)}
          className={imageClass}
        />
      )}
      <div className={isAmbient ? "realm-veil-ambient" : "realm-veil-scene"} />
      <div className="realm-grain" />
    </div>
  );
}

// The wide picture, and the upright one for a phone held upright, as one <picture>: the browser
// fetches only the one it shows.
function ArtDirected({
  wide,
  upright,
  sizes,
  priority,
  className,
}: {
  wide: Parameters<typeof getImageProps>[0]["src"];
  upright: Parameters<typeof getImageProps>[0]["src"];
  sizes: string;
  priority: boolean;
  className: string;
}) {
  const common = { alt: "", sizes, fill: true, ...(priority ? first : later) } as const;
  const {
    props: { srcSet: uprightSet },
  } = getImageProps({ ...common, src: upright });
  const { props } = getImageProps({ ...common, src: wide });

  return (
    <picture>
      <source media="(max-aspect-ratio: 3/4)" srcSet={uprightSet} />
      <img {...props} alt="" className={className} />
    </picture>
  );
}
