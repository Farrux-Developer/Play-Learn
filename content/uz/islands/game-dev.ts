import type { Island } from "@/content/island-schema";

export const gameDevIsland: Island = {
  track: "game-dev",
  name: "Geymdev oroli",
  boss: {
    name: "Devordan oʻtuvchi bag",
    phases: [
      {
        kind: "debug",
        id: "island-game-dev-boss-1",
        title: "Nishondan oʻtib",
        prompt:
          "Sharlar bir-biridan oʻtib ketadi, uzoqdagilari esa toʻqnashgan hisoblanadi. Xatoni toping va tuzatishni tanlang.",
        code: [
          "function hits(a, b) {",
          "  const dx = a.x - b.x;",
          "  const dy = a.y - b.y;",
          "  return Math.hypot(dx, dy) > a.r + b.r;",
          "}",
        ],
        bug: 3,
        fixes: [
          "  return Math.hypot(dx, dy) < a.r + b.r;",
          "  return Math.hypot(dx, dy) > a.r - b.r;",
          "  return dx + dy < a.r + b.r;",
        ],
        fix: 0,
        explanation:
          "Ikki doira markazlari orasidagi masofa radiuslar yigʻindisidan kichik boʻlganda tegadi. > belgisi buning teskarisini tekshirardi.",
      },
      {
        kind: "order",
        id: "island-game-dev-boss-2",
        title: "Menyu holati",
        prompt: "Kodni yigʻing: tugma bosilganda oʻyin menyudan oʻyin holatiga oʻtadi.",
        lines: [
          "switch (state) {",
          '  case "menu":',
          '    if (pressed) state = "play";',
          "    break;",
          "}",
        ],
        explanation:
          "switch holatga qarab tarmoq tanlaydi. case ichida tekshiruv turadi, break esa tarmoqni tugatadi, kod keyingisiga tushib ketmasligi uchun.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "scheme",
        id: "island-game-dev-1-1",
        title: "Oʻyin sikli",
        prompt: "Oʻyin har bir kadrda nima qilishini tartib bilan joylang.",
        slots: [
          { label: "1-qadam", part: "Oʻyinchi kiritganini oʻqish" },
          { label: "2-qadam", part: "Dunyoni yangilash" },
          { label: "3-qadam", part: "Kadrni chizish" },
        ],
        extras: ["Oʻyinni qayta boshlash"],
        explanation:
          "Avval oʻyinchi nimani bosganini bilamiz, keyin shuni hisobga olib dunyoni siljitamiz va faqat shundan soʻng natijani chizamiz. Shunda har bir kadr yangi dunyoni koʻrsatadi.",
      },
      {
        kind: "order",
        id: "island-game-dev-1-2",
        title: "Vaqt qadami",
        prompt: "Oʻyin siklini yigʻing: vaqt qadamini hisoblash, dunyoni yangilash, chizish.",
        lines: [
          "function loop(time) {",
          "  const dt = (time - last) / 1000;",
          "  last = time;",
          "  update(dt);",
          "  render();",
          "}",
        ],
        explanation:
          "Vaqt qadami oldingi kadrdan hisoblanadi, shuning uchun last faqat shundan keyin yangilanadi. Kadr orqada qolmasligi uchun dunyo chizishdan oldin yangilanadi.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-game-dev-2-1",
        title: "Tez yiqilish",
        prompt:
          "Kuchli kompyuterda qahramon kuchsizdagidan tezroq yiqiladi. Xatoni toping va tuzatishni tanlang.",
        code: [
          "velocity.y -= gravity * dt;",
          "position.y += velocity.y;",
          "if (position.y < 0) position.y = 0;",
        ],
        bug: 1,
        fixes: [
          "position.y += velocity.y * dt;",
          "position.y = velocity.y;",
          "position.y -= velocity.y * dt;",
        ],
        fix: 0,
        explanation:
          "Tezlik — soniyasiga metr. Bir kadrda qancha yoʻl bosilganini bilish uchun u dt vaqt qadamiga koʻpaytiriladi, aks holda kadr koʻp boʻlsa, yoʻl ham uzun boʻladi.",
      },
      {
        kind: "scheme",
        id: "island-game-dev-2-2",
        title: "Three.js ning uch ustuni",
        prompt: "Har bir vazifaga Three.js obyektini moslang.",
        slots: [
          { label: "Nimani koʻrsatamiz", part: "Sahna" },
          { label: "Qayerdan qaraymiz", part: "Kamera" },
          { label: "Kim chizadi", part: "Renderer" },
        ],
        extras: ["Taymer"],
        explanation:
          "Sahna obyektlarni saqlaydi, kamera ulardan qaysi qismi koʻrinishini hal qiladi, renderer esa sahnani kamera koʻzi bilan chizadi. Taymer faqat vaqtni sanaydi.",
      },
    ],
    [
      {
        kind: "order",
        id: "island-game-dev-3-1",
        title: "Taymer boʻyicha aylanish",
        prompt:
          "Kubni har qanday ekranda bir xil tezlikda aylantiradigan kadr funksiyasini yigʻing.",
        lines: [
          "const timer = new THREE.Timer();",
          "function animate() {",
          "  timer.update();",
          "  cube.rotation.y += timer.getDelta();",
          "  renderer.render(scene, camera);",
          "}",
        ],
        explanation:
          "Taymer bir marta yaratiladi. Har bir kadrda u avval yangilanadi, keyin oʻtgan soniyalar olinadi, kub buriladi va kadr chiziladi.",
      },
    ],
  ],
};
