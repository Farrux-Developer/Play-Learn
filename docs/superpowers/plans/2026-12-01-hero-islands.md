# 3D Island Hero Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this
> plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A hero section on the home page with a procedural 3D scene of four floating learning
islands, an animated "Начать обучение" button, and a static SVG fallback.

**Architecture:** Pure functions in `lib/hero/` describe the islands once. A Server Component
projects them into an SVG illustration, and a lazy React Three Fiber scene renders the same data
in the same resting pose. The scene starts only when the hero is on screen and the visitor has
interacted or 4 seconds have passed since the page loaded.

**Tech Stack:** Next.js 16.4, React 19.3, `three` 0.187, `@react-three/fiber` 9.8,
`@react-three/drei` 10.7, `motion` 14 (Framer Motion), Tailwind CSS 4, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-01-hero-islands-design.md`

**Execution:** native, in the current session. No commits: the repository has no commits yet and
the user has not asked for any, so each task ends with passing checks instead of a commit.

## Global Constraints

- All geometry is procedural (box, sphere, torus, custom `BufferGeometry`). No model files.
- `dpr` stays within `[1, 2]`; `frameloop="demand"` whenever the scene is not visible.
- JavaScript that the scene downloads: under 1,500,000 bytes uncompressed.
- Geometry and textures are created in `useMemo` and disposed in a `useEffect` cleanup.
- Scenes load with `next/dynamic` and `ssr: false` from a Client Component, with a skeleton.
- No deprecated Three.js APIs (`Clock` → `Timer`, no `<Canvas shadows>`), no `any`.
- Palette colors come from `lib/design-tokens.ts`; course data lives in `content/`.
- The initial bundle never imports `three`: Client Components outside `components/three/` take
  only types from `lib/hero/`.
- Hero copy is Russian; the button label is exactly `Начать обучение`.
- Lighthouse Performance ≥ 90 (mobile preset); 60 FPS on a mid-range laptop.
- Every task ends with `npm run test`, `npm run typecheck`, and `npm run lint` passing.

## Review Focus

1. A small phone (360×640) or a short laptop window (1366×650): the button is on the first screen
   and nothing scrolls sideways. Pinned in Task 5.
2. The window is resized or rotated after the scene started: the canvas still covers the hero and
   the labels stay with their islands. Pinned in Task 6.
3. The tab goes to the background: rendering stops. Pinned in Task 6.
4. A keyboard user: Tab reaches the button and Enter goes to the lessons. Pinned in Task 5.
5. The scene JavaScript fails to load (flaky network): the illustration stays and the page keeps
   working. Pinned in Task 6.

---

### Task 1: Dependencies and direction content

**Files:**

- Modify: `package.json`, `lib/content.ts`, `lib/design-tokens.ts`
- Create: `content/directions.json`
- Test: `tests/content/directions.test.ts`, `tests/lib/design-tokens.test.ts`

**Interfaces — Produces:**
`directionIds = ["web","ai","backend","game-dev"] as const`, `type DirectionId`,
`type Direction = { id: DirectionId; title: string }`, `directions: readonly Direction[]` (from
`@/lib/content`); `neutrals = { background: "#0b1120", foreground: "#f1f5f9" } as const` (from
`@/lib/design-tokens`).

- [ ] Failing tests: `directions.map((d) => d.title)` equals `["Web","AI","Backend","Game Dev"]`
      and the ids equal `directionIds`; `neutrals` match `--background` and `--foreground` in
      `app/globals.css`.
- [ ] `npm install @react-three/drei motion`; check the output for peer-dependency warnings.
- [ ] Implement; `lib/content.ts` throws on an unknown direction id instead of casting.
- [ ] Run the tests: PASS.

### Task 2: Deferred start, visibility, and WebGL detection

**Files:**

- Create: `lib/scene-start.ts`, `lib/webgl.ts`, `hooks/use-deferred-scene.ts`,
  `hooks/use-media-query.ts`
- Test: `tests/lib/scene-start.test.ts`, `tests/lib/webgl.test.ts`

**Interfaces — Produces:**

- `SCENE_SETTLE_MS = 4000`
- `whenSceneMayStart(target: SceneStartTarget, onReady: () => void): () => void` calls `onReady`
  once, on the first `pointerdown | pointermove | touchstart | keydown | wheel | scroll`, or
  `SCENE_SETTLE_MS` after the page has loaded; it returns a cleanup. `window` satisfies
  `SceneStartTarget` (the event methods plus `document.readyState`).
- `supportsWebGL2(createCanvas?: () => ProbeCanvas): boolean`
- `useDeferredScene(ref: RefObject<Element | null>): { hasStarted: boolean; isActive: boolean }`:
  `isActive` is on screen and tab visible; `hasStarted` latches once ready and active.
- `useMediaQuery(query: string): boolean` (false on the server).

- [ ] Failing tests (fake timers, a plain `EventTarget` as the window): "reports ready on the
      first interaction, once"; "reports ready after the settle delay when nobody interacts" (not
      at 3999 ms, yes at 4000); "waits for the page to load before the delay starts"; "stops
      listening after cleanup". WebGL: false without a context, false when `getContext` throws,
      true and the probe context is released with `loseContext()`.
- [ ] Run: FAIL (modules missing). Implement. Run: PASS.

### Task 3: Island model

**Files:**

- Create: `lib/hero/layout.ts`, `lib/hero/motion.ts`, `lib/hero/camera.ts`,
  `lib/hero/island-geometry.ts`, `lib/hero/paths.ts`, `lib/hero/glow.ts`
- Test: `tests/lib/hero/{motion,camera,island-geometry,paths,glow}.test.ts`

**Interfaces — Consumes:** `DirectionId`, `palette`, `neutrals`. **Produces:**

- `layout.ts`: `type Vec3`; `type IslandLayout = { id, color, position: Vec3, yaw, spinSpeed,
bobSpeed, seed }`; `islandLayouts: Record<DirectionId, IslandLayout>`; `pathLinks`;
  `STAGE = { width: 800, height: 600 }`; `LIGHT = { ambient, sun, sunPosition }`;
  `LABEL_HEIGHT`, `PATH_ANCHOR_Y`, `GLOW = { y, width, height }`.
- `motion.ts`: `BOB_HEIGHT`, `MAX_FRAME_SECONDS = 0.1`,
  `islandPose(layout, seconds): { y: number; yaw: number }` (`y` is the offset from rest),
  `parallaxOffset(pointer: { x: number; y: number }): { x: number; y: number }`.
- `camera.ts`: `CAMERA = { fov, near, far, position, target }`,
  `createRestingCamera(): PerspectiveCamera` (aspect of `STAGE`),
  `stageFraction(point: Vector3, stageCamera: PerspectiveCamera): { x: number; y: number }`,
  `stageViewOffset(canvas: Rect, stage: Rect): { fullWidth, fullHeight, x, y, width, height }`
  with `Rect = { left, top, width, height }`, for `PerspectiveCamera.setViewOffset`.
- `island-geometry.ts`: `type IslandPart = { geometry, color: Color, layer: 0 | 1 | 2 }`,
  `createRockGeometry(seed: number): BufferGeometry` (custom, non-indexed),
  `createIslandParts(id): IslandPart[]` (island-local space),
  `createIslandGeometry(id): BufferGeometry` (merged, `position` and linear `color`).
- `paths.ts`: `pathPoints(from, to, segments = 32): Vector3[]`.
- `glow.ts`: `createGlowPixels(size: number): Uint8Array<ArrayBuffer>` (RGBA radial falloff).

- [ ] Failing tests: the pose at 0 s equals rest for every island; a full turn takes at least
      20 s; the bob stays within `BOB_HEIGHT`; a centred pointer gives zero parallax and the edges
      stay bounded; the view offset is the identity when canvas = stage and extends it for a bigger
      canvas; the camera target projects to (0.5, 0.5); positions and colors have equal counts;
      each island has fewer than 900 triangles; every rock face points outward; the geometry is
      deterministic; the links connect all islands; a path starts and ends on its anchors and rises
      in the middle; glow alpha is highest in the centre and 0 in the corners.
- [ ] Run: FAIL. Implement (rock jitter from a seeded generator, so server and browser agree).
      Run: PASS.

### Task 4: SVG illustration

**Files:**

- Create: `lib/hero/illustration.ts`, `components/hero/hero-illustration.tsx`
- Test: `tests/lib/hero/illustration.test.ts`

**Interfaces — Produces:** `buildIllustration(): { glows, links, faces: { d, fill }[] }`,
`labelAnchors(): Record<DirectionId, { x: number; y: number }>` (stage fractions),
`shade(color: Color, normal: Vector3): string` (the three Lambert lighting, as an sRGB hex);
`<HeroIllustration />` (Server Component, `viewBox="0 0 800 600"`, `aria-hidden`).

- [ ] Failing tests: every face coordinate lies inside the stage; back faces are culled (fewer
      triangles drawn than the islands contain); an upward face is brighter than a downward one;
      every label anchor lies inside the stage.
- [ ] Run: FAIL. Implement: islands far to near, parts by layer, triangles far to near, and join
      neighbours with the same fill into one `<path>`. Run: PASS.

### Task 5: Hero layout and call to action

**Files:**

- Create: `components/hero/{hero-grid.ts,hero-section.tsx,hero-stage.tsx,start-learning-button.tsx,motion-features.ts}`
- Modify: `app/page.tsx` (hero on top; the lesson column gets `id="lessons"`), `app/layout.tsx`
  (add the `cyrillic` Inter subset)
- Test: `tests/e2e/hero.spec.ts`

**Interfaces — Produces:** `heroGrid = { root, copy, stage, canvas }` class names;
`<HeroStage illustration labels description children />` with
`labels: { id: DirectionId; title: string; x: number; y: number }[]`; each label element carries
`data-direction`; the root carries `data-testid="hero"` and `data-scene="static" | "ready"`.

- [ ] Failing e2e tests: the title, the button, and an image named after the four directions are
      visible; clicking the button reaches `#lessons` with "Introduction to IT" in view; Tab
      focuses the button and Enter follows it; at 360×640 and 1366×650 the button is in the
      viewport and `scrollWidth <= clientWidth`.
- [ ] Run `npm run test:e2e -- hero.spec`: FAIL. Implement (`LazyMotion` with features loaded on
      demand; `MotionConfig reducedMotion="user"`; entrance, hover, and press animations that never
      hide the button). Run: PASS. Check the layout in the browser at both widths.

### Task 6: 3D scene

**Files:**

- Create: `components/three/{islands-scene.tsx,island.tsx,glow-path.tsx,stage-rig.tsx,lazy-islands-scene.tsx,scene-error-boundary.tsx}`
- Modify: `components/hero/hero-stage.tsx`
- Test: `tests/e2e/hero-scene.spec.ts`

**Interfaces — Consumes:** Tasks 2 to 5. **Produces:** `type IslandsSceneProps = { stageRef,
labelsRef, isActive: boolean, isVisible: boolean, onReady(): void, onFail(): void }`;
`<LazyIslandsScene {...props} />`; `<SceneErrorBoundary onError>`.

- [ ] Failing e2e tests: no hero canvas right after load, then one after a pointer move, with
      `data-scene="ready"`; it also starts with no interaction; without WebGL 2, under reduced
      motion, after `WEBGL_lose_context`, and when scripts fail to load, the hero stays static and
      a lesson can still be completed; draw calls on the hero canvas stop when it is scrolled away
      or the tab is hidden, and resume; labels move with the cursor; after a resize the canvas
      matches the hero box; scripts requested after the start weigh less than 1,500,000 bytes; no
      console errors or warnings other than the R3F `THREE.Clock` notice.
- [ ] Run: FAIL. Check `Line`, `Sparkles`, and `PerformanceMonitor` in the installed drei source,
      then implement. `PerformanceMonitor` lowers the `dpr` ceiling to 1 and restores 2. Run: PASS.
- [ ] Look at the scene in a browser with a real GPU, and compare it with the illustration.

### Task 7: XP crystal

**Files:**

- Modify: `components/three/lazy-progress-scene.tsx`, `components/three/progress-scene.tsx`,
  `tests/e2e/home.spec.ts`, `tests/e2e/hero-scene.spec.ts`
- Create: `components/crystal-illustration.tsx`

**Interfaces — Consumes:** `useDeferredScene`, `supportsWebGL2`, `SceneErrorBoundary`.
**Produces:** `<ProgressScene lessons frameloop />`.

- [ ] Failing e2e tests: the crystal canvas appears after scrolling to it; without WebGL 2 the
      crystal shows a static picture and the page throws no error.
- [ ] Run: FAIL. Implement. Run the whole e2e suite: PASS.

### Task 8: Documentation and the five checks

- [ ] Add the hero and the deferred-start pattern to `CLAUDE.md` (Project, Architecture).
- [ ] `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`,
      `npm run test:e2e`: all pass.

### Task 9: Measurements

- [ ] Five mobile Lighthouse runs against a production build; report all scores and the median.
- [ ] Frame times in headless Edge on the real GPU, at 1366×768 and 1920×1080, with the pointer
      moving; report the average FPS and the 95th percentile frame time.
- [ ] Uncompressed and transferred size of the scripts that only the scenes load.
