import { type Locator, type Page, expect } from "@playwright/test";

type Rgb = [number, number, number];

// Any colour the browser understands, oklch included, as 8-bit sRGB. A computed `oklch(...)` is not
// written as `rgb(...)`, so the browser itself converts it, through a canvas pixel.
export async function cssColorToRgb(page: Page, value: string): Promise<Rgb> {
  return page.evaluate((color) => {
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("No 2D canvas to convert a colour with.");
    context.clearRect(0, 0, 1, 1);
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    const [red = 0, green = 0, blue = 0] = context.getImageData(0, 0, 1, 1).data;

    return [red, green, blue] satisfies Rgb;
  }, value);
}

// The colour a CSS property of the element computes to, as 8-bit sRGB.
export async function colorOf(
  target: Locator,
  property: "color" | "background-color",
): Promise<Rgb> {
  const computed = await target.evaluate(
    (element, name) => getComputedStyle(element).getPropertyValue(name),
    property,
  );

  return cssColorToRgb(target.page(), computed);
}

// Asserts the colour of an element within a step of 8-bit rounding.
export async function expectColor(
  target: Locator,
  property: "color" | "background-color",
  expected: Rgb,
): Promise<void> {
  const actual = await colorOf(target, property);

  expect(
    actual.every((channel, index) => Math.abs(channel - (expected[index] ?? 0)) <= 1),
    `${property} is rgb(${actual.join(", ")}), not rgb(${expected.join(", ")})`,
  ).toBe(true);
}

// Perceived brightness, 0 to 255, of an 8-bit colour.
export function brightnessOf([red, green, blue]: Rgb): number {
  return (red * 299 + green * 587 + blue * 114) / 1000;
}
