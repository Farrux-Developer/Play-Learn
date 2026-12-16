// "Code under the hood" of World Workshop: what the learner set with their hands, as the code of a
// small game would say it. Code only, the same in every language.

import type {
  CollidersMission,
  Piece,
  PipelineStage,
  Settings,
  TuneMission,
} from "@/content/workshop-schema";
import type { Cell } from "@/lib/games/workshop/share";

const constant = (name: string, value: number | undefined, unit: string) =>
  value === undefined ? [] : [`const ${name} = ${String(value)}; // ${unit}`];

export function hoodOfTune(mission: TuneMission, settings: Settings): string {
  const s = { ...mission.starter, ...settings };
  switch (mission.id) {
    case "workshop-gravity":
      return [
        ...constant("GRAVITY", s.gravity, "m/s²"),
        ...constant("JUMP", s.jump, "m/s"),
        "",
        "function update(body, keys, dt) {",
        "  if (keys.jump && body.onGround) body.vy = JUMP;",
        "  body.vy -= GRAVITY * dt;",
        "  body.x += body.vx * dt;",
        "  body.y += body.vy * dt;",
        "}",
      ].join("\n");
    case "workshop-friction":
      return [
        ...constant("GRIP", s.grip, "0 … 1"),
        ...constant("RUN", s.speed, "m/s"),
        "",
        "function update(body, keys, dt) {",
        "  if (keys.right) body.vx = RUN;",
        "  else body.vx = Math.max(0, body.vx - GRIP * 9.8 * dt);",
        "  body.x += body.vx * dt;",
        "}",
      ].join("\n");
    case "workshop-mass":
      return [
        ...constant("MASS", s.mass, "kg"),
        ...constant("FORCE", s.force, "N"),
        "",
        "// a = F / m",
        "const acceleration = FORCE / MASS - 0.3 * 9.8;",
        "",
        "function push(crate, dt) {",
        "  crate.vx += acceleration * dt;",
        "  crate.x += crate.vx * dt;",
        "}",
      ].join("\n");
    case "workshop-feel":
      return [
        `const COYOTE = ${String((s.coyote ?? 0) / 1000)}; // s`,
        `const BUFFER = ${String((s.buffer ?? 0) / 1000)}; // s`,
        "",
        "function update(body, keys, now) {",
        "  if (body.onGround) body.leftGroundAt = now;",
        "  if (keys.jumpPressed) body.pressedAt = now;",
        "",
        "  const canJump = now - body.leftGroundAt <= COYOTE;",
        "  const wantsJump = now - body.pressedAt <= BUFFER;",
        "  if (canJump && wantsJump) body.vy = JUMP;",
        "}",
      ].join("\n");
    case "workshop-difficulty":
      return [
        `const gaps = [${[s.gap1, s.gap2, s.gap3, s.gap4].map(String).join(", ")}]; // m`,
        ...constant("enemySpeed", s.enemySpeed, "m/s"),
        ...constant("checkpoints", s.checkpoints, "0 … 3"),
        "",
        "const level = gaps.map((gap, index) => ({",
        "  gap,",
        "  enemy: { speed: enemySpeed },",
        "  checkpoint: index < checkpoints,",
        "}));",
      ].join("\n");
    default:
      return [
        `const camera = new PerspectiveCamera(${String(s.fov)}, aspect);`,
        `const offset = new Vector3(0, ${String(s.height)}, ${String(s.distance)});`,
        "",
        "function follow(hero) {",
        "  const target = hero.position.clone().add(offset);",
        `  camera.position.lerp(target, ${String(s.smoothing)});`,
        "}",
      ].join("\n");
  }
}

const calls: Readonly<Record<PipelineStage, string>> = {
  input: "readKeys(input);",
  update: "move(hero, input, STEP);",
  collide: "pushOutOfSolids(hero, level);",
  render: "renderer.render(scene, camera);",
};

export const hoodOfOrder = (order: readonly PipelineStage[]) =>
  ["function tick() {", ...order.map((stage) => `  ${calls[stage]}`), "}"].join("\n");

const pieceLine = ({ kind, column, row, turn }: Piece) =>
  `  { kind: "${kind}", column: ${String(column)}, row: ${String(row)}${
    turn === 0 ? "" : `, turn: ${String(turn)}`
  } },`;

export const hoodOfPieces = (pieces: readonly Piece[]) =>
  ["const pieces = [", ...pieces.map(pieceLine), "];", "", "pieces.forEach(place);"].join("\n");

export const hoodOfColliders = ({ colliders, pieces }: CollidersMission["starter"]) =>
  [
    "const colliders = [",
    ...colliders.map(
      ({ left, right, bottom, top }) =>
        `  { left: ${String(left)}, right: ${String(right)}, bottom: ${String(bottom)}, top: ${String(top)} },`,
    ),
    "];",
    "const platforms = [",
    ...pieces.map(pieceLine),
    "];",
  ].join("\n");

const cellText = (at: Cell | undefined) =>
  at === undefined ? "null" : `{ column: ${String(at.column)}, row: ${String(at.row)} }`;

export const hoodOfGame = (
  settings: Settings,
  pieces: readonly Piece[],
  start: Cell | undefined,
  flag: Cell | undefined,
) =>
  [
    `const rules = ${JSON.stringify(settings, null, 2).replace(/"(\w+)":/g, "$1:")};`,
    "",
    "const level = {",
    `  start: ${cellText(start)},`,
    `  flag: ${cellText(flag)},`,
    "  pieces: [",
    ...pieces.map((piece) => `  ${pieceLine(piece)}`),
    "  ],",
    "};",
    "",
    "play(level, rules);",
  ].join("\n");

// Where the learner writes the function itself: the part of the engine that calls it.
export function hoodOfEngine(fn: "jumpSpeedFor" | "move" | "update" | "frame"): string {
  switch (fn) {
    case "jumpSpeedFor":
      return [
        'import { jumpSpeedFor } from "./game";',
        "",
        "const GRAVITY = 9.8;",
        "",
        "function leap(hero, ledge) {",
        "  if (!hero.onGround) return;",
        "  hero.vy = jumpSpeedFor(ledge.height, GRAVITY);",
        "}",
      ].join("\n");
    case "frame":
      return [
        'import { frame } from "./game";',
        'import { Timer } from "three";',
        "",
        "const timer = new Timer();",
        "const state = { acc: 0, step: () => world.step(STEP) };",
        "",
        "renderer.setAnimationLoop((now) => {",
        "  timer.update(now);",
        "  frame(state, timer.getDelta());",
        "  renderer.render(scene, camera);",
        "});",
      ].join("\n");
    default:
      return [
        `import { ${fn} } from "./game";`,
        'import { Timer } from "three";',
        "",
        "const timer = new Timer();",
        "",
        "renderer.setAnimationLoop((now) => {",
        "  timer.update(now);",
        fn === "move"
          ? "  move(hero, timer.getDelta());"
          : "  update(hero, readKeys(), timer.getDelta());",
        "  pushOutOfSolids(hero, level);",
        "  heroMesh.position.set(hero.x, hero.y, 0);",
        "  renderer.render(scene, camera);",
        "});",
      ].join("\n");
  }
}

// The learner's `fragment` as the portal's own shader would be written: the same sum, on the
// graphics card, for every pixel at once.
export const hoodOfShader = (light: number) =>
  [
    'import { DirectionalLight, ShaderMaterial } from "three";',
    "",
    "const portal = new ShaderMaterial({",
    "  uniforms: { t: { value: 0 } },",
    "  vertexShader: `",
    "    varying vec2 at;",
    "    void main() {",
    "      at = uv;",
    "      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);",
    "    }`,",
    "  fragmentShader: `",
    "    uniform float t;",
    "    varying vec2 at;",
    "    void main() {",
    "      gl_FragColor = vec4(fragment(at.x, at.y, t), 1.0);",
    "    }`,",
    "});",
    "",
    `const sun = new DirectionalLight("white", ${String(light)});`,
  ].join("\n");
