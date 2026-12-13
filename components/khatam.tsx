import type { SVGProps } from "react";

// The khatam: two squares of one size laid over each other at 45°, "Play" and "Learn", which make
// an eight-pointed star. It is the site's one mark, used in exactly three places: the logo, the
// section rule and the win moment (docs/superpowers/specs/2026-12-11-redesign-design.md). It is
// drawn in currentColor on a 24 unit box and is always decorative: the words beside it say what
// it stands for.

const CENTRE = 12;
// The squares' corners lie on this circle.
const OUTER = 10;
// Where the sides of the two squares cross: the star's inner corners.
const INNER = (OUTER * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
// The octagon cut out of the solid star's middle.
const HOLE = INNER * 0.55;

const round = (value: number) => Number(value.toFixed(3));

// A point at `degrees` clockwise from the top, `radius` from the centre.
function point(degrees: number, radius: number): string {
  const angle = ((degrees - 90) * Math.PI) / 180;

  return `${String(round(CENTRE + radius * Math.cos(angle)))} ${String(round(CENTRE + radius * Math.sin(angle)))}`;
}

function polygon(points: string[]): string {
  return `M${points.join("L")}Z`;
}

const half = round(OUTER * Math.SQRT1_2);
// The upright square and the one turned by 45°.
const squares = [
  polygon([
    `${String(CENTRE - half)} ${String(CENTRE - half)}`,
    `${String(CENTRE + half)} ${String(CENTRE - half)}`,
    `${String(CENTRE + half)} ${String(CENTRE + half)}`,
    `${String(CENTRE - half)} ${String(CENTRE + half)}`,
  ]),
  polygon([0, 90, 180, 270].map((degrees) => point(degrees, OUTER))),
];
// The star's outline, corner and inner corner in turn, with the octagon in its middle left open.
const star =
  polygon(
    Array.from({ length: 16 }, (_, index) => point(index * 22.5, index % 2 === 0 ? OUTER : INNER)),
  ) + polygon(Array.from({ length: 8 }, (_, index) => point(22.5 + index * 45, HOLE)));

type KhatamProps = Omit<SVGProps<SVGSVGElement>, "children"> & {
  // "line", the default: the two squares as hairlines, for the section rule and the logo at small
  // sizes. "solid": the star filled, its middle open, for the win moment.
  variant?: "line" | "solid";
};

export function Khatam({ variant = "line", ...props }: KhatamProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={24}
      height={24}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinejoin="miter"
      data-variant={variant}
      {...props}
      aria-hidden="true"
      focusable="false"
    >
      {variant === "solid" ? (
        <path d={star} fill="currentColor" fillRule="evenodd" stroke="none" />
      ) : (
        squares.map((d) => <path key={d} d={d} />)
      )}
    </svg>
  );
}
