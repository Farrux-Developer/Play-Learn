// The picture of a page that could not be shown: a suzani medallion, the round embroidered rosette
// of an Uzbek wall hanging, drawn as flat polygons on the khatam's grid of 45° (every petal stands
// on one of its eight rays). `lost`, an address that leads nowhere: the medallion is unfinished,
// its last petals only marked out in running stitch, and one loose thread hangs from where the
// work stopped. `broken`, a page that failed: the medallion is whole but for one petal, which has
// come loose and lies under it. It is drawn on the server, holds still, and is decoration: the
// page's own words say what happened.

const CENTRE = { x: 120, y: 104 };

const round = (value: number) => Number(value.toFixed(2));

type Point = { x: number; y: number };

// A point at `degrees` clockwise from the top, `radius` from the centre.
function at(degrees: number, radius: number, centre: Point = CENTRE): Point {
  const angle = ((degrees - 90) * Math.PI) / 180;

  return {
    x: round(centre.x + radius * Math.cos(angle)),
    y: round(centre.y + radius * Math.sin(angle)),
  };
}

const path = (points: Point[]) =>
  `M${points.map(({ x, y }) => `${String(x)} ${String(y)}`).join("L")}Z`;

// A petal: a kite along the ray at `degrees`, from `inner` to its tip at `outer`, widest at `side`
// where its flanks open by `spread` degrees either way.
function petal(degrees: number, inner: number, side: number, outer: number, spread: number) {
  return path([
    at(degrees, inner),
    at(degrees - spread, side),
    at(degrees, outer),
    at(degrees + spread, side),
  ]);
}

// A regular octagon with its flat sides square to the page.
const octagon = (radius: number) =>
  path(Array.from({ length: 8 }, (_, index) => at(22.5 + index * 45, radius)));

const RAYS = Array.from({ length: 8 }, (_, index) => index * 45);

// The outer petals in madder and marigold, turn about; the inner ones in lapis, between them; a
// turquoise heart with a gilt eye; a ring of stitches round it all, two a ray.
const outer = RAYS.map((degrees, index) => ({
  d: petal(degrees, 44, 64, 88, 15),
  fill: index % 2 === 0 ? "var(--island-backend)" : "var(--island-game-dev)",
}));
const inner = RAYS.map((degrees) => petal(degrees + 22.5, 22, 32, 46, 13));
const stitches = Array.from({ length: 16 }, (_, index) => {
  const { x, y } = at(index * 22.5, 98);

  // A small square turned by 45°, as a cross-stitch lies on the cloth.
  return path([
    { x, y: y - 2.5 },
    { x: x + 2.5, y },
    { x, y: y + 2.5 },
    { x: x - 2.5, y },
  ]);
});

// Where the needle stopped: the work goes clockwise from the top, and the last three petals and
// the last five stitches are not sewn.
const SEWN_PETALS = 5;
const SEWN_STITCHES = 11;
// The loose thread leaves the first petal that is not sewn at its inner corner and falls, in one
// slack curve, below the medallion.
const threadStart = at(RAYS[SEWN_PETALS] ?? 225, 44);
const thread = `M${String(threadStart.x)} ${String(threadStart.y)}C${String(threadStart.x - 18)} ${String(threadStart.y + 34)} ${String(threadStart.x + 30)} ${String(threadStart.y + 56)} ${String(threadStart.x + 6)} ${String(threadStart.y + 92)}`;
const threadEnd = { x: threadStart.x + 6, y: threadStart.y + 92 };

// The petal that came loose: the one on the ray at 135°, fallen and lying flat under the medallion,
// its axis turned by another 45° to the ground.
const LOOSE_PETAL = 3;
const fallen = petal(90, 44, 64, 88, 15);

type ProblemIllustrationProps = {
  kind: "lost" | "broken";
};

export function ProblemIllustration({ kind }: ProblemIllustrationProps) {
  const isLost = kind === "lost";
  const sewnPetal = (index: number) => (isLost ? index < SEWN_PETALS : index !== LOOSE_PETAL);
  const sewnStitch = (index: number) => !isLost || index < SEWN_STITCHES;

  return (
    <svg
      viewBox="0 0 240 240"
      aria-hidden="true"
      focusable="false"
      data-illustration={kind}
      className="w-full max-w-72"
    >
      <g strokeLinejoin="miter">
        {outer.map(({ d, fill }, index) =>
          sewnPetal(index) ? (
            <path key={d} d={d} fill={fill} />
          ) : (
            // Marked out on the cloth, waiting for the needle.
            <path
              key={d}
              d={d}
              fill="none"
              strokeWidth={1}
              strokeDasharray="3 3"
              className="stroke-muted-foreground"
            />
          ),
        )}
        {inner.map((d) => (
          <path key={d} d={d} fill="var(--island-ai)" />
        ))}
        <path d={octagon(18)} fill="var(--island-web)" />
        <path d={octagon(8)} className="fill-gilt" />
        {stitches.map((d, index) =>
          sewnStitch(index) ? (
            <path key={d} d={d} className="fill-gilt" />
          ) : (
            <path key={d} d={d} fill="none" strokeWidth={1} className="stroke-muted-foreground" />
          ),
        )}
      </g>
      {isLost ? (
        <>
          <path
            d={thread}
            fill="none"
            stroke="var(--island-game-dev)"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
          <circle cx={threadEnd.x} cy={threadEnd.y} r={2} fill="var(--island-game-dev)" />
        </>
      ) : (
        // Lying flat under the medallion, below the ray it fell from.
        <path d={fallen} fill={outer[LOOSE_PETAL]?.fill} transform="translate(-6 114)" />
      )}
    </svg>
  );
}
