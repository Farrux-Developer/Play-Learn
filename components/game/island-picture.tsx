import type { IslandSlug } from "@/lib/game/islands";

// The still picture of an island in the lobby's carousel: the island in its three colour tokens,
// and a flat sign of what its 3D preview shows. It is what a visitor sees before the scene starts,
// and all they see without WebGL 2 or under reduced motion. Decoration: the panel says the rest.

const tones: Record<IslandSlug, { top: string; side: string; rock: string; stroke: string }> = {
  web: {
    top: "fill-island-web",
    side: "fill-island-web-side",
    rock: "fill-island-web-rock",
    stroke: "stroke-island-web-side",
  },
  ai: {
    top: "fill-island-ai",
    side: "fill-island-ai-side",
    rock: "fill-island-ai-rock",
    stroke: "stroke-island-ai-side",
  },
  backend: {
    top: "fill-island-backend",
    side: "fill-island-backend-side",
    rock: "fill-island-backend-rock",
    stroke: "stroke-island-backend-side",
  },
  "game-dev": {
    top: "fill-island-game-dev",
    side: "fill-island-game-dev-side",
    rock: "fill-island-game-dev-rock",
    stroke: "stroke-island-game-dev-side",
  },
};

type Tone = (typeof tones)[IslandSlug];

// A browser window with a tag in it.
function WebSign({ tone }: { tone: Tone }) {
  return (
    <g>
      <rect
        x="62"
        y="24"
        width="76"
        height="52"
        rx="6"
        className={`fill-card ${tone.stroke}`}
        strokeWidth="3"
      />
      <path d="M62 38h76" className={tone.stroke} strokeWidth="3" />
      <circle cx="70" cy="31" r="2.5" className={tone.side} />
      <circle cx="78" cy="31" r="2.5" className={tone.side} />
      <path
        d="M90 50l-9 7 9 7M110 50l9 7-9 7M104 47l-8 20"
        fill="none"
        className={tone.stroke}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

// Three nodes of a network and their links.
function AiSign({ tone }: { tone: Tone }) {
  return (
    <g>
      <path
        d="M72 66L100 30L128 62M72 66L128 62M100 30L100 54"
        fill="none"
        className={tone.stroke}
        strokeWidth="3"
      />
      <circle cx="72" cy="66" r="8" className={tone.top} />
      <circle cx="100" cy="30" r="9" className={tone.top} />
      <circle cx="128" cy="62" r="8" className={tone.top} />
      <circle cx="100" cy="54" r="6" className="fill-card" />
    </g>
  );
}

// A rack of two servers with their lights.
function BackendSign({ tone }: { tone: Tone }) {
  return (
    <g>
      {[26, 52].map((y) => (
        <g key={y}>
          <rect
            x="72"
            y={y}
            width="56"
            height="22"
            rx="4"
            className={`fill-card ${tone.stroke}`}
            strokeWidth="3"
          />
          <circle cx="82" cy={y + 11} r="3" className="fill-success" />
          <circle cx="92" cy={y + 11} r="3" className={tone.top} />
          <path
            d={`M104 ${String(y + 11)}h16`}
            className={tone.stroke}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      ))}
    </g>
  );
}

// A gamepad and a crystal.
function GameDevSign({ tone }: { tone: Tone }) {
  return (
    <g>
      <path d="M134 22l9 14-9 18-9-18z" className={tone.top} />
      <rect
        x="58"
        y="40"
        width="70"
        height="34"
        rx="16"
        className={`fill-card ${tone.stroke}`}
        strokeWidth="3"
      />
      <path
        d="M76 50v14M69 57h14"
        className={tone.stroke}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="106" cy="53" r="3.5" className={tone.side} />
      <circle cx="115" cy="61" r="3.5" className={tone.side} />
    </g>
  );
}

const signs: Record<IslandSlug, (props: { tone: Tone }) => React.JSX.Element> = {
  web: WebSign,
  ai: AiSign,
  backend: BackendSign,
  "game-dev": GameDevSign,
};

export function IslandPicture({ island }: { island: IslandSlug }) {
  const tone = tones[island];
  const Sign = signs[island];

  return (
    <svg viewBox="0 0 200 160" aria-hidden="true" className="size-full overflow-visible">
      <path d="M52 104h96l-48 52z" className={tone.rock} />
      <path d="M36 92l34 18h60l34-18v12l-34 18H70l-34-18z" className={tone.side} />
      <path d="M36 92l34-18h60l34 18-34 18H70z" className={tone.top} />
      <Sign tone={tone} />
    </svg>
  );
}
