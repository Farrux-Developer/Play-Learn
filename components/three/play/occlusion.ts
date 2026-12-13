// Ambient occlusion as a pass of the engine's composer. A module of its own, so that n8ao
// (about 107 KB gzipped) is downloaded only at a quality that shows it.
import { N8AOPostPass } from "n8ao";
import { type Camera, Color, type Scene } from "three";

// The shade that gathers in corners, warm like the light.
const SHADE = "#3a2417";

export function occlusionPass(scene: Scene, camera: Camera, isHalf: boolean): N8AOPostPass {
  const pass = new N8AOPostPass(scene, camera);
  pass.configuration.aoRadius = 1.1;
  pass.configuration.distanceFalloff = 0.7;
  pass.configuration.intensity = 2.2;
  pass.configuration.color = new Color(SHADE);
  pass.configuration.halfRes = isHalf;
  pass.setQualityMode(isHalf ? "Performance" : "Low");

  return pass;
}
