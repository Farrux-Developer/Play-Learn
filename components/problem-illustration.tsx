import { Compass, Wrench } from "lucide-react";

type ProblemIllustrationProps = {
  // `lost`: an address that leads nowhere, an island drifted off the map. `broken`: a page that
  // failed, an island with its bridge in pieces.
  kind: "lost" | "broken";
};

// A small floating island in the Web's colours over a soft blob, drawn as an SVG on the server:
// no script, no image to download. It floats gently, and holds still under reduced motion. The
// chip above it says which problem it is; the words are the page's own.
export function ProblemIllustration({ kind }: ProblemIllustrationProps) {
  const Icon = kind === "lost" ? Compass : Wrench;

  return (
    <div aria-hidden="true" className="relative flex h-44 w-64 items-center justify-center">
      <svg viewBox="0 0 256 176" className="absolute inset-0 size-full">
        <path
          d="M40 96c-8-34 22-66 62-72s86 4 108 30 18 66-12 86-82 22-112 10-38-20-46-54z"
          className="fill-primary/10"
        />
        <ellipse cx="128" cy="160" rx="54" ry="6" className="fill-foreground/10" />
      </svg>
      <div className="float-slow relative flex flex-col items-center">
        <span className="mb-2 flex size-12 items-center justify-center rounded-full border bg-background text-primary shadow-soft">
          <Icon className="size-6" />
        </span>
        <svg viewBox="0 0 140 84" className="w-36">
          {/* The grass, the cliff and the rock under it. */}
          <path d="M10 22 70 4l60 18-60 18z" fill="var(--island-web)" />
          <path d="M10 22l60 18v14L22 40z" fill="var(--island-web-side)" />
          <path d="M130 22 70 40v14l48-14z" fill="var(--island-web-side)" opacity="0.8" />
          <path d="M22 40l48 14 48-14-20 26-28 16-28-16z" fill="var(--island-web-rock)" />
          {kind === "lost" ? (
            // A little tree: the island is whole, only lost.
            <>
              <path d="M66 22h8v-8h-8z" fill="var(--island-web-rock)" />
              <circle cx="70" cy="10" r="9" fill="var(--island-web-side)" />
            </>
          ) : (
            // Planks of a bridge, fallen apart.
            <>
              <rect
                x="88"
                y="10"
                width="22"
                height="5"
                rx="1"
                fill="var(--island-web-rock)"
                transform="rotate(-14 99 12)"
              />
              <rect
                x="100"
                y="20"
                width="18"
                height="5"
                rx="1"
                fill="var(--island-web-rock)"
                transform="rotate(18 109 22)"
              />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
