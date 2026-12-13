# The play hall and the games' 3D engine (part 3 of 8)

Date: 2026-12-13. The owner asked for a hall with four large cards and one engine that the four 3D
games of the next parts share, with a test scene and no game of its own yet.

## Approaches

1. **One engine on React Three Fiber and Rapier, games as modules** (chosen: the owner named the
   libraries). A game gives a scene, a HUD and levels; the shell owns everything else.
2. Grow `GameHost` (`lib/games/module.ts`). It hosts 2D stages with a check button; a running world
   with a camera, a pause and a controller has nothing in common with it.
3. A physics of our own, as Physics Lab has. Good for one robot, not for crates, slopes and pushes.

## Decisions

- **Addresses.** The hall is `/play`, where the worlds' hub was; `/game` redirects to it. The worlds'
  maps and levels, and the four present games at `/game/<island>`, keep their addresses. The test
  scene is `/play/lab`.
- **The hall.** Four cards, each with a small canvas of its direction's landmark, which renders only
  while it is on screen. Under them the shared island: a game begun lays its foundation, a game
  finished raises its landmark and gives its keepsake. Nothing counts points.
- **Progress** (`store/play-progress-store.ts`) is local. The hall also reads the wins of the present
  games, so what a learner has done already shows.
- **The contract** (`lib/play/module.ts`): a `GameModule` is an id, a title, levels, a `Scene`, a
  `Hud` and `onLevelComplete`. `GameShell` gives it the canvas, the HUD's frame, the pause, the
  settings, the tutorial, the loading bar, the touch controls and the finish.
- **Physics** (`lib/play/physics.ts` is the one config). Rapier steps 60 times a second and the
  picture interpolates, so a run does not depend on the frame rate. Dynamic bodies are boxes,
  capsules and hulls, never triangle meshes; they have continuous collision detection, damping and
  sleep, and there is a ceiling on how many there are. The character is Rapier's kinematic
  controller with the rules of `lib/play/character.ts`: 0.1 s of coyote time, 0.12 s of jump buffer,
  a jump as high as the key is held.
- **Picture.** ACES tone mapping, VSM shadows (`PCFSoftShadowMap` is deprecated in this Three.js), a
  warm studio built from light panels into an environment map (no file to download), contact
  shadows, N8AO, a slight depth of field and grain. No bloom.
- **Quality.** Low, medium, high, or auto, which moves between the three by the measured frame rate.
- **Language.** Inside a running game it changes in place: the page brings the engine's words in all
  three languages, and the address and the cookie follow.

## Dependencies

- `@react-three/rapier` 2.2 (MIT) with `@dimforge/rapier3d-compat` (Apache 2.0): rigid bodies and the
  character controller. `CLAUDE.md` had kept Rapier out until the owner approved it; the owner named
  it for this engine. It loads with a level, never with a page.
- `n8ao` 2.1 (ISC): ambient occlusion as a pass of `postprocessing`, which is here already. It loads
  only at the medium and high quality.
