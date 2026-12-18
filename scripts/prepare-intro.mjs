// Run after replacing an original in Maps/. Serve the compressed files as
// hashed static imports so the first screen needs no image server.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

await mkdir("Maps/intro", { recursive: true });
for (const name of ["hero-panorama", "realm-web", "realm-ai", "realm-backend", "realm-game"]) {
  await sharp(`Maps/${name}.jpeg`).webp({ quality: 84 }).toFile(`Maps/intro/${name}.webp`);
}
