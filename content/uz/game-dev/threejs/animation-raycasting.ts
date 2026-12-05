import type { Lesson } from "@/content/schema";

// A stage for the picking tests: a camera at z = 10 looking at the origin, and a box factory.
const pickSetup = `const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100); camera.position.set(0, 0, 10); camera.lookAt(0, 0, 0); const makeBox = (x, z) => { const box = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.MeshBasicMaterial()); box.position.set(x, 0, z); return box; }; const refresh = () => { scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); };`;

export const animationRaycasting: Lesson = {
  id: "game-animation-raycasting",
  slug: "animation-raycasting",
  title: "Animatsiya va obyektlarni sichqoncha bilan tanlash",
  summary:
    "Sahnani kadrlar chastotasiga bogʻliq boʻlmagan holda qanday jonlantirish va oʻyinchi qaysi buyumni bosganini qanday bilish mumkin.",
  minutes: 55,
  tasks: [
    {
      id: "game-animation-raycasting-1",
      type: "code",
      language: "javascript",
      title: "Tezlik bilan aylanish",
      prompt: `\`spin(mesh, speed, delta)\` funksiyasini yozing. U obyektni Y oʻqi atrofida **soniyasiga \`speed\` radian** tezlik bilan aylantiradi:
\`delta\` — oldingi kadrdan beri oʻtgan vaqt (soniyalarda), shuning uchun bir kadrdagi burilish \`speed * delta\` ga teng. Faqat \`rotation.y\` ni oʻzgartiring.`,
      hints: [
        "Joriy burilishga qoʻshing: `mesh.rotation.y += speed * delta;`.",
        "Aynan `delta` ga koʻpaytirish tezlikni kadrlar chastotasi turlicha boʻlgan monitorlarda bir xil qiladi.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction spin(mesh, speed, delta) {\n  // Obyektni buring\n}\n',
      solution: `import * as THREE from "three";

function spin(mesh, speed, delta) {
  mesh.rotation.y += speed * delta;
}
`,
      tests: [
        {
          name: "Tezlik 2 boʻlganda yarim soniyada — bir radian",
          code: "const mesh = new THREE.Object3D(); spin(mesh, 2, 0.5); expect(mesh.rotation.y).toBeCloseTo(1, 10);",
        },
        {
          name: "Qolgan oʻqlar oʻzgarmaydi",
          code: "const mesh = new THREE.Object3D(); mesh.rotation.set(0.1, 0, 0.3); spin(mesh, 1, 1); expect(mesh.rotation.x).toBe(0.1); expect(mesh.rotation.z).toBe(0.3); expect(mesh.rotation.y).toBeCloseTo(1, 10);",
        },
        {
          name: "Natija kadrlar chastotasiga bogʻliq emas",
          code: "const slow = new THREE.Object3D(); const fast = new THREE.Object3D(); for (let i = 0; i < 30; i++) spin(slow, 3, 1 / 30); for (let i = 0; i < 144; i++) spin(fast, 3, 1 / 144); expect(slow.rotation.y).toBeCloseTo(3, 8); expect(fast.rotation.y).toBeCloseTo(3, 8);",
        },
      ],
    },
    {
      id: "game-animation-raycasting-2",
      type: "number",
      title: "Tez monitor",
      prompt: `Dasturchi kubni shunday aylantiradi: har bir kadrda burilishga \`0.05\` radian qoʻshadi, **delta ga koʻpaytirmasdan**.
Monitori soniyasiga 144 kadr koʻrsatadigan oʻyinchida kub soniyasiga necha radian buriladi? (60 Gs li monitorda bu soniyasiga 3 radian boʻlar edi.)`,
      answer: 7.2,
      tolerance: 0.01,
      explanation:
        "0,05 × 144 = soniyasiga 7,2 radian, 60 Gs dagidan ikki baravardan koʻproq tez. Oʻyin kuchli kompyuterda kuchsizidagidan tezroq ketgan boʻlar edi. Delta ga koʻpaytirish buni tuzatadi: tezlik “kadrga” emas, soniyaga beriladi.",
    },
    {
      id: "game-animation-raycasting-3",
      type: "code",
      language: "javascript",
      title: "Ravon ergashish",
      prompt: `Qahramon ortidan bir zumda sakraydigan kamera gʻashga tegadi. Ravon kamera esa qahramonga asta-sekin yetib oladi. \`follow(mesh, targetX, speed, delta)\` funksiyasini yozing:
u har bir kadrda \`mesh.position.x\` ni \`targetX\` ga yaqinlashtiradi, lekin sakrab emas, qolgan yoʻlning bir qismiga. Bunday funksiya siz uchun allaqachon yozilgan:
\`THREE.MathUtils.damp(joriy, nishon, qattiqlik, delta)\` yangi qiymatni qaytaradi. Qattiqlik sifatida \`speed\` ni uzating. Faqat \`position.x\` ni oʻzgartiring.`,
      hints: [
        "`mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, speed, delta);`.",
        "`speed` qancha katta boʻlsa, nishonga shuncha tez yetamiz; natija kadrlar chastotasiga bogʻliq emas.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction follow(mesh, targetX, speed, delta) {\n  // mesh.position.x ni targetX ga yaqinlashtiring\n}\n',
      solution: `import * as THREE from "three";

function follow(mesh, targetX, speed, delta) {
  mesh.position.x = THREE.MathUtils.damp(mesh.position.x, targetX, speed, delta);
}
`,
      tests: [
        {
          name: "Qattiqlik 5 boʻlganda 0,1 soniyada yoʻlning taxminan 39% ini bosamiz",
          code: "const mesh = new THREE.Object3D(); follow(mesh, 10, 5, 0.1); expect(mesh.position.x).toBeCloseTo(3.9347, 3);",
        },
        {
          name: "0,05 s lik ikki kadr 0,1 s lik bitta kadr bilan bir xil natija beradi",
          code: "const one = new THREE.Object3D(); const two = new THREE.Object3D(); follow(one, 10, 5, 0.1); follow(two, 10, 5, 0.05); follow(two, 10, 5, 0.05); expect(two.position.x).toBeCloseTo(one.position.x, 8);",
        },
        {
          name: "Nishondan oʻtib ketilmaydi, lekin unga deyarli yetiladi",
          code: "const mesh = new THREE.Object3D(); for (let i = 0; i < 100; i++) follow(mesh, 10, 5, 1 / 60); expect(mesh.position.x).toBeLessThanOrEqual(10); expect(mesh.position.x).toBeGreaterThan(9.99);",
        },
        {
          name: "Qolgan koordinatalar oʻzgarmaydi",
          code: "const mesh = new THREE.Object3D(); mesh.position.set(0, 4, 7); follow(mesh, 10, 5, 0.1); expect(mesh.position.y).toBe(4); expect(mesh.position.z).toBe(7);",
        },
      ],
    },
    {
      id: "game-animation-raycasting-4",
      type: "code",
      language: "javascript",
      title: "Piksellardan nurga",
      prompt: `Sichqoncha joylashuvni **piksellarda** bildiradi (boshi chap yuqori burchakda, \`y\` pastga oʻsadi), Three.js esa **normallashtirilgan koordinatalarni** (NDC) kutadi:
\`x\` \`-1\` dan (chapda) \`1\` gacha (oʻngda), \`y\` \`-1\` dan (pastda) \`1\` gacha (yuqorida). \`ndcFromPixels(x, y, width, height)\` funksiyasini yozing: u oʻlchami \`width × height\` piksel boʻlgan
matodagi \`(x, y)\` nuqta uchun shu koordinatalarga ega \`{ x, y }\` obyektini qaytaradi.
Formulalar: \`ndcX = x / width * 2 - 1\`, \`ndcY = -(y / height) * 2 + 1\`. Eʼtibor bering: \`y\` oʻqi agʻdariladi.`,
      hints: [
        "Obyekt qaytaring: `return { x: ..., y: ... };`. `new THREE.Vector2(x, y)` ham boʻladi.",
        "Mato markazi (800 × 600 da 400, 300) (0, 0) ni, chap yuqori burchak — (−1, 1) ni, oʻng pastki burchak — (1, −1) ni berishi kerak.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction ndcFromPixels(x, y, width, height) {\n  // { x, y } ni qaytaring\n}\n',
      solution: `import * as THREE from "three";

function ndcFromPixels(x, y, width, height) {
  return new THREE.Vector2((x / width) * 2 - 1, -(y / height) * 2 + 1);
}
`,
      tests: [
        {
          name: "Mato markazi — (0, 0)",
          code: "const p = ndcFromPixels(400, 300, 800, 600); expect(p.x).toBeCloseTo(0, 10); expect(p.y).toBeCloseTo(0, 10);",
        },
        {
          name: "Chap yuqori burchak — (−1, 1)",
          code: "const p = ndcFromPixels(0, 0, 800, 600); expect(p.x).toBeCloseTo(-1, 10); expect(p.y).toBeCloseTo(1, 10);",
        },
        {
          name: "Oʻng pastki burchak — (1, −1)",
          code: "const p = ndcFromPixels(800, 600, 800, 600); expect(p.x).toBeCloseTo(1, 10); expect(p.y).toBeCloseTo(-1, 10);",
        },
        {
          name: "En va boʻyning choragidagi nuqta — (−0,5; 0,5)",
          code: "const p = ndcFromPixels(200, 150, 800, 600); expect(p.x).toBeCloseTo(-0.5, 10); expect(p.y).toBeCloseTo(0.5, 10);",
        },
      ],
    },
    {
      id: "game-animation-raycasting-5",
      type: "code",
      language: "javascript",
      title: "Kursor ostida nima bor",
      prompt: `\`pickObject(scene, camera, ndc)\` funksiyasini yozing. Kameradan \`ndc\` nuqtasi (normallashtirilgan koordinatalardagi \`{ x, y }\` obyekti) orqali nur yuboring va nur kesib oʻtgan
**eng yaqin** sahna obyektini yoki nur hech narsaga tegmagan boʻlsa, \`null\` ni qaytaring.
Harakatlar tartibi: \`new THREE.Raycaster()\` yarating, \`raycaster.setFromCamera(ndc, camera)\` ni, soʻng \`raycaster.intersectObjects(scene.children, true)\` ni chaqiring.
Metod yaqinlaridan uzoqlariga qarab saralangan tegishlar massivini qaytaradi; har birida \`object\` maydoni bor.`,
      hints: [
        "Tegishlar massivi boʻsh boʻlsa, `null` qaytaring; aks holda `hits[0].object`.",
        "`intersectObjects` dagi ikkinchi argument `true` ichki obyektlar orasidan ham (masalan, guruhlar ichidan) izlashga majbur qiladi.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction pickObject(scene, camera, ndc) {\n  // Eng yaqin obyektni yoki null ni qaytaring\n}\n',
      solution: `import * as THREE from "three";

function pickObject(scene, camera, ndc) {
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(scene.children, true);

  return hits.length > 0 ? hits[0].object : null;
}
`,
      tests: [
        {
          name: "Markazga yuborilgan nur kubga tegadi",
          code: `${pickSetup} const box = makeBox(0, 0); scene.add(box); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBe(box);`,
        },
        {
          name: "Yoʻlda ikkita kub boʻlsa, eng yaqini olinadi",
          code: `${pickSetup} const near = makeBox(0, 0); const far = makeBox(0, -5); scene.add(far, near); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBe(near);`,
        },
        {
          name: "Barcha obyektlar yonidan oʻtsa, null qaytadi",
          code: `${pickSetup} scene.add(makeBox(0, 0)); refresh(); expect(pickObject(scene, camera, { x: 0.95, y: 0.95 })).toBeNull();`,
        },
        {
          name: "Nur yon tomonda turgan kubga tegadi",
          code: `${pickSetup} const side = makeBox(3, 0); scene.add(side); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBeNull(); expect(pickObject(scene, camera, { x: 0.52, y: 0 })).toBe(side);`,
        },
        {
          name: "Guruh ichidagi obyektlar ham topiladi",
          code: `${pickSetup} const group = new THREE.Group(); const box = makeBox(0, 0); group.add(box); scene.add(group); refresh(); expect(pickObject(scene, camera, { x: 0, y: 0 })).toBe(box);`,
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "`requestAnimationFrame(funksiya)` nima qiladi?",
      options: [
        "Brauzerdan keyingi kadrni chizishdan oldin funksiyangizni chaqirishni soʻraydi",
        "Kadrni darhol chizadi",
        "Animatsiyani toʻxtatadi",
        "Videokartani tezlashtiradi",
      ],
      correct: 0,
      explanation:
        "Bu har qanday animatsiya siklining asosi: funksiya oʻzini yana chaqirishni oʻzi soʻraydi. Brauzer monitor chastotasiga moslashadi va varaq yashirilganda kuch sarflamaydi.",
    },
    {
      prompt:
        "Tezlikni `delta` ga (oldingi kadrdan beri oʻtgan vaqtga) koʻpaytirish nima uchun kerak?",
      options: [
        "Soniyadagi tezlik kompyuterning kadrlar chastotasiga bogʻliq boʻlmasligi uchun",
        "Animatsiya sekinroq ketishi uchun",
        "Xotirani tejash uchun",
        "Bu faqat aylanish uchun kerak",
      ],
      correct: 0,
      explanation:
        "Har kadrda belgilangan qadamga siljitilsa, oʻyin tez monitorda tezroq ketadi. `tezlik × delta` qadami istalgan chastotada soniyasiga bir xil masofa beradi.",
    },
    {
      prompt: "`timer.getDelta()` vaqtni qanday birliklarda qaytaradi?",
      options: ["Soniyalarda", "Millisekundlarda", "Kadrlarda", "Piksellarda"],
      correct: 0,
      explanation:
        "`0.0166` kabi qiymat soniyasiga 60 kadrda 16,6 ms ni bildiradi. Shuning uchun oʻyinlarda tezliklarni “soniyasiga birlik” deb berish qulay.",
    },
    {
      prompt: "`Raycaster` nima qiladi?",
      options: [
        "Sahnaga nur yuboradi va u qaysi obyektlarni qanday masofada kesib oʻtganini bildiradi",
        "Yorugʻlik nurlarini chizadi",
        "Renderingni tezlashtiradi",
        "Soyalar yaratadi",
      ],
      correct: 0,
      explanation:
        "Bu uch oʻlchamli dunyoga “tegib koʻrish”ning asosiy usuli: obyektni sichqoncha bilan tanlash, oʻq otish, dushman bilan oʻyinchi orasidagi toʻgʻridan-toʻgʻri koʻrinishni tekshirish. Tegishlar yaqinidan uzogʻiga qarab saralangan.",
    },
    {
      prompt:
        "Normallashtirilgan koordinatalar (NDC) Y oʻqi boʻyicha sichqoncha piksellaridan nimasi bilan farq qiladi?",
      options: [
        "NDC da Y oʻqi yuqoriga yoʻnalgan: yuqorida +1, pastda −1; piksellarda Y pastga oʻsadi",
        "Hech nimasi bilan farq qilmaydi",
        "NDC da Y doim nolga teng",
        "NDC da Y radianlarda oʻlchanadi",
      ],
      correct: 0,
      explanation:
        "Shuning uchun `-(y / height) * 2 + 1` formulasida minus turibdi. Uni unutsangiz, koʻzgudagidek natija olasiz: ekran yuqorisidagi bosish pastda yotgan buyumga tegadi.",
    },
  ],
};
