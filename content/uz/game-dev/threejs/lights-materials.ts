import type { Lesson } from "@/content/schema";

export const lightsMaterials: Lesson = {
  id: "game-lights-materials",
  slug: "lights-materials",
  title: "Yorugʻlik, materiallar va soyalar",
  summary:
    "Sahnani qanday yoritish, metall va shisha yasash hamda buyumlarni soya tashlashga majbur qilish.",
  minutes: 50,
  tasks: [
    {
      id: "game-lights-materials-1",
      type: "code",
      language: "javascript",
      title: "Quyosh va tarqoq yorugʻlik",
      prompt: `\`createLights()\` funksiyasini yozing. U \`{ ambient, sun }\` obyektini qaytaradi:
- \`ambient\` — oq rangli (\`0xffffff\`), yorqinligi \`0.4\` boʻlgan \`THREE.AmbientLight\` tarqoq yorugʻligi;
- \`sun\` — oq rangli, yorqinligi \`2\` boʻlgan, \`(5, 10, 5)\` nuqtada turgan \`THREE.DirectionalLight\` yoʻnaltirilgan yorugʻligi.`,
      hints: [
        "Ikkala konstruktor ham rang va yorqinlikni qabul qiladi: `new THREE.AmbientLight(0xffffff, 0.4)`.",
        "Quyoshning joylashuvi: `sun.position.set(5, 10, 5)`. U nurlar qayerdan tushishini belgilaydi.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createLights() {\n  // { ambient, sun } ni qaytaring\n}\n',
      solution: `import * as THREE from "three";

function createLights() {
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  const sun = new THREE.DirectionalLight(0xffffff, 2);
  sun.position.set(5, 10, 5);

  return { ambient, sun };
}
`,
      tests: [
        {
          name: "Yorqinligi 0.4 boʻlgan tarqoq yorugʻlik",
          code: "const { ambient } = createLights(); expect(ambient).toBeInstanceOf(THREE.AmbientLight); expect(ambient.intensity).toBe(0.4);",
        },
        {
          name: "Quyosh — yorqinligi 2 boʻlgan yoʻnaltirilgan yorugʻlik",
          code: "const { sun } = createLights(); expect(sun).toBeInstanceOf(THREE.DirectionalLight); expect(sun.intensity).toBe(2);",
        },
        {
          name: "Quyosh (5, 10, 5) nuqtada turibdi",
          code: "expect(createLights().sun.position.toArray()).toEqual([5, 10, 5]);",
        },
        {
          name: "Yorugʻlik oq",
          code: "const { ambient, sun } = createLights(); expect(ambient.color.getHex()).toBe(0xffffff); expect(sun.color.getHex()).toBe(0xffffff);",
        },
      ],
    },
    {
      id: "game-lights-materials-2",
      type: "code",
      language: "javascript",
      title: "Metall",
      prompt: `Standart materialda sirtni sozlash uchun ikkita “murvat” bor: \`metalness\` (metallik, 0 dan 1 gacha) va \`roughness\` (gʻadir-budurlik, 0 dan 1 gacha).
\`createMetal(color)\` funksiyasini yozing: u \`color\` rangli, metalligi \`1\` (sof metall) va gʻadir-budurligi \`0.2\` (sayqallangan sirt) boʻlgan \`THREE.MeshStandardMaterial\` qaytaradi.`,
      hints: [
        "Barcha parametrlarni konstruktorga bitta obyekt bilan uzatish mumkin: `{ color, metalness: 1, roughness: 0.2 }`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createMetal(color) {\n  // Materialni qaytaring\n}\n',
      solution: `import * as THREE from "three";

function createMetal(color) {
  return new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: 0.2 });
}
`,
      tests: [
        {
          name: "Kerakli rangdagi standart material",
          code: "const material = createMetal(0xb0b0b0); expect(material).toBeInstanceOf(THREE.MeshStandardMaterial); expect(material.color.getHex()).toBe(0xb0b0b0);",
        },
        { name: "Metallik 1", code: "expect(createMetal(0xffffff).metalness).toBe(1);" },
        { name: "Gʻadir-budurlik 0.2", code: "expect(createMetal(0xffffff).roughness).toBe(0.2);" },
      ],
    },
    {
      id: "game-lights-materials-3",
      type: "code",
      language: "javascript",
      title: "Shisha",
      prompt: `Material yarim shaffof boʻlishi uchun \`opacity\` ni (noshaffoflikni) berishning oʻzi kam: shaffoflikka \`transparent: true\` bayrogʻi bilan ruxsat berish ham kerak.
\`createGlass(color)\` funksiyasini yozing: u \`color\` rangli, yarim shaffof (\`opacity\` \`0.5\` ga teng) \`THREE.MeshStandardMaterial\` qaytaradi.`,
      hints: [
        "Ikkita parametr kerak: `transparent: true` va `opacity: 0.5`.",
        "`transparent: true` boʻlmasa, `opacity` qiymati eʼtiborga olinmaydi va buyum noshaffof boʻlib qoladi.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createGlass(color) {\n  // Materialni qaytaring\n}\n',
      solution: `import * as THREE from "three";

function createGlass(color) {
  return new THREE.MeshStandardMaterial({ color, transparent: true, opacity: 0.5 });
}
`,
      tests: [
        {
          name: "Kerakli rangdagi standart material",
          code: "const material = createGlass(0x88ccff); expect(material).toBeInstanceOf(THREE.MeshStandardMaterial); expect(material.color.getHex()).toBe(0x88ccff);",
        },
        {
          name: "Shaffoflik yoqilgan",
          code: "expect(createGlass(0xffffff).transparent).toBe(true);",
        },
        { name: "Noshaffoflik 0.5", code: "expect(createGlass(0xffffff).opacity).toBe(0.5);" },
      ],
    },
    {
      id: "game-lights-materials-4",
      type: "code",
      language: "javascript",
      title: "Soyalarni yoqamiz",
      prompt: `Soyalar paydo boʻlishi uchun **toʻrt** ishtirokchining roziligi kerak. \`setupShadows(renderer, light, caster, floor)\` funksiyasini yozing:
1. renderer soyalarga ruxsat beradi: \`renderer.shadowMap.enabled = true\`;
2. soyalar turi — \`THREE.PCFShadowMap\`: \`renderer.shadowMap.type = THREE.PCFShadowMap\`;
3. yorugʻlik soya tashlaydi: \`light.castShadow = true\`;
4. \`caster\` buyumi soya tashlaydi (\`castShadow = true\`), \`floor\` esa uni qabul qiladi (\`receiveShadow = true\`).`,
      hints: [
        "Rendererda `shadowMap.enabled` va `shadowMap.type` xossalari bor; yorugʻlik, buyum va polda — `castShadow` / `receiveShadow`.",
        "Yodda tuting: soyani yorugʻlik va buyum tashlaydi, u tushadigan sirt esa qabul qiladi.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction setupShadows(renderer, light, caster, floor) {\n  // Barcha ishtirokchilarda soyalarni yoqing\n}\n',
      solution: `import * as THREE from "three";

function setupShadows(renderer, light, caster, floor) {
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  light.castShadow = true;
  caster.castShadow = true;
  floor.receiveShadow = true;
}
`,
      tests: [
        {
          name: "Renderer PCFShadowMap turidagi soyalarga ruxsat beradi",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; setupShadows(renderer, new THREE.DirectionalLight(), new THREE.Mesh(), new THREE.Mesh()); expect(renderer.shadowMap.enabled).toBe(true); expect(renderer.shadowMap.type).toBe(THREE.PCFShadowMap);",
        },
        {
          name: "Yorugʻlik soya tashlaydi",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; const light = new THREE.DirectionalLight(); setupShadows(renderer, light, new THREE.Mesh(), new THREE.Mesh()); expect(light.castShadow).toBe(true);",
        },
        {
          name: "Buyum soya tashlaydi, pol esa uni qabul qiladi",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; const caster = new THREE.Mesh(); const floor = new THREE.Mesh(); setupShadows(renderer, new THREE.DirectionalLight(), caster, floor); expect(caster.castShadow).toBe(true); expect(floor.receiveShadow).toBe(true);",
        },
        {
          name: "Buyum soyani qabul qilmasligi, pol esa tashlamasligi kerak",
          code: "const renderer = { shadowMap: { enabled: false, type: THREE.BasicShadowMap } }; const caster = new THREE.Mesh(); const floor = new THREE.Mesh(); setupShadows(renderer, new THREE.DirectionalLight(), caster, floor); expect(caster.receiveShadow).toBe(false); expect(floor.castShadow).toBe(false);",
        },
      ],
    },
    {
      id: "game-lights-materials-5",
      type: "choice",
      title: "Qorongʻi xona",
      prompt: `Sahnada birorta ham yorugʻlik manbai yoʻq. Qaysi materialli kublar baribir qop-qora emas, oʻz rangida koʻrinadi?`,
      options: [
        "MeshBasicMaterial",
        "MeshStandardMaterial",
        "MeshPhongMaterial",
        "MeshLambertMaterial",
      ],
      correct: [0],
      explanation:
        "Faqat `MeshBasicMaterial` yorugʻlikka bogʻliq emas: u buyumni shunchaki oʻz rangiga boʻyaydi. Qolgan uchtasi yoritishni hisoblaydi va chiroqlarsiz ularda aks ettiradigan narsa yoʻq.",
    },
  ],
  quiz: [
    {
      prompt:
        "Qaysi yorugʻlik manbai barcha buyumlarni har tomondan bir xil yoritadi va soya hosil qilmaydi?",
      options: [
        "AmbientLight (tarqoq)",
        "DirectionalLight (yoʻnaltirilgan)",
        "PointLight (nuqtaviy)",
        "SpotLight (projektor)",
      ],
      correct: 0,
      explanation:
        "Tarqoq yorugʻlik — “fon”: u hamma joyga ozgina yorugʻlik qoʻshadi, toki buyumlarning qorongʻi tomonlari mutlaqo qora boʻlmasin. Uning joylashuvi ham, yoʻnalishi ham yoʻq, shuning uchun soyalar ham yoʻq.",
    },
    {
      prompt:
        "Yoʻnaltirilgan yorugʻlik (DirectionalLight) nuqtaviysidan (PointLight) nimasi bilan farq qiladi?",
      options: [
        "Yoʻnaltirilgani Quyosh kabi parallel nurlar beradi, nuqtaviysi esa lampochkadan hamma tomonga tarqaladi",
        "Yoʻnaltirilgani faqat pastga yoritadi",
        "Nuqtaviy yorugʻlik hech qanday sharoitda soya tashlamaydi",
        "Hech qanday farq yoʻq",
      ],
      correct: 0,
      explanation:
        "Quyosh shu qadar uzoqki, uning nurlari parallel hisoblanadi va faqat yoʻnalish muhim. Lampochkada esa u qayerda turgani muhim: buyum undan qancha uzoq boʻlsa, shuncha xira yoritiladi.",
    },
    {
      prompt: "Buyum polga soya tashlashi uchun nima qilish kerak?",
      options: [
        "Renderer, yorugʻlik va buyumda soyalarni (`castShadow`), polda esa soyalarni qabul qilishni (`receiveShadow`) yoqish",
        "Faqat buyum ustiga yorugʻlik qoʻyish",
        "Yorugʻlik yorqinligini oshirish",
        "MeshBasicMaterial dan foydalanish",
      ],
      correct: 0,
      explanation:
        "Soyalar qimmatga tushadi, shuning uchun standart boʻyicha oʻchirilgan: har bir ishtirokchi ochiq rozilik berishi kerak. Shartlardan loaqal bittasi bajarilmasa, soya boʻlmaydi.",
    },
    {
      prompt: "Standart materialda `roughness: 0` nimani anglatadi?",
      options: [
        "Koʻzgu kabi aniq yaltiraydigan mukammal silliq sirt",
        "Butunlay xira sirt",
        "Butunlay shaffof sirt",
        "Qora rangli sirt",
      ],
      correct: 0,
      explanation:
        "Gʻadir-budurlik 0 dan (silliq va yaltiroq) 1 gacha (xira). Metallik 0 dan (plastik, yogʻoch, tosh) 1 gacha (metall). Ikki sonni uygʻunlashtirib, yuzlab turli sirt olinadi.",
    },
    {
      prompt: "Material yarim shaffof boʻlishi uchun qaysi xossalar kerak?",
      options: [
        "`transparent: true` va 1 dan kichik `opacity` qiymati",
        "Faqat 1 dan kichik `opacity`",
        "Faqat `transparent: true`",
        "`visible: false`",
      ],
      correct: 0,
      explanation:
        "`transparent` bayrogʻi shaffoflik rejimini yoqadi, `opacity` esa uning darajasini beradi: 1 — toʻliq koʻrinadi, 0 — toʻliq shaffof. Bayroqsiz `opacity` qiymati ishlamaydi.",
    },
  ],
};
