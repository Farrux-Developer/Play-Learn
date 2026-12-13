// Blob shadows, without Three.js: the games cast no real-time shadows (docs/superpowers/specs/
// 2026-12-11-redesign-design.md, section 5). A blob is a soft dark disc on the ground under a
// thing, drawn by components/three/kit/blob-shadows.tsx as one instanced quad per thing.

// The disc's picture, `size` by `size` RGBA pixels: white, with an alpha that is full in the
// middle and falls smoothly to nothing at the edge of the inscribed circle. The material's colour
// tints it, so one texture serves every blob.
export function blobPixels(size: number): Uint8Array {
  const pixels = new Uint8Array(size * size * 4);
  const middle = (size - 1) / 2;
  for (let row = 0; row < size; row += 1) {
    for (let column = 0; column < size; column += 1) {
      const distance = Math.hypot(column - middle, row - middle) / (size / 2);
      const fall = Math.max(0, 1 - distance * distance);
      const offset = (row * size + column) * 4;
      pixels[offset] = 255;
      pixels[offset + 1] = 255;
      pixels[offset + 2] = 255;
      pixels[offset + 3] = Math.round(fall * fall * 255);
    }
  }

  return pixels;
}

// How a lifted thing's shadow spreads and fades, per unit of height above the ground.
const SPREAD = 0.15;
const FADE = 0.6;

// The blob under a thing of `radius` that floats `height` above the ground: wider and fainter the
// higher it is (a jumping robot's shadow stays behind on the floor and pales). `strength` is from
// 0 to 1, 1 on the ground.
export function liftedBlob(radius: number, height: number): { radius: number; strength: number } {
  const lift = Math.max(0, height);

  return { radius: radius * (1 + lift * SPREAD), strength: 1 / (1 + lift * FADE) };
}
