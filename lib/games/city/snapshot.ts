// What the plot looks like once the browser has laid it out: every element under #city with its
// land and its looks, as plain data. The checks (rules.ts) and the city (model.ts) read only this,
// so Node tests them with snapshots made by hand. snapshotPlot needs a browser.

export type Rgba = readonly [number, number, number, number];

export type CityNode = {
  tag: string;
  id: string;
  classes: readonly string[];
  // The index of the parent in `nodes`, or -1 for an element straight under #city.
  parent: number;
  // Its place among its parent's elements, from 1, as :nth-child counts.
  nth: number;
  // The box before any transform, relative to #city's top left corner, in CSS pixels.
  x: number;
  y: number;
  width: number;
  height: number;
  // Null when no background shows.
  background: Rgba | null;
  color: Rgba;
  // The largest corner radius, in CSS pixels.
  radius: number;
  // The turn of its transform, in degrees from -180 to 180.
  rotate: number;
  // Its longest transition, in seconds.
  transition: number;
};

export type CitySnapshot = {
  width: number;
  height: number;
  nodes: readonly CityNode[];
  // For each selector that the mission's checks name, the nodes it matches, in document order.
  selected: Readonly<Record<string, readonly number[]>>;
};

export const DEFAULT_COLOUR: Rgba = [0, 0, 0, 255];

let canvas: CanvasRenderingContext2D | null | undefined;

// A colour as the screen shows it, whatever space it was written in: painted on a pixel of a 2D
// canvas and read back. Null when nothing shows.
function screenColour(value: string): Rgba | null {
  if (canvas === undefined) {
    const element = document.createElement("canvas");
    element.width = 1;
    element.height = 1;
    canvas = element.getContext("2d", { willReadFrequently: true });
  }
  if (!canvas) return null;
  canvas.clearRect(0, 0, 1, 1);
  canvas.fillStyle = "rgba(0, 0, 0, 0)";
  canvas.fillStyle = value;
  canvas.fillRect(0, 0, 1, 1);
  const [red, green, blue, alpha] = canvas.getImageData(0, 0, 1, 1).data;

  return alpha === 0 ? null : [red, green, blue, alpha];
}

// "12px", "50%" or "12px 8px" as pixels, against the box's smaller side.
function radiusOf(value: string, side: number): number {
  const first = value.trim().split(/\s+/)[0] ?? "0";
  const number = Number.parseFloat(first);
  if (!Number.isFinite(number)) return 0;

  return first.endsWith("%") ? (number / 100) * side : number;
}

// The turn of a computed transform ("none" or "matrix(a, b, c, d, e, f)") and of `rotate`.
export function turnOf(transform: string, rotate: string): number {
  let degrees = 0;
  const matrix = /^matrix\(([^)]+)\)$/.exec(transform.trim());
  if (matrix) {
    const [a = 1, b = 0] = matrix[1].split(",").map(Number);
    degrees += (Math.atan2(b, a) * 180) / Math.PI;
  }
  const own = /^(-?[\d.]+)(deg|turn|rad|grad)$/.exec(rotate.trim().split(/\s+/).at(-1) ?? "");
  if (own) {
    const value = Number(own[1]);
    const unit = own[2];
    degrees +=
      unit === "turn"
        ? value * 360
        : unit === "rad"
          ? (value * 180) / Math.PI
          : unit === "grad"
            ? value * 0.9
            : value;
  }
  const wrapped = ((((degrees + 180) % 360) + 360) % 360) - 180;

  return Math.round(wrapped * 100) / 100;
}

function longest(durations: string): number {
  return Math.max(
    0,
    ...durations.split(",").map((part) => {
      const value = Number.parseFloat(part);
      if (!Number.isFinite(value)) return 0;

      return part.trim().endsWith("ms") ? value / 1000 : value;
    }),
  );
}

export function snapshotPlot(frame: Document, selectors: readonly string[]): CitySnapshot {
  const city = frame.getElementById("city");
  const view = frame.defaultView;
  if (!city || !view) return { width: 0, height: 0, nodes: [], selected: {} };
  const origin = city.getBoundingClientRect();
  const elements = [...city.querySelectorAll("*")];
  const indexOf = new Map(elements.map((element, index) => [element, index]));

  const nodes = elements.map((element): CityNode => {
    const style = view.getComputedStyle(element);
    const box = element.getBoundingClientRect();
    const html = element as HTMLElement;
    // A transform moves the box and turns it; its size before the turn is the land.
    const width = html.offsetWidth || box.width;
    const height = html.offsetHeight || box.height;
    const centreX = box.left + box.width / 2 - origin.left;
    const centreY = box.top + box.height / 2 - origin.top;
    const parent = element.parentElement;

    return {
      tag: element.tagName.toLowerCase(),
      id: element.id,
      classes: [...element.classList],
      parent: parent && parent !== city ? (indexOf.get(parent) ?? -1) : -1,
      nth: parent ? [...parent.children].indexOf(element) + 1 : 1,
      x: centreX - width / 2,
      y: centreY - height / 2,
      width,
      height,
      background: style.display === "none" ? null : screenColour(style.backgroundColor),
      color: screenColour(style.color) ?? DEFAULT_COLOUR,
      radius: Math.min(
        Math.max(
          ...[
            style.borderTopLeftRadius,
            style.borderTopRightRadius,
            style.borderBottomRightRadius,
            style.borderBottomLeftRadius,
          ].map((corner) => radiusOf(corner, Math.min(width, height))),
        ),
        Math.min(width, height) / 2,
      ),
      rotate: turnOf(style.transform, style.rotate),
      transition: longest(style.transitionDuration),
    };
  });

  const selected: Record<string, number[]> = {};
  for (const selector of selectors) {
    try {
      selected[selector] = [...city.querySelectorAll(`:scope ${selector}`)].flatMap((element) => {
        const index = indexOf.get(element);
        return index === undefined ? [] : [index];
      });
    } catch {
      selected[selector] = [];
    }
  }

  return { width: origin.width, height: origin.height, nodes, selected };
}
