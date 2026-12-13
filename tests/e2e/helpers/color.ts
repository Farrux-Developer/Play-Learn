import { type Locator, type Page, expect } from "@playwright/test";

type Rgb = [number, number, number];

// Any colour the browser understands, oklch included, as 8-bit sRGB. A computed `oklch(...)` is not
// written as `rgb(...)`, so the browser itself converts it, through a canvas pixel.
async function cssColorToRgb(page: Page, value: string): Promise<Rgb> {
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

// A colour of lib/design-tokens.ts ("#0b121d"), as 8-bit sRGB: what a test expects of a token,
// read from the mirror so that a change of the palette cannot leave the test behind.
export function rgbOfHex(hex: string): Rgb {
  const value = Number.parseInt(hex.replace("#", ""), 16);

  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

// Perceived brightness, 0 to 255, of an 8-bit colour.
export function brightnessOf([red, green, blue]: Rgb): number {
  return (red * 299 + green * 587 + blue * 114) / 1000;
}

// The mean colour of a part of the page as it is drawn, 8-bit sRGB: what the eye sees, WebGL
// canvases included. The part is a rectangle in CSS pixels from the page's top left corner.
export async function meanColorAt(
  page: Page,
  clip: { x: number; y: number; width: number; height: number },
): Promise<Rgb> {
  const picture = await page.screenshot({ clip, type: "png" });

  return page.evaluate(async (base64) => {
    const bytes = Uint8Array.from(atob(base64), (character) => character.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
    const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("No 2D canvas to read pixels with.");
    context.canvas.width = bitmap.width;
    context.canvas.height = bitmap.height;
    context.drawImage(bitmap, 0, 0);
    const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
    const sum = [0, 0, 0];
    for (let index = 0; index < data.length; index += 4) {
      sum[0] += data[index];
      sum[1] += data[index + 1];
      sum[2] += data[index + 2];
    }
    const pixels = data.length / 4;

    return [sum[0] / pixels, sum[1] / pixels, sum[2] / pixels] satisfies Rgb;
  }, picture.toString("base64"));
}
