import { it } from "vitest";
import { buildIllustration } from "@/lib/hero/illustration";

it("prints the illustration's size", () => {
  const art = buildIllustration();
  const d = art.faces.reduce((sum, face) => sum + face.d.length, 0);
  const day = art.faces.length * ' class="hero-face" style="--d:#000000"'.length;
  const joinedByNightOnly = (() => {
    let count = 0;
    let last = "";
    for (const face of art.faces) {
      if (face.fill !== last) count += 1;
      last = face.fill;
    }
    return count;
  })();
  console.log(
    `PROBE-SIZE faces=${art.faces.length} nightOnlyPaths=${joinedByNightOnly} dBytes=${d} dayAttrBytes=${day} stars=${art.stars.length} clouds=${art.clouds.length}`,
  );
});
