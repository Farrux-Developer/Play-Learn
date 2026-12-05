import type { Lesson } from "@/content/schema";

export const motion: Lesson = {
  id: "game-motion",
  slug: "motion",
  title: "Harakat: tezlik, tezlanish, gravitatsiya",
  summary:
    "Buyumlarni fizika qonunlari boʻyicha harakatlanishga qanday majbur qilish mumkin: tezlashish, ishqalanish, sakrash va tushish.",
  minutes: 55,
  tasks: [
    {
      id: "game-motion-1",
      type: "code",
      language: "javascript",
      title: "Harakatning bir qadami",
      prompt: `Jism \`{ x, y, vx, vy }\` obyekti bilan tasvirlanadi: joylashuv (\`x\`, \`y\`) va tezlik (\`vx\`, \`vy\`). \`stepBody(body, ax, ay, dt)\` funksiyasini yozing:
\`dt\` soniya ichida \`(ax, ay)\` tezlanish bilan harakatning bir qadami. Avval **tezlikni** yangilang (\`vx += ax * dt\`, \`y\` uchun ham shunday),
shundan keyingina yangi tezlik bilan **joylashuvni** (\`x += vx * dt\`). Funksiya uzatilgan jismni joyida oʻzgartiradi.`,
      hints: [
        "Toʻrt satr: `body.vx += ax * dt; body.vy += ay * dt; body.x += body.vx * dt; body.y += body.vy * dt;`.",
        "Tartib muhim: joylashuv allaqachon yangilangan tezlik boʻyicha hisoblanadi.",
      ],
      starter: "function stepBody(body, ax, ay, dt) {\n  // Kodingiz\n}\n",
      solution: `function stepBody(body, ax, ay, dt) {
  body.vx += ax * dt;
  body.vy += ay * dt;
  body.x += body.vx * dt;
  body.y += body.vy * dt;
}
`,
      tests: [
        {
          name: "Tezlanish avval tezlikni, soʻng joylashuvni oʻzgartiradi",
          code: "const body = { x: 0, y: 0, vx: 0, vy: 0 }; stepBody(body, 2, -10, 0.5); expect(body).toEqual({ x: 0.5, y: -2.5, vx: 1, vy: -5 });",
        },
        {
          name: "Tezlanishsiz tezlik saqlanadi",
          code: "const body = { x: 1, y: 2, vx: 4, vy: -2 }; stepBody(body, 0, 0, 0.25); expect(body).toEqual({ x: 2, y: 1.5, vx: 4, vy: -2 });",
        },
        {
          name: "Erkin tushish: tezlik har qadamda oʻsadi",
          code: "const body = { x: 0, y: 0, vx: 0, vy: 0 }; for (let i = 0; i < 4; i++) stepBody(body, 0, -8, 0.25); expect(body.vy).toBe(-8); expect(body.y).toBe(-5);",
        },
      ],
    },
    {
      id: "game-motion-2",
      type: "code",
      language: "javascript",
      title: "Tezlashish, ishqalanish va tezlik chegarasi",
      prompt: `Qahramon joyidan bir zumda otilib ketmasligi ham, bir zumda toʻxtab qolmasligi ham kerak. \`{ x, vx }\` obyekti uchun \`updatePlayer(player, input, dt)\` funksiyasini yozing,
bu yerda \`input\` \`-1\` (chapga), \`0\` (klavishlar qoʻyib yuborilgan) yoki \`1\` (oʻngga) ga teng. \`ACCEL\`, \`FRICTION\` va \`MAX_SPEED\` konstantalari allaqachon eʼlon qilingan. Harakatlar tartibi:
1. \`input\` nol boʻlmasa: tezlashamiz, \`vx += input * ACCEL * dt\`.
2. Nol boʻlsa: ishqalanish. Tezlik moduli boʻyicha \`FRICTION * dt\` ga kamayadi, **lekin noldan oʻtib ketmaydi** (tezlik shu miqdordan kichik boʻlsa, u 0 ga teng boʻladi).
3. Tezlik \`-MAX_SPEED\` dan \`MAX_SPEED\` gacha oraliq bilan cheklanadi.
4. Joylashuv oʻzgaradi: \`x += vx * dt\`.`,
      hints: [
        "Ishqalanish uchun: `const drop = FRICTION * dt;`, soʻng `Math.abs(vx) <= drop ? 0 : vx - Math.sign(vx) * drop`.",
        "Cheklash: `Math.max(-MAX_SPEED, Math.min(MAX_SPEED, vx))`.",
      ],
      starter: `const ACCEL = 40;
const FRICTION = 30;
const MAX_SPEED = 10;

function updatePlayer(player, input, dt) {
  // Kodingiz
}
`,
      solution: `const ACCEL = 40;
const FRICTION = 30;
const MAX_SPEED = 10;

function updatePlayer(player, input, dt) {
  if (input !== 0) {
    player.vx += input * ACCEL * dt;
  } else {
    const drop = FRICTION * dt;
    player.vx = Math.abs(player.vx) <= drop ? 0 : player.vx - Math.sign(player.vx) * drop;
  }

  player.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, player.vx));
  player.x += player.vx * dt;
}
`,
      tests: [
        {
          name: "Oʻngga tezlashish: tezlik asta-sekin oʻsadi",
          code: "const player = { x: 0, vx: 0 }; updatePlayer(player, 1, 0.125); expect(player.vx).toBe(5); expect(player.x).toBe(0.625);",
        },
        {
          name: "Chapga tezlashish",
          code: "const player = { x: 0, vx: 0 }; updatePlayer(player, -1, 0.125); expect(player.vx).toBe(-5); expect(player.x).toBe(-0.625);",
        },
        {
          name: "Tezlik maksimumdan oshmaydi",
          code: "const player = { x: 0, vx: 0 }; for (let i = 0; i < 3; i++) updatePlayer(player, 1, 0.125); expect(player.vx).toBe(10); expect(player.x).toBe(3.125);",
        },
        {
          name: "Ishqalanish oʻngga harakatni sekinlashtiradi va toʻxtatadi",
          code: "const player = { x: 0, vx: 10 }; const speeds = []; for (let i = 0; i < 4; i++) { updatePlayer(player, 0, 0.125); speeds.push(player.vx); } expect(speeds).toEqual([6.25, 2.5, 0, 0]);",
        },
        {
          name: "Chapga harakatda ishqalanish qahramonni teskari burmaydi",
          code: "const player = { x: 0, vx: -10 }; const speeds = []; for (let i = 0; i < 4; i++) { updatePlayer(player, 0, 0.125); speeds.push(player.vx); } expect(speeds).toEqual([-6.25, -2.5, 0, 0]);",
        },
      ],
    },
    {
      id: "game-motion-3",
      type: "code",
      language: "javascript",
      title: "Havo qarshiligi",
      prompt: `Koʻpincha tezlikni mutanosib ravishda soʻndirish kerak: harakat qancha tez boʻlsa, tormozlanish shuncha kuchli (havo, suv). Eng oddiy usul — har kadrda \`speed *= 0.9\` —
**kadrlar chastotasiga bogʻliq**: 144 Gs da obyekt 60 Gs dagidan ancha tez sekinlashadi. Toʻgʻri formula eksponentadan foydalanadi:
\`speed * Math.exp(-drag * dt)\`. Shu formula boʻyicha yangi tezlikni qaytaradigan \`applyDrag(speed, drag, dt)\` funksiyasini yozing.`,
      hints: [
        "Bir satr: `return speed * Math.exp(-drag * dt);`.",
        "`dt / 2` lik ikki qadam bitta `dt` qadam bilan bir xil natija beradi: eksponenta vaqtni “qoʻsha” oladi.",
      ],
      starter: "function applyDrag(speed, drag, dt) {\n  // Yangi tezlikni qaytaring\n}\n",
      solution: `function applyDrag(speed, drag, dt) {
  return speed * Math.exp(-drag * dt);
}
`,
      tests: [
        {
          name: "Tezlik 10, qarshilik 2, qadam 0,1 s — taxminan 8,19",
          code: "expect(applyDrag(10, 2, 0.1)).toBeCloseTo(8.1873, 3);",
        },
        {
          name: "Ikki qisqa qadam bitta uzun qadamga teng",
          code: "const twoSteps = applyDrag(applyDrag(10, 2, 0.05), 2, 0.05); expect(twoSteps).toBeCloseTo(applyDrag(10, 2, 0.1), 10);",
        },
        {
          name: "Qarshiliksiz tezlik oʻzgarmaydi",
          code: "expect(applyDrag(7, 0, 0.5)).toBe(7);",
        },
        {
          name: "Tezlik ishorasi saqlanadi",
          code: "expect(applyDrag(-10, 2, 0.1)).toBeCloseTo(-8.1873, 3);",
        },
        {
          name: "Qarshilik juda katta boʻlsa ham tezlik ishorasini oʻzgartirmaydi",
          code: "const result = applyDrag(5, 100, 1); expect(result).toBeGreaterThanOrEqual(0); expect(result).toBeLessThan(5);",
        },
      ],
    },
    {
      id: "game-motion-4",
      type: "code",
      language: "javascript",
      title: "Sakrashni qadamlar bilan hisoblash",
      prompt: `Formulalarni amalda tekshiramiz. Jism yerdan (\`y = 0\`) yuqoriga \`v0\` tezlik bilan boshlaydi (Y oʻqi yuqoriga yoʻnalgan), \`gravity\` gravitatsiyasi (musbat son) esa uni pastga tortadi.
\`simulateJump(v0, gravity, dt)\` funksiyasini yozing: harakatni \`dt\` qadamlar bilan modellang. Har qadamda: avval \`vy -= gravity * dt\`, soʻng \`y += vy * dt\`, soʻng \`time += dt\`, eng katta balandlik \`peak\` ni esa eslab qoling.
\`y\` \`<= 0\` boʻlganda sikl tugaydi. \`{ peak, airtime }\` ni qaytaring: eng katta balandlik va parvoz vaqti.`,
      hints: [
        "`do { ... } while (y > 0);` dan foydalaning: eng boshida `y` 0 ga teng, shuning uchun birinchi qadamni tekshiruvdan oldin qilish kerak.",
        "Eng katta balandlikni har qadamda yangilang: `peak = Math.max(peak, y);`.",
      ],
      starter: `function simulateJump(v0, gravity, dt) {
  let y = 0;
  let vy = v0;
  let time = 0;
  let peak = 0;

  // Kodingiz: jism yerga qaytguncha qadamlarni takrorlang

  return { peak, airtime: time };
}
`,
      solution: `function simulateJump(v0, gravity, dt) {
  let y = 0;
  let vy = v0;
  let time = 0;
  let peak = 0;

  do {
    vy -= gravity * dt;
    y += vy * dt;
    time += dt;
    peak = Math.max(peak, y);
  } while (y > 0);

  return { peak, airtime: time };
}
`,
      tests: [
        {
          name: "v0 = 10 va g = 20 da balandlik taxminan 2,5, parvoz esa taxminan 1 s",
          code: "const result = simulateJump(10, 20, 0.001); expect(result.peak).toBeCloseTo(2.5, 1); expect(result.airtime).toBeCloseTo(1, 1);",
        },
        {
          name: "Ikki baravar katta boshlangʻich tezlik toʻrt baravar katta balandlik beradi",
          code: "const low = simulateJump(10, 20, 0.001).peak; const high = simulateJump(20, 20, 0.001).peak; expect(high / low).toBeCloseTo(4, 1);",
        },
        {
          name: "Gravitatsiya qancha kuchli boʻlsa, sakrash shuncha qisqa",
          code: "expect(simulateJump(10, 40, 0.001).airtime).toBeLessThan(simulateJump(10, 20, 0.001).airtime);",
        },
      ],
    },
    {
      id: "game-motion-5",
      type: "number",
      title: "Yuqoriga otilgan toʻpning balandligi",
      prompt: `Toʻp yuqoriga 12 m/s boshlangʻich tezlik bilan otildi. Bizning modelda erkin tushish tezlanishi 10 m/s² ga teng. Toʻp eng koʻpi bilan qanday balandlikka (metrlarda) koʻtariladi?
Maslahat: koʻtarilishda tezlik 12 dan 0 gacha kamayadi, demak, oʻrtacha tezlik 6 m/s ga teng, koʻtarilish esa 12 ÷ 10 soniya davom etadi.`,
      answer: 7.2,
      tolerance: 0.05,
      explanation:
        "Koʻtarilish 12 ÷ 10 = 1,2 soniya davom etadi. Koʻtarilishdagi oʻrtacha tezlik 6 m/s, shuning uchun balandlik = 6 × 1,2 = 7,2 m. Umumiy formula: v0² ÷ (2 × g) = 144 ÷ 20 = 7,2. Butun parvoz 2,4 soniya oladi: tushishga ham shuncha ketadi.",
    },
  ],
  quiz: [
    {
      prompt: "Tezlanish tezlikdan nimasi bilan farq qiladi?",
      options: [
        "Tezlik joylashuv qanchalik tez oʻzgarishini, tezlanish esa tezlik qanchalik tez oʻzgarishini koʻrsatadi",
        "Bu bir xil narsa",
        "Tezlanish metrlarda, tezlik esa soniyalarda oʻlchanadi",
        "Tezlik faqat musbat boʻladi",
      ],
      correct: 0,
      explanation:
        "Gaz pedali tezlanishni beradi, spidometr tezlikni koʻrsatadi, yoningizdagi kilometr ustuni esa — joylashuvni. Har bir keyingi kattalik oldingisining toʻplanishidan hosil boʻladi.",
    },
    {
      prompt: "Nega harakat qadamida avval tezlik, keyin joylashuv yangilanadi?",
      options: [
        "Shunda harakat eski tezlikdan foydalangandagiga qaraganda barqarorroq va haqiqiysiga yaqinroq chiqadi",
        "Shunday yozish shunchaki qisqaroq",
        "Brauzer shuni talab qiladi",
        "Tartibning hech qanday ahamiyati yoʻq",
      ],
      correct: 0,
      explanation:
        "Bu usul yarim oshkormas Eyler usuli deb ataladi. U oddiysidan biroz aniqroq va tizimni “chayqatmaydi”: oʻyin fizika dvigatellarining aksariyati shunga qurilgan.",
    },
    {
      prompt:
        "Boshlangʻich tezlik ikki baravar oshirilsa (gravitatsiya oʻsha), sakrashning eng katta balandligi qanday oʻzgaradi?",
      options: [
        "Toʻrt baravar oshadi",
        "Ikki baravar oshadi",
        "Oʻzgarmaydi",
        "Ikki baravar kamayadi",
      ],
      correct: 0,
      explanation:
        "Balandlik v0² ÷ (2g) ga teng: tezlik kvadratda turibdi. Ikki baravar tez sakradingiz — toʻrt baravar baland koʻtarildingiz. Parvoz vaqti esa faqat ikki baravar oshadi.",
    },
    {
      prompt: "Tormozlash uchun har kadrdagi `speed *= 0.9` satrining nimasi yomon?",
      options: [
        "Bir soniyadagi tormozlanish kadrlar chastotasiga bogʻliq: 144 Gs da obyekt 60 Gs dagidan ancha tez toʻxtaydi",
        "Tezlik manfiy boʻlib qoladi",
        "Satr brauzerda ishlamaydi",
        "Hech nimasi yomon emas: hamma joyda shunday qilinadi",
      ],
      correct: 0,
      explanation:
        "Bir soniyada 60 Gs da tezlik 0,9 ga oltmish marta, 144 Gs da — bir yuz qirq toʻrt marta koʻpaytiriladi. Eksponenta va `dt` li formula har qanday ekranda bir xil tormozlanish beradi.",
    },
    {
      prompt: "Nega oʻyinlarda gravitatsiya koʻpincha haqiqiysidan kuchliroq qilinadi?",
      options: [
        "Sakrash tez va sezgir tuyulishi uchun: haqiqiy gravitatsiya oʻyin dunyosi miqyosida “suzib yurgandek” koʻrinadi",
        "Chunki oʻyinlarda boshqa sayyora",
        "Chunki kompyuterlar kichik sonlarni hisoblay olmaydi",
        "Bu ishlab chiquvchilarning xatosi",
      ],
      correct: 0,
      explanation:
        "Oʻyin fizikasi his-tuygʻuga xizmat qiladi. Dizayner avval qahramon qanchalik baland va qanchalik tez sakrashi kerakligini hal qiladi, soʻng shunga moslab gravitatsiya va sakrashning boshlangʻich tezligini tanlaydi.",
    },
  ],
};
