// The pixels of a soft round glow: white, fading from opaque in the centre to nothing at the edge.
export function createGlowPixels(size: number): Uint8Array<ArrayBuffer> {
  const pixels = new Uint8Array(size * size * 4);
  const centre = (size - 1) / 2;

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const distance = Math.hypot(x - centre, y - centre) / centre;
      // Linear, like the gradient that the illustration draws.
      const alpha = Math.max(0, 1 - distance);
      pixels.set([255, 255, 255, Math.round(alpha * 255)], (y * size + x) * 4);
    }
  }

  return pixels;
}
