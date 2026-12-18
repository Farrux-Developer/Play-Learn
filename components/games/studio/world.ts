import type { Creature } from "@/lib/games/studio";

type Point = [number, number, number];
type V2 = [number, number];
export type Frame = {
  forest: boolean;
  step: number;
  complete: boolean;
  specimen: Creature;
  tint: string;
  angle: number;
  direction: number;
  flight?: { from: number[]; to: number[] };
  previous?: Creature;
};
const { sin, cos, PI } = Math;
const tau = PI * 2;
const arc = (n: number, r: number, phase = 0): V2[] =>
  Array.from({ length: n }, (_, i) => [
    cos((i * tau) / n + phase) * r,
    sin((i * tau) / n + phase) * r,
  ]);

// Orthographic projection. Each solid is made of horizontal rings: triangles,
// boxes, tapered roofs and low-poly round bodies share the same mesh builder.
function painter(ctx: CanvasRenderingContext2D, w: number, h: number, angle: number) {
  const scale = Math.min(w / 590, h / 385);
  const s = sin(angle),
    c = cos(angle);
  const depth = (x: number, z: number) => s * x + c * z;
  const project = ([x, y, z]: Point): V2 => [
    w / 2 + scale * (x * c - z * s),
    h * 0.6 + scale * (depth(x, z) * 0.42 - y * 0.907),
  ];
  function path(points: V2[], color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();
  }
  function dot(x: number, y: number, r: number, color: string) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fill();
  }
  function glow(x: number, y: number, r: number, color: string) {
    const light = ctx.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, color.slice(0, 7) + "00");
    ctx.fillStyle = light;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function solid(
    x: number,
    y: number,
    z: number,
    r: number,
    top: number,
    height: number,
    color: string,
    edges = 10,
    phase = 0,
  ) {
    const ring = arc(edges, 1, phase);
    const lower = ring.map(([a, b]) => project([x + r * a, y, z + r * b]));
    const upper = ring.map(([a, b]) => project([x + top * a, y + height, z + top * b]));
    for (let i = 0; i < edges; i++) {
      const j = (i + 1) % edges;
      if (lower[j][0] >= lower[i][0]) continue;
      const face = [lower[i], lower[j], upper[j], upper[i]];
      path(face, color);
      const shade = 0.23 + 0.2 * cos(((i + 0.5) * tau) / edges + phase + angle);
      path(face, "rgba(12,12,53," + String(shade) + ")");
    }
    if (top) path(upper, color);
  }
  function ring(x: number, y: number, z: number, r: number, color: string, width = 2) {
    ctx.beginPath();
    ctx.ellipse(...project([x, y, z]), r * scale, r * scale * 0.42, 0, 0, tau);
    ctx.lineWidth = width * scale;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  return { ctx, scale, depth, project, dot, glow, path, solid, ring, w, h };
}
type Painter = ReturnType<typeof painter>;

// The expensive scenery is cached in a single backing canvas until the
// camera or a level changes. Only the character, particles and lights move.
function terrain(p: Painter, frame: Frame) {
  const { ctx, w, h, dot, glow, solid, ring, path, project, scale, depth } = p;
  const { forest, step, tint } = frame;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  const palette = forest
    ? ["#082e49", "#168690", "#aae9b7", "#115165", "#08253e"]
    : ["#211454", "#7549c4", "#ff9995", "#814fae", "#242665"];
  palette.forEach((color, i) => {
    sky.addColorStop(i / 4, color);
  });
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const moonX = w * 0.73,
    moonY = h * 0.25;
  glow(moonX, moonY, h * 0.45, forest ? "#b6ffca99" : "#ffbb8799");
  dot(moonX, moonY, h * 0.119, forest ? "#ceffdf" : "#ffeaca");
  for (let i = 0; i < 90; i++) {
    dot(
      (w * ((i * 37.45) % 100)) / 100,
      (h * ((i * i * 7.3) % 45)) / 100,
      0.55 + (i % 3) * 0.3,
      "#ffffff99",
    );
  }
  for (let level = 0; level < 3; level++) {
    const ink = (forest ? ["#389da1", "#267883", "#13505f"] : ["#a8619a", "#794990", "#44367d"])[
      level
    ];
    const n = forest ? 23 : 35;
    const unit = w / n;
    for (let i = -1; i <= n; i++) {
      const x = i * unit;
      const high =
        h *
        (0.47 +
          0.105 * level -
          0.15 * sin(i * 52 + level * 20) ** 2 -
          0.09 * cos((6 * i) / n) ** 2);
      if (forest) {
        path(
          [
            [x - unit * 2, h],
            [x - unit * 0.8, high + 45],
            [x, high - 42],
            [x + unit, high + 45],
            [x + unit * 2, h],
          ],
          ink,
        );
      } else {
        ctx.fillStyle = ink;
        ctx.fillRect(x, high, unit + 1, h);
        ctx.fillRect(x + unit * 0.32, high - 12, unit * 0.5, 15);
        if (i % 3 === 0) ctx.fillRect(x + unit * 0.55, high - 35, 1.5, 40);
        ctx.fillStyle = "#ffe9c45c";
        for (let j = 1; j < 9; j++) ctx.fillRect(x + unit * 0.24, high + j * 9, unit * 0.38, 2);
      }
    }
  }
  const haze = ctx.createLinearGradient(0, 0.45 * h, 0, h);
  haze.addColorStop(0, "#14244a00");
  haze.addColorStop(1, forest ? "#062439" : "#191a56");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, w, h);
  // Floating island and the glowing seam under the turf.
  solid(0, -107, 0, 96, 213, 71, forest ? "#28576b" : "#514597", 12);
  solid(0, -36, 0, 213, 215, 8, forest ? "#5effd4" : tint, 12);
  solid(0, -28, 0, 215, 233, 27, forest ? "#276465" : "#473c82", 12);
  solid(0, -1, 0, 233, 229, 9, forest ? "#4fc89c" : "#7874cb", 12);
  const pieces: { d: number; draw: () => void }[] = [];
  for (let i = 0; i < 24; i++) {
    const a = (i * tau) / 24;
    const x = cos(a) * (175 + (i % 3) * 17),
      z = sin(a) * (175 + (i % 3) * 17);
    const high = depth(x, z) < 48 && Math.abs(project([x, 0, z])[0] - w / 2) > 71 * scale;
    pieces.push({
      d: depth(x, z),
      draw: () => {
        if (forest) {
          const size = high ? 72 + ((i * 51) % 92) : 16 + ((i * 7) % 19);
          if (i % 4 === 1) {
            solid(x, 8, z, 7, 5, size * 0.42, "#fce9fb");
            solid(x, 8 + size * 0.42, z, 23, 19, 8, "#ff85ca");
            solid(x, 16 + size * 0.42, z, 19, 8, 12, "#ffaddc");
            dot(...project([x, 23 + size * 0.42, z + 14]), 3 * scale, "#fffad4");
          } else {
            solid(x, 8, z, 8, 5, size * 0.5, "#613867", 7);
            for (let j = 0; j < 3; j++)
              solid(
                x,
                8 + size * (0.24 + j * 0.21),
                z,
                Math.min(40, size * 0.44) * (1 - j * 0.16),
                0,
                size * 0.49,
                ["#148575", "#16b888", "#52e9ab"][j],
                7,
                i,
              );
          }
        } else {
          const size = high ? 47 + ((i * 53) % 105) : 9 + ((i * 13) % 17);
          const color = ["#4542a7", "#314a91", "#7041a2"][i % 3];
          function tower(y: number, r: number, height: number, col: string) {
            solid(x, y + 8, z, r, r, height, col, 4, PI / 4);
          }
          tower(0, 26, size, color);
          for (let j = 8; j < size - 6; j += 13)
            tower(j, 26.7, 4, (i + j) % 6 <= step ? tint : "#9d93fa");
          tower(size, 27, 4, "#b0bafd");
          tower(size + 4, 18, 6, color);
          if (high && i % 2 === 0) {
            tower(size + 10, 2, 23, "#fcf5ff");
            dot(...project([x, 42 + size, z]), 2.6 * scale, "#ffce7a");
          }
        }
      },
    });
  }
  pieces.sort((a, b) => a.d - b.d);
  pieces.forEach((piece) => {
    piece.draw();
  });
  for (let i = 0; i < 6; i++) {
    const a = (PI * (i + 0.5)) / 6;
    solid(
      116 * cos(a),
      8,
      116 * sin(a),
      7,
      6,
      7,
      i < step ? (forest ? "#ffff8a" : tint) : "#524977",
      6,
    );
  }
  solid(0, 8, 0, 100, 94, 12, forest ? "#286777" : "#37347a", 24);
  solid(0, 20, 0, 94, 94, 5, forest ? "#7cffe7" : tint, 24);
  solid(0, 25, 0, 94, 86, 12, forest ? "#214765" : "#212850", 24);
  ring(0, 38, 0, 77, forest ? "#6dffcb" : tint, 3);
  ring(0, 38, 0, 62, "#b7deff", 1);
}

function animate(p: Painter, f: Frame, t: number, age: number) {
  const { dot, glow, solid, ring, w, h, scale, project, path } = p;
  const { forest, complete, tint, step } = f;
  const beam = forest ? "#84ffcb" : tint;
  const jump = age < 0.8 ? sin((age * PI) / 0.8) : 0;
  const leaving = f.previous && age < 0.38;
  const specimen = leaving && f.previous ? f.previous : f.specimen;
  const x = leaving ? f.direction * Math.pow(age / 0.38, 2) * 420 : 0;
  const y = 63 + 4 * sin(2.8 * t) + jump * 27;
  glow(...project([0, 60, 0]), scale * 112, beam + "65");
  for (let i = 0; i < 3; i++) ring(0, 38 + ((t * 24 + i * 13) % 39), 0, 50 - i * 3, beam + "88");
  if (forest) {
    const hue = String(specimen.hue);
    const body = "hsl(" + hue + " 91% 66%)";
    const pale = "hsl(" + hue + " 98% 83%)";
    const ears = specimen.ears;
    const turn = f.angle * 0.65 + sin(t * 1.6) * 0.13;
    const local = (a: number, b: number): V2 => [
      x + a * cos(turn) - b * sin(turn),
      a * sin(turn) + b * cos(turn),
    ];
    for (const sign of [-1, 1]) {
      const [u, v] = local(29 * sign, -3);
      solid(u, y + 64, v, 18, ears < 0.5 ? 12 : 6, 14 + ears * 42, pale, 8);
      const [tx, ty] = project([u, y + 76 + ears * 42, v]);
      const [bx, by] = project([u, y + 73, v + 13]);
      path(
        [
          [bx - 9 * scale, by],
          [tx, ty - 2 * scale],
          [bx + 9 * scale, by],
        ],
        "#ff9daf",
      );
      solid(u, y + 78 + ears * 42, v, ears < 0.5 ? 12 : 6, 0, 6, pale, 8);
    }
    solid(x, y, 0, 32, 52, 20, body, 14);
    solid(x, y + 20, 0, 52, 47, 40, body, 14);
    solid(x, y + 60, 0, 47, 31, 16, pale, 14);
    for (const sign of [-1, 1]) {
      const [u, v] = local(19 * sign, 47);
      const [a, b] = project([u, y + 43, v]);
      dot(a, b, 9 * scale, "#121536");
      dot(a + 2 * scale, b - 3 * scale, 3.5 * scale, "#ffffff");
      dot(a + sign * 8 * scale, b + 12 * scale, 4.5 * scale, "#ff8fa9");
      const [dx, dz] = local(53 * sign, 1);
      solid(dx, y + 6 + 6 * sin(t * 4), dz, 9, 11, 20, pale, 8);
    }
    const [mx, mz] = local(0, 51);
    const [a, b] = project([mx, y + 30, mz]);
    path(
      [
        [a - 6 * scale, b],
        [a + 6 * scale, b],
        [a, b + 6 * scale],
      ],
      "#35224a",
    );
  } else {
    const base = y - 8 + (complete ? Math.min(490, age * age * 250) : 0);
    p.ctx.save();
    if (f.flight) {
      const { from, to } = f.flight;
      const progress = 1 - (1 - Math.min(1, age * 2.4)) ** 3;
      const dx = from[0] + (to[0] - from[0]) * progress;
      const dy = from[1] + (to[1] - from[1]) * progress;
      p.ctx.translate(w * dx * 0.01, h * dy * 0.01 - 32 * sin(PI * progress));
      p.ctx.rotate((to[0] - from[0]) * 0.018 * sin(PI * progress));
      const size = step === 7 ? 1 - 0.46 * progress : 0.54;
      p.ctx.scale(size, size);
      p.ctx.translate(-w / 2, -h * 0.34);
    }
    if (complete || step >= 5) {
      solid(0, base - 52 - sin(t * 22) * 9, 0, 1, 16, 52 + sin(t * 22) * 9, "#ff9437");
      glow(...project([0, base - 9, 0]), 54 * scale, "#ffca58ee");
    }
    solid(0, base, 0, 22, 28, 19, "#454468");
    for (const side of [-1, 1]) {
      const dx = side * 30 * cos(f.angle),
        dz = side * 30 * sin(f.angle);
      solid(dx, base - 8, dz, 16, 5, 49, tint, 5);
    }
    solid(0, base + 14, 0, 26, 34, 26, "#bdcdf5");
    solid(0, base + 40, 0, 34, 32, 45, "#f6f7ff");
    solid(0, base + 85, 0, 32, 25, 16, "#dee8ff");
    solid(0, base + 101, 0, 25, 4, 42, tint);
    const [a, b] = project([0, base + 68, 33]);
    dot(a, b, 17 * scale, "#303467");
    dot(a, b, 12 * scale, "#41c7ff");
    dot(a - 4 * scale, b - 4 * scale, 4.5 * scale, "#ffffff");
    p.ctx.restore();
  }
  for (let i = 0; i < (complete ? 76 : 25); i++) {
    const a = (((i * 37.41) % 100) * w) / 100;
    const b = h - ((t * (12 + (i % 8)) + i * i * 23) % h);
    dot(
      a + 12 * sin(t + i),
      b,
      (1.5 + sin(t * 2 + i)) * (complete ? 2 : 1),
      i % 2 === 0 ? "#fff4ba" : beam,
    );
  }
  if (complete) {
    for (let i = 0; i < 5; i++) {
      const phase = (t * 0.63 + i * 0.37) % 1;
      const a = w * (0.17 + i * 0.16),
        b = h * (0.25 + (i % 3) * 0.14);
      for (const [dx, dy] of arc(14, phase * 76 * scale))
        dot(a + dx, b + dy, scale * 4 * (1 - phase), i % 2 === 0 ? "#fff1ab" : beam);
    }
  }
}

export function mountWorld(canvas: HTMLCanvasElement, read: () => Frame) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const layer = document.createElement("canvas");
  const still = layer.getContext("2d");
  if (!still) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true,
    raf = 0,
    last = 0,
    changed = 0,
    start = 0,
    key = "",
    turn = 0;
  const draw = (time: number) => {
    if (!visible || document.hidden) return;
    if (!motion.matches) raf = requestAnimationFrame(draw);
    if (time - last < 32 && time > 0 && !motion.matches) return;
    last = time;
    const frame = read();
    if (frame.step !== changed) {
      changed = frame.step;
      start = time;
    }
    const ratio = Math.min(1.75, devicePixelRatio);
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const id = [w, h, ratio, frame.angle, frame.step, frame.tint].join("-");
    if (key !== id) {
      key = id;
      turn = frame.angle;
      canvas.width = layer.width = Math.round(w * ratio);
      canvas.height = layer.height = Math.round(h * ratio);
      still.setTransform(ratio, 0, 0, ratio, 0, 0);
      terrain(painter(still, w, h, turn), frame);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.drawImage(layer, 0, 0, w, h);
    animate(
      painter(ctx, w, h, turn),
      frame,
      motion.matches ? 0 : time / 1000,
      motion.matches ? 2 : (time - start) / 1000,
    );
  };
  function wake() {
    cancelAnimationFrame(raf);
    last = 0;
    raf = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(wake);
  resize.observe(canvas);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  observer.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  motion.addEventListener("change", wake);
  wake();
  return {
    wake,
    dispose() {
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", wake);
      motion.removeEventListener("change", wake);
    },
  };
}
