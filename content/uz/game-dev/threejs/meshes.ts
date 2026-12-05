import type { Lesson } from "@/content/schema";

const cubeCode = `function createCube(size, color) {
  const geometry = new THREE.BoxGeometry(size, size, size);
  const material = new THREE.MeshStandardMaterial({ color });

  return new THREE.Mesh(geometry, material);
}
`;

export const meshes: Lesson = {
  id: "game-meshes",
  slug: "meshes",
  title: "Geometriyalar, materiallar va meshlar",
  summary:
    "3D dagi har qanday buyum nimalardan yigʻiladi: shakl, tashqi koʻrinish va ularning meshga birlashishi.",
  minutes: 45,
  tasks: [
    {
      id: "game-meshes-1",
      type: "code",
      language: "javascript",
      title: "Rangli kub",
      prompt: `Three.js da buyum — bu **mesh** (\`Mesh\`): u **geometriyani** (shaklni) va **materialni** (tashqi koʻrinishni) birlashtiradi.
\`createCube(size, color)\` funksiyasini yozing: u \`BoxGeometry\` geometriyali (qirrasi \`size\`; kub, yaʼni eni, boʻyi va chuqurligi \`size\` ga teng)
va \`color\` rangli (\`0xff0000\` koʻrinishidagi son) \`MeshStandardMaterial\` materialli mesh qaytaradi.`,
      hints: [
        "Geometriya: `new THREE.BoxGeometry(size, size, size)`; uchta son — eni, boʻyi va chuqurligi.",
        "Material: `new THREE.MeshStandardMaterial({ color })`. Mesh: `new THREE.Mesh(geometry, material)`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createCube(size, color) {\n  // Meshni qaytaring\n}\n',
      solution: `import * as THREE from "three";

${cubeCode}`,
      tests: [
        {
          name: "Mesh qaytaradi",
          code: "expect(createCube(2, 0xff0000)).toBeInstanceOf(THREE.Mesh);",
        },
        {
          name: "Geometriya — kerakli oʻlchamdagi kub",
          code: "const cube = createCube(3, 0x00ff00); expect(cube.geometry).toBeInstanceOf(THREE.BoxGeometry); expect([cube.geometry.parameters.width, cube.geometry.parameters.height, cube.geometry.parameters.depth]).toEqual([3, 3, 3]);",
        },
        {
          name: "Material — kerakli rangdagi standart material",
          code: "const cube = createCube(1, 0x336699); expect(cube.material).toBeInstanceOf(THREE.MeshStandardMaterial); expect(cube.material.color.getHex()).toBe(0x336699);",
        },
      ],
    },
    {
      id: "game-meshes-2",
      type: "code",
      language: "javascript",
      title: "Silliq shar",
      prompt: `Endi shar. \`createBall(radius, color)\` funksiyasini yozing: radiusi \`radius\` boʻlgan, **eni boʻyicha 32 va boʻyi boʻyicha 16 segmentli** \`SphereGeometry\` geometriyali
(segmentlar qancha koʻp boʻlsa, shar shuncha dumaloq va uchburchaklar shuncha koʻp) hamda \`color\` rangli \`MeshStandardMaterial\` materialli mesh.`,
      hints: [
        "`new THREE.SphereGeometry(radius, widthSegments, heightSegments)`: segmentlar — ikkinchi va uchinchi argumentlar.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createBall(radius, color) {\n  // Meshni qaytaring\n}\n',
      solution: `import * as THREE from "three";

function createBall(radius, color) {
  const geometry = new THREE.SphereGeometry(radius, 32, 16);
  const material = new THREE.MeshStandardMaterial({ color });

  return new THREE.Mesh(geometry, material);
}
`,
      tests: [
        {
          name: "Geometriya — kerakli radiusli sfera",
          code: "const ball = createBall(2.5, 0xffffff); expect(ball.geometry).toBeInstanceOf(THREE.SphereGeometry); expect(ball.geometry.parameters.radius).toBe(2.5);",
        },
        {
          name: "Segmentlar: eni boʻyicha 32 va boʻyi boʻyicha 16",
          code: "const ball = createBall(1, 0xffffff); expect(ball.geometry.parameters.widthSegments).toBe(32); expect(ball.geometry.parameters.heightSegments).toBe(16);",
        },
        {
          name: "Material rangi",
          code: "expect(createBall(1, 0xf59e0b).material.color.getHex()).toBe(0xf59e0b);",
        },
      ],
    },
    {
      id: "game-meshes-3",
      type: "code",
      language: "javascript",
      title: "Kublar qatori",
      prompt: `\`createCube\` funksiyasi allaqachon yozilgan. \`fillScene(scene, count)\` funksiyasini yozing: qirrasi 1 boʻlgan \`count\` ta kub yarating (rangi ixtiyoriy) va ularni
\`scene\` sahnasiga \`scene.add(...)\` orqali X oʻqi boʻylab qator qilib qoʻshing: birinchisi \`x = 0\` nuqtada, har bir keyingisi 2 birlik oʻngroqda.
Funksiya yaratilgan meshlar massivini oʻsha tartibda qaytaradi.`,
      hints: [
        "0 dan `count - 1` gacha siklda: kub yarating, `cube.position.x = i * 2` ni bering, uni sahnaga va massivga qoʻshing.",
      ],
      starter: `import * as THREE from "three";

${cubeCode}
function fillScene(scene, count) {
  // Meshlar massivini qaytaring
}
`,
      solution: `import * as THREE from "three";

${cubeCode}
function fillScene(scene, count) {
  const cubes = [];
  for (let i = 0; i < count; i++) {
    const cube = createCube(1, 0x2563eb);
    cube.position.x = i * 2;
    scene.add(cube);
    cubes.push(cube);
  }

  return cubes;
}
`,
      tests: [
        {
          name: "Sahnada barcha kublar paydo boʻladi",
          code: "const scene = new THREE.Scene(); fillScene(scene, 4); expect(scene.children).toHaveLength(4);",
        },
        {
          name: "Kublar ikki birlik oraliq bilan yonma-yon turadi",
          code: "const scene = new THREE.Scene(); const cubes = fillScene(scene, 3); expect(cubes.map((cube) => cube.position.x)).toEqual([0, 2, 4]);",
        },
        {
          name: "Sahnada yotgan meshlarning oʻzi qaytariladi",
          code: "const scene = new THREE.Scene(); const cubes = fillScene(scene, 2); expect(scene.children).toEqual(cubes); expect(cubes[0]).toBeInstanceOf(THREE.Mesh);",
        },
        {
          name: "Nol kub — boʻsh sahna",
          code: "const scene = new THREE.Scene(); expect(fillScene(scene, 0)).toEqual([]); expect(scene.children).toHaveLength(0);",
        },
      ],
    },
    {
      id: "game-meshes-4",
      type: "code",
      language: "javascript",
      title: "Ortimizdan yigʻishtiramiz",
      prompt: `Videoxotira cheksiz emas: yaratilgan va keraksiz boʻlib qolgan geometriya hamda materiallar oʻz-oʻzidan boʻshatilmaydi. \`removeMesh(scene, mesh)\` funksiyasini yozing:
meshni sahnadan olib tashlang (\`scene.remove\`) va uning resurslarini geometriya hamda materialning \`dispose()\` metodlari bilan boʻshating.`,
      hints: [
        "`scene.remove(mesh)` obyektni sahnadan olib tashlaydi, lekin u hali xotirani egallab turadi.",
        "Resurslarni boʻshatish: `mesh.geometry.dispose();` va `mesh.material.dispose();`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction removeMesh(scene, mesh) {\n  // Meshni olib tashlang va xotirani boʻshating\n}\n',
      solution: `import * as THREE from "three";

function removeMesh(scene, mesh) {
  scene.remove(mesh);
  mesh.geometry.dispose();
  mesh.material.dispose();
}
`,
      tests: [
        {
          name: "Mesh sahnadan olib tashlangan, resurslari esa boʻshatilgan",
          code: "const scene = new THREE.Scene(); const mesh = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); scene.add(mesh); let geometryFreed = false; let materialFreed = false; mesh.geometry.addEventListener('dispose', () => { geometryFreed = true; }); mesh.material.addEventListener('dispose', () => { materialFreed = true; }); removeMesh(scene, mesh); expect(scene.children).toHaveLength(0); expect(geometryFreed).toBe(true); expect(materialFreed).toBe(true);",
        },
        {
          name: "Boshqa obyektlar joyida qoladi",
          code: "const scene = new THREE.Scene(); const first = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); const second = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial()); scene.add(first, second); removeMesh(scene, first); expect(scene.children).toEqual([second]);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Mesh (Mesh) qaysi ikki qismdan iborat?",
      options: [
        "Geometriya (shakl) va materialdan (tashqi koʻrinishdan)",
        "Kamera va yorugʻlikdan",
        "Sahna va rendererdan",
        "Koordinatalar va fon rangidan",
      ],
      correct: 0,
      explanation:
        "Geometriya “buyum qanday shaklda” degan savolga, material esa “u nimadan yasalgan va qanday koʻrinadi” degan savolga javob beradi. Mesh ularni sahnaning bitta obyektiga birlashtiradi.",
    },
    {
      prompt: "Sfera geometriyasidagi “segmentlar” nima?",
      options: [
        "Sirt boʻlingan boʻlaklar soni: ular qancha koʻp boʻlsa, shar shuncha silliq, lekin uchburchaklar shuncha koʻp",
        "Sahnadagi sharlar soni",
        "Sharning diametri",
        "Sharning rangi",
      ],
      correct: 0,
      explanation:
        "3D dagi sfera — koʻplab yassi uchburchaklar. Segment kam boʻlsa — shar qirrali, koʻp boʻlsa — silliq, lekin chizish qimmatroq.",
    },
    {
      prompt: "Nega `MeshStandardMaterial` li obyekt qop-qora koʻrinishi mumkin?",
      options: [
        "Sahnada yorugʻlik manbalari yoʻq: bunday materialga yorugʻlik kerak",
        "Chunki uning rangi doim qora",
        "Chunki sahna boʻsh",
        "Chunki obyektning geometriyasi yoʻq",
      ],
      correct: 0,
      explanation:
        "Standart material yorugʻlikka javob beradi. Yorugʻliksiz obyekt aks ettiradigan narsa yoʻq. `MeshBasicMaterial` yorugʻlikka bogʻliq emas va shunchaki rangli koʻrinadi.",
    },
    {
      prompt: "`geometry.dispose()` va `material.dispose()` nima uchun chaqiriladi?",
      options: [
        "Mesh endi kerak boʻlmaganda videoxotirani boʻshatish uchun",
        "Rangni oʻzgartirish uchun",
        "Obyektni yashirish uchun",
        "Obyektni koʻchirish uchun",
      ],
      correct: 0,
      explanation:
        "JavaScript ning axlat yigʻuvchisi videokartadagi maʼlumotlarni boʻshatmaydi. Obyektlar doim yaratilib va yoʻq qilinib turadigan oʻyinlarda `dispose()` siz xotira sizib chiqadi.",
    },
    {
      prompt: "Yuzta bir xil kub kerak boʻlsa, xotirani qanday tejash mumkin?",
      options: [
        "Bitta geometriya va bitta material yaratib, ulardan yuzta meshda foydalanish",
        "Yuzta turli geometriya yaratish",
        "Materiallardan foydalanmaslik",
        "Bitta ulkan kub yasash",
      ],
      correct: 0,
      explanation:
        "Meshlar bitta geometriya va bitta materialni boʻlishishi mumkin. Juda katta miqdorlar uchun yana `InstancedMesh` qoʻllanadi, u minglab nusxani bitta chaqiruvda chizadi.",
    },
  ],
};
