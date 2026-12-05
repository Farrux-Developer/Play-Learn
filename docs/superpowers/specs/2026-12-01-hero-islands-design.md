# Hero section with a 3D island scene: design

Approved by the user on 2026-12-01.

## Intent

The top of the home page becomes a hero section that shows what Play-Learn teaches and invites
the visitor to start. A low-poly scene of four floating islands stands for the four learning
directions: Web, AI, Backend, and Game Dev. Glowing paths connect the islands.

## Goals

- The islands rotate slowly, and the camera follows the cursor with a parallax effect.
- A "Начать обучение" button sits over the canvas and is animated with Motion (Framer Motion).
- All geometry is procedural: boxes, spheres, tori, and custom `BufferGeometry`. No model files.
- Visitors without WebGL see a static SVG illustration of the same scene.
- Lighthouse Performance is 90 or higher on the mobile preset.
- The scene runs at 60 FPS on a mid-range laptop.
- The JavaScript that the scene downloads stays under 1.5 MB uncompressed.

## Non-goals

- Pages for the four directions. The islands are not links yet.
- Translating the rest of the page. Only the hero text is Russian.
- Shadows, post-processing, and physics.

## Anti-goals

- A score that is reached by showing an empty placeholder. The first screen must look finished
  before any 3D code runs.
- A layout shift or a visible jump when the 3D scene replaces the illustration.

## Constraints

- Measured on 2026-12-01, the home page scores 74 to 76 on mobile Lighthouse, because three.js
  loads at startup and blocks the main thread for 1.2 to 1.5 seconds. The same page without 3D
  scores 92 to 96. The target is reachable only if no 3D code runs during the first seconds.
- `three` 0.187, `@react-three/fiber` 9.8, React 19.3, Next.js 16 with `cacheComponents`.
- CLAUDE.md rules: no deprecated Three.js APIs (use `Timer`, never `Clock`), no `any`, palette
  colors from `lib/design-tokens.ts`, course material in `content/`, 3D scenes loaded with
  `next/dynamic` and `ssr: false` from a Client Component.
- `primary` and `secondary` do not have enough contrast for small text on the dark background.

## Approaches

1. **Illustration first, 3D later (chosen).** The server renders the SVG illustration. The 3D
   chunk loads once the hero is on screen and the visitor has interacted for the first time, or
   about 4 seconds after the page has loaded. It is the only approach that reaches the target.
2. **Start 3D at once, as the XP crystal does today.** Simplest, and the scene appears half a
   second sooner. The score stays near 75, so it fails the stated check.
3. **Render in a Web Worker with `OffscreenCanvas`.** It would free the main thread even with an
   immediate start. React Three Fiber and drei run in a worker only through
   `@react-three/offscreen`, which is unmaintained and targets older versions. Too risky.

The chosen approach has a cost that the user accepted: during a Lighthouse run the scene has not
started yet, so the score describes the first screen and not the scene. Frame rate and chunk
size are measured separately.

## Design

- **One source for both renderings.** Pure functions build the island geometry. The Server
  Component projects that geometry with the scene's resting camera and writes it as SVG
  polygons. The 3D scene starts in the same pose, so the swap is a cross-fade without a jump.
- **Illustration roles.** The SVG is the instant picture, the fallback when WebGL 2 is missing
  or the context is lost, and the whole experience under `prefers-reduced-motion`.
- **Deferred start.** A shared hook reports when a scene may start: its element is on screen, and
  the visitor has interacted or the settle delay has passed. The XP crystal uses the same hook.
- **Loading.** `next/dynamic` with `ssr: false`. Its `loading` skeleton pulses over the
  illustration, so nothing moves when the scene arrives.
- **Scene budget.** `dpr` stays within `[1, 2]` and drops when the frame rate declines.
  `frameloop` is `"demand"` while the hero is off screen or the tab is hidden. Geometry and
  textures are created in `useMemo` and disposed in a `useEffect` cleanup.
- **drei.** `Sparkles` for ambient particles, `Line` for the glowing paths, `PerformanceMonitor`
  for the adaptive pixel ratio. Nothing that downloads fonts, HDR maps, or benchmark data.
- **Button.** A link to the lesson list on the same page, because no other route exists. Motion
  animates its entrance, hover, and press, and honors reduced motion.
- **Text.** The hero text is Russian, as the button label was specified. The four direction
  names live in `content/`.

## Left to the builder

- The exact shape of each island and of the objects on it.
- Camera position, colors within the palette, animation timings.
- How the island labels are drawn and kept above their islands.
- File and function names, following the conventions in CLAUDE.md.

## Verification

- The five checks in CLAUDE.md.
- Three mobile Lighthouse runs against a production build, compared with the baseline above.
- Frame times measured in headless Edge on the machine's GPU (Intel HD Graphics 5500).
- Uncompressed and compressed sizes of the chunks that only the scenes load.
