import type { Lesson } from "@/content/schema";

export const loopTimestep: Lesson = {
  id: "game-loop-timestep",
  slug: "loop-timestep",
  title: "Oʻyin sikli va vaqt qadami",
  summary:
    "Oʻyinning “yuragi” qanday tuzilgan: kiritish, yangilash va chizishdan iborat sikl hamda nega fizika belgilangan qadam bilan hisoblanadi.",
  minutes: 50,
  tasks: [
    {
      id: "game-loop-timestep-1",
      type: "code",
      language: "javascript",
      title: "Ulkan pauzadan himoya",
      prompt: `Oʻyinchi boshqa varaqqa oʻtgan yoki kompyuter bir soniyaga “oʻylanib qolgan” boʻlsa, keyingi \`delta\` (oldingi kadrdan beri oʻtgan vaqt) juda katta chiqishi mumkin: masalan, 5 soniya.
Bunday vaqtga “yetib olishga” uringan fizika buziladi. \`clampDelta(delta, maxDelta)\` funksiyasini yozing: u \`delta\` ni qaytaradi, lekin \`maxDelta\` dan **katta emas** va **noldan kichik emas**
(vaqt belgilari tartibsiz kelsa, manfiy vaqt uchraydi).`,
      hints: [
        "Yuqori chegara: `Math.min(delta, maxDelta)`. Pastki chegara: `Math.max(0, ...)`.",
        "Birlashtirish mumkin: `Math.max(0, Math.min(delta, maxDelta))`.",
      ],
      starter: "function clampDelta(delta, maxDelta) {\n  // Kodingiz\n}\n",
      solution: `function clampDelta(delta, maxDelta) {
  return Math.max(0, Math.min(delta, maxDelta));
}
`,
      tests: [
        {
          name: "Oddiy kadr oʻzgarishsiz qoladi",
          code: "expect(clampDelta(0.016, 0.25)).toBe(0.016);",
        },
        {
          name: "Ulkan pauza maksimumgacha qirqiladi",
          code: "expect(clampDelta(5, 0.25)).toBe(0.25);",
        },
        {
          name: "Manfiy vaqt nolga aylanadi",
          code: "expect(clampDelta(-1, 0.25)).toBe(0);",
        },
        {
          name: "Aynan chegaradagi qiymatga ruxsat bor",
          code: "expect(clampDelta(0.25, 0.25)).toBe(0.25); expect(clampDelta(0, 0.25)).toBe(0);",
        },
      ],
    },
    {
      id: "game-loop-timestep-2",
      type: "code",
      language: "javascript",
      title: "Vaqt jamgʻarmasi",
      prompt: `\`createFixedLoop(step, update)\` funksiyasini yozing. U har bir kadrda chaqiriladigan \`tick(delta)\` funksiyasini qaytaradi.
Vaqt “jamgʻarmasi”ga (\`accumulator\` oʻzgaruvchisi) \`delta\` qoʻshiladi. Unda **kamida bir qadam** toʻplangan ekan (\`accumulator >= step\`),
\`update(step)\` ni chaqiring va jamgʻarmadan \`step\` ni ayiring. \`tick\` funksiyasi **jamgʻarmada qolgan qadam ulushini** qaytaradi: \`accumulator / step\`
(0 dan 1 gacha son; undan ravon chizish uchun foydalaniladi).`,
      hints: [
        "Sikl: `while (accumulator >= step) { update(step); accumulator -= step; }`.",
        "Sikldan oldin `accumulator += delta;` ni va undan keyin `return accumulator / step;` ni unutmang.",
      ],
      starter: `function createFixedLoop(step, update) {
  let accumulator = 0;

  return function tick(delta) {
    // Kodingiz
  };
}
`,
      solution: `function createFixedLoop(step, update) {
  let accumulator = 0;

  return function tick(delta) {
    accumulator += delta;
    while (accumulator >= step) {
      update(step);
      accumulator -= step;
    }

    return accumulator / step;
  };
}
`,
      tests: [
        {
          name: "Toʻplangan vaqt butun qadamlarga boʻlinadi",
          code: "const calls = []; const tick = createFixedLoop(0.125, (dt) => calls.push(dt)); tick(0.3125); expect(calls).toEqual([0.125, 0.125]);",
        },
        {
          name: "Qoldiq keyingi kadrga oʻtadi",
          code: "const calls = []; const tick = createFixedLoop(0.125, (dt) => calls.push(dt)); tick(0.3125); tick(0.0625); expect(calls).toHaveLength(3);",
        },
        {
          name: "Qisqa kadr yangilashni chaqirmaydi",
          code: "const calls = []; const tick = createFixedLoop(0.125, (dt) => calls.push(dt)); tick(0.0625); expect(calls).toEqual([]);",
        },
        {
          name: "Jamgʻarmada qolgan qadam ulushi qaytariladi",
          code: "const tick = createFixedLoop(0.125, () => {}); expect(tick(0.1875)).toBeCloseTo(0.5, 10); expect(tick(0.0625)).toBeCloseTo(0, 10);",
        },
        {
          name: "Bir soniya vaqt 0,125 lik sakkiz qadam beradi",
          code: "let count = 0; const tick = createFixedLoop(0.125, () => { count += 1; }); tick(1); expect(count).toBe(8);",
        },
      ],
    },
    {
      id: "game-loop-timestep-3",
      type: "number",
      title: "Nechta qadam bilan yetib olish kerak",
      prompt: `Oʻyin roppa-rosa 0,5 soniyaga qotib qoldi. Fizika qadami 1/60 soniyaga teng, \`delta\` qiymati esa yuqoridan \`maxDelta = 0.25\` soniya bilan cheklangan.
Oʻyin sikli shu kadrda \`update\` ni necha marta chaqiradi?`,
      answer: 15,
      explanation:
        "Qotib qolgan 0,5 soniyadan sikl faqat 0,25 ni hisobga oladi: 0,25 ÷ (1/60) = 15 qadam. Cheklovsiz ketma-ket 30 qadam boʻlar edi va har biri koʻp vaqt olsa, oʻyin yanada qattiqroq qotgan boʻlar edi. Aynan shu — “oʻlim spirali”.",
    },
    {
      id: "game-loop-timestep-4",
      type: "code",
      language: "javascript",
      title: "Qadamlar orasida chizamiz",
      prompt: `Fizika qadamlar bilan yangilanadi, kadrlar esa boshqa lahzalarda chiziladi. Harakat ravon boʻlishi uchun oxirgi holat emas, oldingi va joriy holat **orasidagi** nuqta chiziladi.
\`interpolatePosition(previous, current, alpha)\` funksiyasini yozing. U ikkita \`{ x, y }\` joylashuvni va 0 dan 1 gacha \`alpha\` sonini qabul qilib, **yangi** \`{ x, y }\` obyektini qaytaradi:
\`alpha = 0\` da bu \`previous\`, \`alpha = 1\` da — \`current\`, oraliq qiymatlarda esa — ular orasidagi yoʻldagi nuqta.
Har bir koordinata uchun formula: \`previous + (current - previous) * alpha\`. Dastlabki obyektlarni oʻzgartirib boʻlmaydi.`,
      hints: [
        "Obyekt qaytarish kerak: `return { x: ..., y: ... };`.",
        "x uchun: `previous.x + (current.x - previous.x) * alpha`; y uchun ham xuddi shunday.",
      ],
      starter:
        "function interpolatePosition(previous, current, alpha) {\n  // Yangi { x, y } obyektini qaytaring\n}\n",
      solution: `function interpolatePosition(previous, current, alpha) {
  return {
    x: previous.x + (current.x - previous.x) * alpha,
    y: previous.y + (current.y - previous.y) * alpha,
  };
}
`,
      tests: [
        {
          name: "alpha = 0 — oldingi joylashuv",
          code: "expect(interpolatePosition({ x: 0, y: 10 }, { x: 8, y: 6 }, 0)).toEqual({ x: 0, y: 10 });",
        },
        {
          name: "alpha = 1 — joriy joylashuv",
          code: "expect(interpolatePosition({ x: 0, y: 10 }, { x: 8, y: 6 }, 1)).toEqual({ x: 8, y: 6 });",
        },
        {
          name: "alpha = 0,25 — yoʻlning choragi",
          code: "expect(interpolatePosition({ x: 0, y: 10 }, { x: 8, y: 6 }, 0.25)).toEqual({ x: 2, y: 9 });",
        },
        {
          name: "Dastlabki obyektlar oʻzgarmaydi",
          code: "const previous = { x: 1, y: 2 }; const current = { x: 5, y: 6 }; const result = interpolatePosition(previous, current, 0.5); expect(previous).toEqual({ x: 1, y: 2 }); expect(current).toEqual({ x: 5, y: 6 }); expect(result).not.toBe(previous); expect(result).not.toBe(current);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Oʻyin sikli qanday takrorlanuvchi qadamlardan iborat?",
      options: [
        "Kiritish (oʻyinchi nimani bosdi), yangilash (dunyoni oʻzgartirish) va chizish (ekranda koʻrsatish)",
        "Yuklash, saqlash va chiqish",
        "Faqat chizish",
        "Menyu, sozlamalar va titrlar",
      ],
      correct: 0,
      explanation:
        "Sikl soniyasiga oʻnlab marta takrorlanadi. Shu tufayli dunyo oʻzi “yashaydi”: dushmanlar harakatlanadi, taymerlar chiqillaydi, oʻyinchi esa istalgan paytda aralasha oladi.",
    },
    {
      prompt: "Belgilangan qadamli fizikaning asosiy afzalligi nimada?",
      options: [
        "Hisob-kitob natijasi har qanday kompyuterda va har qanday kadrlar chastotasida bir xil",
        "Oʻyin tezroq ishlaydi",
        "Kadrlarni chizish shart emas",
        "Xotira kerak emas",
      ],
      correct: 0,
      explanation:
        "Qadamlar doim bir xil uzunlikda boʻlsa, fizika oʻzini bir xil va oldindan aytib boʻladigan tarzda tutadi: oʻyin yozuvini takrorlash, katta pauzalarda devorlardan “oʻtib ketish”ning oldini olish va oʻyinchilar natijalarini halol solishtirish mumkin.",
    },
    {
      prompt: "Oʻyin siklidagi “oʻlim spirali” nima?",
      options: [
        "Bir qadamni hisoblash uning davomiyligidan uzoqroq vaqt oladi: vaqt jamgʻarmasi oʻsadi, sikl tobora koʻproq qadam qiladi va yanada sekinlashadi",
        "Oʻyinchini aylana boʻylab taʼqib qiladigan dushman",
        "Chizishdagi xato",
        "Qiyinlik rejimining nomi",
      ],
      correct: 0,
      explanation:
        "Davosi — `delta` ni cheklash: oʻyin sekinlashadi, lekin qotib qolmaydi. Bu odatiy yechim: kompyuter toʻxtab qolganidan koʻra dunyo bir lahzaga sekinroq yurgani yaxshi.",
    },
    {
      prompt: "Chizishda jamgʻarmadagi qadam ulushi `alpha` nima uchun ishlatiladi?",
      options: [
        "Fizikaning oldingi va joriy qadamlari orasidagi joylashuvni chizish va harakat ravon koʻrinishi uchun",
        "Ranglarni oʻzgartirish uchun",
        "Oʻyinni saqlash uchun",
        "Vaqtni sekinlashtirish uchun",
      ],
      correct: 0,
      explanation:
        "Monitorlar chastotasi (60, 144 Gs) fizika chastotasiga kamdan-kam toʻgʻri keladi. Interpolyatsiyasiz obyektlar siltanib harakatlanar edi: bir kadrda ikki qadam, boshqasida nol.",
    },
    {
      prompt: "Bunday siklda oʻyinni pauzaga qanday qoʻyish mumkin?",
      options: [
        "Kadrlarni chizishni davom ettirgan holda yangilashni chaqirmaslik (va jamgʻarmani toʻldirmaslik)",
        "Brauzerni toʻxtatish",
        "Barcha obyektlarni nolga tushirish",
        "Sahnani oʻchirish",
      ],
      correct: 0,
      explanation:
        "Chizish qoladi: pauza menyusini koʻrsatish kerak. Dunyo esa qotadi, chunki `update` chaqirilmaydi. Vaqtni sekinlashtirish `delta` ni birdan kichik songa koʻpaytirish bilan hosil boʻladi.",
    },
  ],
};
