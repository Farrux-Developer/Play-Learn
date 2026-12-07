// Measures the world in a frame: every element under #world, with its box and its background, as
// lib/games/web/compare.ts compares them. Browser only.

import type { Piece } from "@/lib/games/web/compare";

let canvas: CanvasRenderingContext2D | null | undefined;

// A colour as the screen shows it, whatever space it was written in: painted on a pixel of a 2D
// canvas and read back. Null when nothing shows.
function screenColour(value: string): Piece["colour"] {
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

const keyOf = (element: Element) =>
  [element.tagName.toLowerCase(), ...[...element.classList].sort()].join(".");

export function snapshotWorld(frameDocument: Document): Piece[] {
  const world = frameDocument.getElementById("world");
  const view = frameDocument.defaultView;
  if (!world || !view) return [];
  const origin = world.getBoundingClientRect();

  return [...world.querySelectorAll("*")].map((element) => {
    const box = element.getBoundingClientRect();
    const parent = element.parentElement;

    return {
      key: keyOf(element),
      parent: !parent || parent === world ? "body" : keyOf(parent),
      x: box.left - origin.left,
      y: box.top - origin.top,
      width: box.width,
      height: box.height,
      colour: screenColour(view.getComputedStyle(element).backgroundColor),
    };
  });
}
