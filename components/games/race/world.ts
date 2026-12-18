import {
  BoxGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  ConeGeometry,
  DodecahedronGeometry,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  OctahedronGeometry,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
  type BufferGeometry,
  type Object3D,
} from "three";
import { fork, hasMagnet, gem, laneWidth, length, rail, type Race } from "@/lib/games/race";

const palettes = {
  web: ["#ffcea1", "#d06557", "#ff9852", "#ffe3ae", "#21d5c3"],
  ai: ["#adede1", "#357269", "#209379", "#83d854", "#ffcb47"],
  backend: ["#a5dbff", "#24457b", "#4a84bd", "#84c6ea", "#ffc346"],
  "game-dev": ["#c4aaf4", "#4b387b", "#8964bd", "#f0a9da", "#21ecff"],
};
const dark = "#152547";
const milk = "#fff6df";
const red = "#ff4e56";
const gold = "#ffe454";

// All objects are pooled for one run. Advance the scenery past the avatar so
// world coordinates stay small and a retry never needs to rebuild the scene.
export function buildTrack(canvas: HTMLCanvasElement, island: Race["island"], labels: string[]) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "low-power",
  });
  const [sky, rock, roof, wall, accent] = palettes[island];
  const scene = new Scene();
  scene.background = new Color(sky);
  scene.fog = new Fog(sky, 23, 58);
  const camera = new PerspectiveCamera(48, 1, 0.1, 100);
  const sun = new DirectionalLight("#fff2cf", 2.3);
  sun.position.set(-7, 12, 4);
  scene.add(sun, new HemisphereLight("#fffcfa", "#dedcff", 1.7));
  const cube = new BoxGeometry();
  const cone = new ConeGeometry(0.68, 1, 7);
  const stone = new DodecahedronGeometry(0.58);
  const crystal = new OctahedronGeometry(0.65);
  const disc = new CircleGeometry(1, 24);
  const plane = new PlaneGeometry();
  const materials = new Map<string, MeshLambertMaterial | MeshBasicMaterial>();
  const textures: CanvasTexture[] = [];
  function part(
    parent: Object3D,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    shape: BufferGeometry = cube,
    lit = true,
  ) {
    const key = color + String(lit);
    let mat = materials.get(key);
    if (!mat) {
      mat = lit
        ? new MeshLambertMaterial({ color, flatShading: true })
        : new MeshBasicMaterial({ color });
      materials.set(key, mat);
    }
    const mesh = new Mesh(shape, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  const group = (parent: Object3D, x = 0, y = 0, z = 0) => {
    const g = new Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  };
  const floor = group(scene);
  part(floor, rock, 0, -0.62, -19, 10, 1, 56);
  for (const side of [-1, 1]) {
    part(floor, milk, side * 4.74, 0.03, -19, 0.34, 0.23, 56);
    part(floor, accent, side * 4.74, 0.17, -19, 0.19, 0.06, 56, cube, false);
    part(floor, milk, side * 1.5, 0, -19, 0.075, 0.02, 56);
  }
  for (const x of [-3, 0, 3])
    part(floor, x === 0 ? "#465976" : "#384963", x, -0.1, -19, 2.97, 0.19, 56);
  const markers = Array.from({ length: 14 }, (_, i) => {
    const g = group(scene);
    for (const s of [-1, 1]) {
      part(g, accent, 4.43 * s, 0.01, 0, 0.09, 0.035, 2.4, cube, false);
      part(g, "#87a0bc", 1.5 * s, 0.018, 0, 0.13, 0.035, 1.2);
      if (i % 2 === 0) {
        part(g, rock, s * 4.76, 0.47, 0, 0.32, 1, 0.32);
        part(g, gold, s * 4.76, 1, 0, 0.36, 0.16, 0.36, cube, false);
      }
    }
    return g;
  });
  // Distinctive landmarks on both sides of each course.
  const islands = Array.from({ length: 16 }, (_, i) => {
    const s = i % 2 === 0 ? -1 : 1;
    const g = group(scene, s * (7.9 + ((i * 7) % 3)), 0);
    const h = 2 + ((i * 11) % 5) * 0.7;
    part(g, rock, 0, -2.25, 0, 4.6, 4, 5, stone);
    part(g, island === "ai" ? "#85ce67" : wall, 0, -0.55, 0, 4.3, 1.4, 4.8, stone);
    if (island === "ai") {
      for (const j of [-1, 1]) {
        part(g, "#765345", j, h * 0.33, 0, 0.39, h * 0.83, 0.4);
        part(g, j === 1 ? roof : wall, j, h * 0.75, 0, 2.65, h * 0.82, 2.5, stone);
        part(g, j === 1 ? "#69cc84" : "#bfe25a", j, h, 0, 1.8, 2.5, 2, cone);
        part(g, red, j - 0.3 * s, h * 0.74, 1, 0.5, 0.5, 0.5, stone);
      }
    } else if (island === "game-dev") {
      for (const j of [-1, 0, 1]) {
        const peak = part(
          g,
          j === 0 ? accent : roof,
          j * 0.94,
          h * 0.32,
          0,
          1.6,
          h * (j === 0 ? 1.7 : 1.2),
          1.4,
          crystal,
        );
        peak.rotation.z = -j * 0.28;
      }
      part(g, milk, 0, h * 1.1, 0, 0.96, 0.96, 0.96, crystal);
    } else if (island === "backend") {
      for (let j = 0; j < 3; j++) {
        part(g, j === 1 ? roof : rock, 0, j * 1.45 + 0.64, 0, 3.3, 1.36, 2.6);
        part(g, j === 1 ? gold : accent, 0, j * 1.45 + 0.72, 1.34, 2.75, 0.21, 0.1, cube, false);
        part(g, milk, -s * 1.68, j * 1.45 + 0.72, 0, 0.12, 0.26, 1.7);
      }
      part(g, accent, 0, 4.9, 0, 0.21, 1.6, 0.21);
      part(g, red, 0, 5.8, 0, 0.6, 0.6, 0.6, stone);
    } else {
      part(g, i % 3 === 0 ? milk : wall, 0, h * 0.5, 0, 2.8, h, 2.7);
      part(g, roof, 0, h + 0.65, 0, 3.9, 1.65, 3.9, cone).rotation.y = 0.4;
      for (const j of [-0.73, 0.73]) {
        part(g, rock, j, h * 0.62, 1.38, 0.67, 0.98, 0.12);
        part(g, gold, j, h * 0.62, 1.47, 0.48, 0.74, 0.07, cube, false);
      }
      part(g, accent, -s * 1.46, h * 0.47, 0, 0.18, h * 0.63, 1.28);
    }
    return g;
  });
  for (let i = 0; i < 16; i++) {
    const x = (i % 2 === 0 ? -1 : 1) * (8 + ((i * 9) % 17));
    part(scene, roof, x, -3, -36 + (i % 4) * 4, 13, 13 + ((i * 7) % 20), 12, cone);
    part(scene, milk, x * 0.75, 6 + ((i * 13) % 6), -24 - (i % 5), 8, 1.7, 3, stone);
  }
  const gates = group(scene);
  const signs = labels.map((label) => {
    const sheet = document.createElement("canvas");
    sheet.width = 512;
    sheet.height = 200;
    const ctx = sheet.getContext("2d");
    if (ctx) {
      ctx.fillStyle = dark;
      ctx.fillRect(0, 0, 512, 200);
      ctx.fillStyle = "white";
      ctx.font = island === "ai" ? "bold 178px sans-serif" : "bold 118px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 256, 105, 480);
    }
    const map = new CanvasTexture(sheet);
    map.colorSpace = SRGBColorSpace;
    textures.push(map);
    const material = new MeshBasicMaterial({ map });
    materials.set("sign" + label, material);
    return material;
  });
  const portals = [-1, 0, 1].map((i) => {
    const g = group(gates, i * laneWidth);
    for (const s of [-1, 1]) {
      part(g, dark, s * 1.35, 1.58, 0, 0.19, 3.16, 0.32);
      part(g, accent, s * 1.35, 1.58, 0.2, 0.09, 3.16, 0.06, cube, false);
    }
    part(g, accent, 0, 3.4, 0, 2.96, 1.22, 0.42);
    const sign = new Mesh(plane, signs[i + 1]);
    sign.position.set(0, 3.41, 0.23);
    sign.scale.set(2.81, 1.1, 1);
    g.add(sign);
    return sign;
  });
  const hurdle = group(scene);
  part(hurdle, red, 0, 0.4, 0, 8.98, 0.8, 0.42, cube, false);
  for (let i = -5; i <= 5; i++)
    part(hurdle, milk, i * 0.79, 0.4, 0.23, 0.34, 0.71, 0.02).rotation.z = -0.4;
  const prize = part(scene, gold, 0, 2, 0, 1.15, 1.56, 1.15, crystal);
  const hero = group(scene);
  const body = group(hero);
  const shadow = part(scene, "#23314d", 0, 0.025, 0, 0.76, 0.48, 1, disc, false);
  shadow.rotation.x = -Math.PI / 2;
  part(body, milk, 0, 0.94, 0, 0.9, 0.75, 0.56);
  part(body, roof, 0, 1, 0.32, 0.67, 0.47, 0.24);
  part(body, accent, 0, 1, 0.45, 0.41, 0.14, 0.07, cube, false);
  part(body, milk, 0, 1.66, 0, 1.25, 0.85, 0.87);
  part(body, dark, 0, 1.69, 0.46, 1.1, 0.55, 0.12);
  part(body, dark, 0, 2.23, 0, 0.08, 0.35, 0.08);
  part(body, gold, 0, 2.45, 0, 0.36, 0.36, 0.36, stone);
  const limbs = [-1, 1].map((s) => {
    part(body, accent, s * 0.23, 1.71, 0.54, 0.11, 0.25, 0.1, cube, false);
    part(body, roof, s * 0.67, 1.64, 0, 0.18, 0.41, 0.52);
    const leg = group(hero, s * 0.24, 0.71);
    part(leg, dark, 0, -0.28, 0, 0.25, 0.46, 0.27);
    part(leg, milk, 0, -0.55, -0.08, 0.34, 0.27, 0.54);
    const arm = group(body, s * 0.58, 1.23);
    part(arm, roof, 0, -0.29, 0, 0.24, 0.59, 0.31);
    part(arm, milk, 0, -0.6, 0, 0.3, 0.23, 0.33);
    return { arm, leg, s };
  });
  const wings = group(body, 0, 1.05, -0.21);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const feather = part(
        wings,
        j === 0 ? gold : accent,
        s * (0.99 - j * 0.08),
        0.3 - j * 0.28,
        0,
        1.43 - j * 0.15,
        0.33,
        0.22,
        crystal,
        false,
      );
      feather.rotation.z = s * 0.48;
    }
  }
  const sparks = Array.from({ length: 20 }, (_, i) =>
    part(scene, i % 2 === 0 ? gold : accent, 0, 0, 0, 0.17, 0.17, 0.17, crystal, false),
  );
  let w = 0,
    h = 0;
  function render(r: Race) {
    if (w !== canvas.clientWidth || h !== canvas.clientHeight) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(1.6, window.devicePixelRatio));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const f = fork(r);
    const at = r.step * length + r.distance;
    const t = r.time;
    markers.forEach((g, i) => {
      g.position.z = 7 - i * 4 + (at % 4);
    });
    islands.forEach((g, i) => {
      g.position.z = 9 - ((i * 4 - (at % 64) + 64) % 64);
      g.position.y = 0.17 * Math.sin(t + i);
    });
    gates.position.z = r.distance - length;
    gates.visible = r.phase !== "won";
    portals.forEach((sign, i) => {
      sign.material = signs[f.order[i]];
    });
    hurdle.visible = f.hurdle && r.phase !== "won";
    hurdle.position.z = r.distance - rail;
    prize.visible = !r.grabbed && r.phase !== "won";
    wings.visible = hasMagnet(r);
    wings.rotation.y = 0.12 * Math.sin(t * 8);
    const pull =
      hasMagnet(r) && r.height > 0.1 ? Math.max(0, 1 - Math.abs(r.distance - gem) / 5) : 0;
    prize.position.set(
      (f.gemLane - 1) * laneWidth * (1 - pull) + r.x * pull,
      2.1 + 0.16 * Math.sin(t * 4),
      r.distance - gem,
    );
    prize.rotation.y = t * 4;
    shadow.position.x = r.x;
    shadow.scale.set(0.76 - r.height * 0.12, 0.48 - r.height * 0.07, 1);
    hero.position.set(r.x, r.height, 0);
    const stride = r.phase === "ready" ? 0 : Math.sin(t * 14);
    body.position.y = 0.08 * Math.abs(stride);
    body.rotation.z = -0.016 * r.vx;
    for (const { leg, arm, s } of limbs) {
      leg.rotation.x = r.height > 0.1 ? s * 0.72 : stride * s * 0.77;
      arm.rotation.x = -leg.rotation.x;
      arm.rotation.z = s * (0.18 + Math.min(1, r.height * 0.67));
    }
    const burst = 1 - r.flash;
    sparks.forEach((p, i) => {
      p.visible = r.flash > 0 && r.signal !== "miss";
      p.position.set(
        r.x + Math.cos(i * 4) * burst * 4,
        1 + burst * (6 + (i % 5)) - 9 * burst * burst,
        Math.sin(i * 4) * burst * 3,
      );
    });
    const back = Math.max(7, 10 / camera.aspect);
    camera.position.set(r.x * 0.34, 4.35 + back * 0.12 + r.height * 0.22, back);
    camera.lookAt(r.x * 0.24, 1, -5.2);
    renderer.render(scene, camera);
  }
  return {
    render,
    dispose() {
      for (const geometry of [cube, cone, stone, disc, plane, crystal]) geometry.dispose();
      for (const material of materials.values()) material.dispose();
      for (const texture of textures) texture.dispose();
      renderer.dispose();
    },
  };
}
