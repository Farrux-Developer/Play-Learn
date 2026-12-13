// The picture of a page that could not be shown: the little clay character on a board of game
// tiles. `lost`, an address that leads nowhere: the next tile is missing, only its place marked
// out, and the character peers at it. `broken`, a page that failed: a block has tumbled off the
// board. It is drawn on the server, holds still, and is decoration: the page's words say what
// happened.

type Tone = "web" | "ai" | "backend" | "game-dev";

// One block seen from above and a little to the side: a top and two sides, with rounded joins.
// `x` and `y` are the top face's centre.
function Block({ x, y, tone, height = 18 }: { x: number; y: number; tone: Tone; height?: number }) {
  const point = (dx: number, dy: number) => `${String(x + dx)} ${String(y + dy)}`;

  return (
    <g strokeLinejoin="round" strokeWidth={6}>
      <path
        d={`M${point(-33, 0)}L${point(0, 19)}v${String(height)}L${point(-33, height)}Z`}
        fill={`var(--island-${tone}-side)`}
        stroke={`var(--island-${tone}-side)`}
      />
      <path
        d={`M${point(33, 0)}L${point(0, 19)}v${String(height)}L${point(33, height)}Z`}
        fill={`var(--island-${tone}-rock)`}
        stroke={`var(--island-${tone}-rock)`}
      />
      <path
        d={`M${point(0, -19)}L${point(33, 0)}L${point(0, 19)}L${point(-33, 0)}Z`}
        fill={`var(--island-${tone})`}
        stroke={`var(--island-${tone})`}
      />
    </g>
  );
}

// The character: a rounded clay head with two eyes, standing on the point given.
function Character({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <ellipse cx={x} cy={y} rx={20} ry={7} className="fill-foreground" opacity={0.14} />
      <rect x={x - 21} y={y - 46} width={42} height={42} rx={15} fill="var(--island-web)" />
      <rect x={x - 21} y={y - 22} width={42} height={18} rx={9} fill="var(--island-web-side)" />
      {[-8, 8].map((dx) => (
        <g key={dx}>
          <circle cx={x + dx + 3} cy={y - 29} r={5.5} className="fill-card" />
          <circle cx={x + dx + 5} cy={y - 29} r={2.5} className="fill-foreground" />
        </g>
      ))}
    </g>
  );
}

type ProblemIllustrationProps = {
  kind: "lost" | "broken";
};

export function ProblemIllustration({ kind }: ProblemIllustrationProps) {
  const isLost = kind === "lost";

  return (
    <svg
      viewBox="0 0 240 200"
      aria-hidden="true"
      focusable="false"
      data-illustration={kind}
      className="w-full max-w-80"
    >
      <Block x={87} y={90} tone="ai" />
      <Block x={54} y={109} tone="backend" />
      <Block x={87} y={128} tone="game-dev" />
      {isLost ? (
        // The place of the missing tile, marked out on the table.
        <path
          d="M153 109L186 128L153 147L120 128Z"
          fill="none"
          strokeWidth={2.5}
          strokeDasharray="6 7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-muted-foreground"
        />
      ) : (
        <g transform="rotate(24 176 150)">
          <Block x={176} y={146} tone="web" />
        </g>
      )}
      <Block x={120} y={109} tone="ai" />
      <Character x={116} y={112} />
      {isLost && (
        <text x={160} y={70} className="fill-wood font-heading text-4xl">
          ?
        </text>
      )}
    </svg>
  );
}
