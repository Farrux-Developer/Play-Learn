import type { Lesson } from "@/content/schema";

export const sceneCamera: Lesson = {
  id: "game-scene-camera",
  slug: "scene-camera",
  title: "Sahna, kamera va renderer",
  summary: "Har qanday 3D sahnaning uch asosiy narsasi va koordinatalar tizimi.",
  minutes: 40,
  tasks: [
    {
      id: "game-scene-camera-1",
      type: "code",
      language: "javascript",
      title: "Sahna va kamera",
      prompt: `\`createStage(width, height)\` funksiyasini yozing. U
\`{ scene, camera }\` obyektini qaytaradi:
- \`scene\` — yangi \`THREE.Scene\`;
- \`camera\` — koʻrish burchagi 60, tomonlar nisbati
\`width / height\`, yaqin chegarasi 0.1 va uzoq chegarasi 100 boʻlgan \`THREE.PerspectiveCamera\`.`,
      hints: [
        "Kamera shunday yaratiladi: `new THREE.PerspectiveCamera(fov, aspect, near, far)`.",
        "Ikki maydonli obyektni qisqa qaytarish mumkin: `return { scene, camera };`.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction createStage(width, height) {\n  // Kodingiz\n}\n',
      solution:
        'import * as THREE from "three";\n\nfunction createStage(width, height) {\n  const scene = new THREE.Scene();\n  const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);\n\n  return { scene, camera };\n}\n',
      tests: [
        {
          name: "Sahnani qaytaradi",
          code: "expect(createStage(800, 600).scene).toBeInstanceOf(THREE.Scene);",
        },
        {
          name: "Kamera topshiriq boʻyicha sozlangan",
          code: "const { camera } = createStage(800, 400); expect(camera).toBeInstanceOf(THREE.PerspectiveCamera); expect([camera.fov, camera.aspect, camera.near, camera.far]).toEqual([60, 2, 0.1, 100]);",
        },
      ],
    },
    {
      id: "game-scene-camera-2",
      type: "code",
      language: "javascript",
      title: "Kamerani uzoqlashtiring",
      prompt: `\`placeCamera(camera)\` funksiyasini yozing. U kamerani
x = 0, y = 3, z = 8 nuqtaga qoʻyadi va nigohini koordinatalar boshiga (0, 0, 0) qaratadi.`,
      hints: [
        "Joylashuv `camera.position.set(x, y, z)` metodi bilan beriladi.",
        "Kamerani nuqtaga `camera.lookAt(0, 0, 0)` buradi.",
      ],
      starter:
        'import * as THREE from "three";\n\nfunction placeCamera(camera) {\n  // Kodingiz\n}\n',
      solution:
        'import * as THREE from "three";\n\nfunction placeCamera(camera) {\n  camera.position.set(0, 3, 8);\n  camera.lookAt(0, 0, 0);\n}\n',
      tests: [
        {
          name: "Kamera (0, 3, 8) nuqtada turibdi",
          code: "const camera = new THREE.PerspectiveCamera(); placeCamera(camera); expect(camera.position.toArray()).toEqual([0, 3, 8]);",
        },
        {
          name: "Kamera koordinatalar boshiga qaraydi",
          code: "const camera = new THREE.PerspectiveCamera(); placeCamera(camera); const forward = camera.getWorldDirection(new THREE.Vector3()); const wanted = new THREE.Vector3(0, -3, -8).normalize(); expect(forward.distanceTo(wanted)).toBeLessThan(0.001);",
        },
      ],
    },
    {
      id: "game-scene-camera-3",
      type: "number",
      title: "Nishongacha masofa",
      prompt:
        "Kamera (0, 3, 4) nuqtada, kub esa koordinatalar boshida (0, 0, 0) turibdi. Ular orasidagi masofa nechaga teng?",
      hints: [
        "Bu Pifagor teoremasi: koordinatalar ayirmalari kvadratlari yigʻindisining ildizi.",
        "√(0² + 3² + 4²) ni hisoblang.",
      ],
      answer: 5,
      explanation:
        "√(0 + 9 + 16) = √25 = 5. Three.js da xuddi shuni `camera.position.distanceTo(cube.position)` hisoblaydi.",
    },
  ],
  quiz: [
    {
      prompt: "Three.js da 3D tasvirni koʻrish uchun albatta nima kerak?",
      options: [
        "Sahna, kamera va renderer",
        "Faqat 3D model fayli",
        "Faqat kamera",
        "Sahna va ovoz yoʻlakchasi",
      ],
      correct: 0,
      explanation:
        "Sahna obyektlarni saqlaydi, kamera qarash nuqtasini belgilaydi, renderer tasvirni chizadi.",
    },
    {
      prompt: "Three.js da standart boʻyicha qaysi oʻq yuqoriga yoʻnalgan?",
      options: ["X", "Y", "Z", "Hech biri"],
      correct: 1,
      explanation: "X — oʻngga, Y — yuqoriga, Z — tomoshabin tomonga.",
    },
    {
      prompt: "Perspektiv kameraning `fov` i nima?",
      options: [
        "Kamera tezligi",
        "Eng yaqin obyektgacha masofa",
        "Graduslardagi vertikal koʻrish burchagi",
        "Soniyadagi kadrlar soni",
      ],
      correct: 2,
      explanation:
        "Koʻrish burchagi qancha katta boʻlsa, qamrov shuncha keng va obyektlar shuncha mayda koʻrinadi.",
    },
    {
      prompt: "Kub koordinatalar boshiga qoʻyildi, kamera esa siljitilmadi. Ekranda nima boʻladi?",
      options: [
        "Kub yirik planda, kutilganidek",
        "Kamera kubning ichida qoladi va kub koʻrinmaydi",
        "Ishga tushirishda xato",
        "Kub chap yuqori burchakda boʻladi",
      ],
      correct: 1,
      explanation:
        "Kamera ham, yangi obyektlar ham (0, 0, 0) nuqtada paydo boʻladi. Kamera uzoqlashtiriladi, masalan Z oʻqi boʻylab.",
    },
    {
      prompt: "Obyekt kameraning `far` qiymatidan uzoqroqda joylashgan. Nima boʻladi?",
      options: [
        "U yarim shaffof boʻlib qoladi",
        "U chizilmaydi",
        "Kamera oʻzi yaqinlashadi",
        "U boshqalarning ustidan chiziladi",
      ],
      correct: 1,
      explanation: "Kamera faqat `near` va `far` orasida yotgan narsani chizadi.",
    },
  ],
};
