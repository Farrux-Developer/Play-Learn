import type { Lesson } from "@/content/schema";

export const transformsGroups: Lesson = {
  id: "game-transforms-groups",
  slug: "transforms-groups",
  title: "Joylashuv, burilishlar va iyerarxiya",
  summary:
    "Obyektlarni qanday siljitish, aylantirish va masshtablash mumkin hamda ichki obyektlar ota-obyekt bilan birga qanday harakatlanadi.",
  minutes: 50,
  tasks: [
    {
      id: "game-transforms-groups-1",
      type: "code",
      language: "javascript",
      title: "Davra",
      prompt: `Obyektlarni gorizontal tekislikda (XZ tekisligi, balandlik 0) aylana boʻylab joylang. \`placeOnCircle(meshes, radius)\` funksiyasini yozing:
\`n\` tadan \`i\` raqamli obyekt uchun burchak \`i / n · 2π\` radianga teng, joylashuvi esa — \`x = cos(burchak) · radius\`, \`y = 0\`, \`z = sin(burchak) · radius\`.`,
      hints: [
        "Toʻliq aylana — `Math.PI * 2` radian. Burchak: `(i / meshes.length) * Math.PI * 2`.",
        "Joylashuv `mesh.position.set(x, y, z)` metodi bilan beriladi.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction placeOnCircle(meshes, radius) {\n  // Obyektlarni aylana boʻylab joylang\n}\n',
      solution: `import * as THREE from "three";

function placeOnCircle(meshes, radius) {
  meshes.forEach((mesh, i) => {
    const angle = (i / meshes.length) * Math.PI * 2;
    mesh.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
  });
}
`,
      tests: [
        {
          name: "Toʻrt obyekt xoch uchlarida",
          code: "const meshes = [0, 1, 2, 3].map(() => new THREE.Object3D()); placeOnCircle(meshes, 5); const [a, b, c, d] = meshes.map((m) => m.position.toArray()); expect(a[0]).toBeCloseTo(5, 5); expect(a[2]).toBeCloseTo(0, 5); expect(b[0]).toBeCloseTo(0, 5); expect(b[2]).toBeCloseTo(5, 5); expect(c[0]).toBeCloseTo(-5, 5); expect(d[2]).toBeCloseTo(-5, 5);",
        },
        {
          name: "Barcha obyektlar markazdan bir xil masofada va nol balandlikda",
          code: "const meshes = Array.from({ length: 7 }, () => new THREE.Object3D()); placeOnCircle(meshes, 3); for (const mesh of meshes) { expect(mesh.position.y).toBe(0); expect(Math.hypot(mesh.position.x, mesh.position.z)).toBeCloseTo(3, 8); }",
        },
        { name: "Boʻsh roʻyxat xato keltirib chiqarmaydi", code: "placeOnCircle([], 5);" },
      ],
    },
    {
      id: "game-transforms-groups-2",
      type: "code",
      language: "javascript",
      title: "Graduslardagi burilishlar",
      prompt: `Three.js burchaklarni **radianlarda** saqlaydi (toʻliq aylanish — \`2π\`), odamga esa graduslar qulayroq (toʻliq aylanish — 360°).
\`rotateByDegrees(object, x, y, z)\` funksiyasini yozing: obyektning X, Y, Z oʻqlari atrofidagi burilishlarini (\`object.rotation.x\`, \`.y\`, \`.z\`) graduslardagi qiymatlar boʻyicha bering.
Oʻtkazish uchun tayyor \`THREE.MathUtils.degToRad(graduslar)\` funksiyasi bor.`,
      hints: [
        "Har bir oʻq uchun: `object.rotation.x = THREE.MathUtils.degToRad(x);`.",
        "Yoki qoʻlda: `graduslar * Math.PI / 180`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction rotateByDegrees(object, x, y, z) {\n  // Burilishni graduslarda bering\n}\n',
      solution: `import * as THREE from "three";

function rotateByDegrees(object, x, y, z) {
  object.rotation.x = THREE.MathUtils.degToRad(x);
  object.rotation.y = THREE.MathUtils.degToRad(y);
  object.rotation.z = THREE.MathUtils.degToRad(z);
}
`,
      tests: [
        {
          name: "90, 180 va 45 gradus",
          code: "const object = new THREE.Object3D(); rotateByDegrees(object, 90, 180, 45); expect(object.rotation.x).toBeCloseTo(Math.PI / 2, 10); expect(object.rotation.y).toBeCloseTo(Math.PI, 10); expect(object.rotation.z).toBeCloseTo(Math.PI / 4, 10);",
        },
        {
          name: "Nol burchaklar — burilishsiz",
          code: "const object = new THREE.Object3D(); object.rotation.set(1, 2, 3); rotateByDegrees(object, 0, 0, 0); expect(object.rotation.toArray().slice(0, 3)).toEqual([0, 0, 0]);",
        },
      ],
    },
    {
      id: "game-transforms-groups-3",
      type: "code",
      language: "javascript",
      title: "Orbitadagi sayyora",
      prompt: `Ichki obyektlar ota-obyekt bilan birga harakatlanadi. Bu orbitani trigonometriyasiz yasash imkonini beradi: sayyora — “strelka” guruhning **bolasi**,
guruhni esa burishning oʻzi kifoya. \`planetWorldPosition(angleDegrees)\` funksiyasini yozing:
1. \`pivot\` — \`new THREE.Group()\` yarating (koordinatalar boshidagi strelka);
2. \`planet\` — istalgan mesh yarating va uni \`pivot\` **ichida** \`(5, 0, 0)\` ga qoʻying (\`pivot.add(planet)\`);
3. \`pivot\` ni Y oʻqi atrofida \`angleDegrees\` gradusga buring (\`THREE.MathUtils.degToRad\`);
4. matritsalarni yangilang: \`pivot.updateMatrixWorld(true)\`;
5. sayyoraning **dunyo** joylashuvini qaytaring — \`planet.getWorldPosition(new THREE.Vector3())\`.`,
      hints: [
        "`pivot.rotation.y = THREE.MathUtils.degToRad(angleDegrees);`.",
        "Dunyo joylashuvi (sahna koordinatalarida) lokal joylashuvdan (ota-obyekt koordinatalarida) farq qiladi: uning uchun `getWorldPosition` bor.",
        "Y oʻqi atrofida +90° ga burilish (5, 0, 0) nuqtani (0, 0, −5) ga oʻtkazadi.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction planetWorldPosition(angleDegrees) {\n  // THREE.Vector3 ni qaytaring\n}\n',
      solution: `import * as THREE from "three";

function planetWorldPosition(angleDegrees) {
  const pivot = new THREE.Group();
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1, 16, 8),
    new THREE.MeshStandardMaterial({ color: 0x10b981 }),
  );
  planet.position.set(5, 0, 0);
  pivot.add(planet);

  pivot.rotation.y = THREE.MathUtils.degToRad(angleDegrees);
  pivot.updateMatrixWorld(true);

  return planet.getWorldPosition(new THREE.Vector3());
}
`,
      tests: [
        {
          name: "Burilishsiz sayyora (5, 0, 0) da",
          code: "const p = planetWorldPosition(0); expect([p.x, p.y, p.z].map((n) => Math.round(n * 1e6) / 1e6)).toEqual([5, 0, 0]);",
        },
        {
          name: "90° ga burilish — sayyora (0, 0, −5) da",
          code: "const p = planetWorldPosition(90); expect(p.x).toBeCloseTo(0, 5); expect(p.y).toBeCloseTo(0, 5); expect(p.z).toBeCloseTo(-5, 5);",
        },
        {
          name: "180° ga burilish — sayyora boshqa tomonda",
          code: "const p = planetWorldPosition(180); expect(p.x).toBeCloseTo(-5, 5); expect(p.z).toBeCloseTo(0, 5);",
        },
        {
          name: "Markazgacha masofa oʻzgarmaydi",
          code: "for (const angle of [30, 77, 200, 311]) { const p = planetWorldPosition(angle); expect(Math.hypot(p.x, p.z), String(angle)).toBeCloseTo(5, 8); }",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Three.js burilish burchaklarini qanday birliklarda saqlaydi?",
      options: [
        "Radianlarda: toʻliq aylanish `2π` ga teng",
        "Graduslarda: toʻliq aylanish 360 ga teng",
        "0 dan 1 gacha aylanish ulushlarida",
        "Piksellarda",
      ],
      correct: 0,
      explanation:
        "Oʻtkazish uchun `THREE.MathUtils.degToRad(graduslar)` va `radToDeg` ishlatiladi. Toʻliq aylanish — `Math.PI * 2`, choragi — `Math.PI / 2`.",
    },
    {
      prompt: "`mesh.scale.set(2, 2, 2)` da nima boʻladi?",
      options: [
        "Mesh geometriyasi oʻzgarmagan holda har bir oʻq boʻyicha ikki baravar kattalashadi",
        "Mesh ikki qadam siljiydi",
        "Mesh ikki radianga buriladi",
        "Meshlar soni ikki baravar koʻpayadi",
      ],
      correct: 0,
      explanation:
        "Masshtab — oʻlchamlar koʻpaytuvchisi: `1` — boricha, `2` — ikki baravar katta, `0.5` — ikki baravar kichik. Buning uchun geometriya oʻlchamini oʻzgartirish shart emas.",
    },
    {
      prompt: "Three.js da guruh (`Group`) nima?",
      options: [
        "Boshqa obyektlar uchun koʻrinmas konteyner: uni siljitsangiz, ichidagi hamma narsani siljitasiz",
        "Ranglar toʻplami",
        "Yoritish turi",
        "Sahnadagi barcha meshlar roʻyxati",
      ],
      correct: 0,
      explanation:
        "Guruh obyektlarni bir butunga yigʻadi: mashinaning korpusi va gʻildiraklari, sayyoralari bilan yulduz. Ota-obyektni bir marta siljitasiz — bolalar unga ergashadi.",
    },
    {
      prompt: "Obyektning lokal joylashuvi dunyo joylashuvidan nimasi bilan farq qiladi?",
      options: [
        "Lokali — ota-obyektning koordinatalar tizimida, dunyo joylashuvi — sahnaning koordinatalar tizimida",
        "Bu bir xil narsa",
        "Lokali — faqat kamera uchun",
        "Dunyo joylashuvi — doim nol",
      ],
      correct: 0,
      explanation:
        "Sayyora burilgan guruh ichida (5, 0, 0) da tursa, uning lokal joylashuvi (5, 0, 0) boʻlib qoladi, dunyo joylashuvi esa ota-obyektning burilishiga bogʻliq. Dunyo joylashuvini `getWorldPosition` beradi.",
    },
    {
      prompt:
        "Obyekt oʻz markazi atrofida emas, biror nuqta atrofida aylanishi uchun nima qilish kerak?",
      options: [
        "Uni shu nuqtadagi “strelka” guruhga joylab, guruhni aylantirish",
        "Obyekt masshtabini kattalashtirish",
        "Materialni almashtirish",
        "Segmentlar sonini oshirish",
      ],
      correct: 0,
      explanation:
        "Bu — “tayanch nuqta” (pivot) usuli. Yulduz atrofidagi sayyoralar, yelka atrofidagi qoʻllar, oshiq-moshiq atrofidagi eshik — hammasi ichki guruh bilan hal qilinadi.",
    },
  ],
};
