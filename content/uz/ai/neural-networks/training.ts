import type { Lesson } from "@/content/schema";

export const training: Lesson = {
  id: "ai-training",
  slug: "training",
  title: "Tarmoqni oʻqitish: yoʻqotish, haddan tashqari moslashish, regulyarizatsiya",
  summary:
    "Oʻqitishni qanday kuzatish, tarmoqning maʼlumotlarni yodlab olishiga yoʻl qoʻymaslik va vaqtida toʻxtash.",
  minutes: 50,
  tasks: [
    {
      id: "ai-training-1",
      type: "code",
      language: "javascript",
      title: "Kross-entropiya",
      prompt: `Tasniflashda xato koʻpincha MSE bilan emas, **kross-entropiya** bilan hisoblanadi: tarmoq toʻgʻri sinfga bergan
ehtimollik qancha kichik boʻlsa, jarima shuncha katta. Formula: \`−ln(p)\`, bu yerda \`p\` — toʻgʻri sinfning ehtimolligi.

\`crossEntropy(probs, targetIndex)\` funksiyasini yozing: \`probs\` — sinflar boʻyicha ehtimolliklar, \`targetIndex\` — toʻgʻri sinfning raqami.
Ehtimollik nol boʻlganda cheksizlik chiqmasligi uchun uni \`1e-12\` dan kichik olmang.`,
      hints: [
        "Natural logarifm — `Math.log`.",
        "Ehtimollikni pastdan cheklang: `Math.max(probs[targetIndex], 1e-12)`.",
      ],
      starter: "function crossEntropy(probs, targetIndex) {\n  // Kodingiz\n}\n",
      solution: `function crossEntropy(probs, targetIndex) {
  const p = Math.max(probs[targetIndex], 1e-12);

  return -Math.log(p);
}
`,
      tests: [
        {
          name: "Ikkilanayotgan tarmoq: 0.5 ehtimollik ln 2 ni beradi",
          code: "expect(crossEntropy([0.5, 0.5], 0)).toBeCloseTo(0.6931, 3);",
        },
        {
          name: "Ishonchi komil va haq tarmoq deyarli jarimalanmaydi",
          code: "expect(crossEntropy([0.99, 0.01], 0)).toBeCloseTo(0.01005, 4);",
        },
        {
          name: "Ishonchi komil, lekin nohaq tarmoq qattiq jarimalanadi",
          code: "expect(crossEntropy([0.01, 0.99], 0)).toBeGreaterThan(4);",
        },
        {
          name: "Nol ehtimollik cheksizlik bermaydi",
          code: "expect(Number.isFinite(crossEntropy([0, 1], 0))).toBe(true);",
        },
      ],
    },
    {
      id: "ai-training-2",
      type: "code",
      language: "javascript",
      title: "Misollar paketlari",
      prompt: `Maʼlumotlar tarmoqqa bittalab emas, **paketlar** (*batches*) bilan beriladi. \`toBatches(items, size)\` funksiyasini yozing: u massivni
tartibni saqlagan holda \`size\` tadan elementli qismlarga boʻladi. Oxirgi paket qisqaroq boʻlishi mumkin.`,
      hints: [
        "Massiv boʻylab `size` qadam bilan yuring: `for (let i = 0; i < items.length; i += size)`.",
        "Har bir paket — `items.slice(i, i + size)`.",
      ],
      starter: "function toBatches(items, size) {\n  // Paketlar massivini qaytaring\n}\n",
      solution: `function toBatches(items, size) {
  const batches = [];
  for (let i = 0; i < items.length; i += size) {
    batches.push(items.slice(i, i + size));
  }

  return batches;
}
`,
      tests: [
        {
          name: "Qoldiqsiz boʻlinadi",
          code: "expect(toBatches([1, 2, 3, 4], 2)).toEqual([[1, 2], [3, 4]]);",
        },
        {
          name: "Oxirgi paket qisqaroq",
          code: "expect(toBatches([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);",
        },
        {
          name: "Paket massivdan katta — bitta paket",
          code: "expect(toBatches([1, 2], 10)).toEqual([[1, 2]]);",
        },
        { name: "Boʻsh massiv — paketlar yoʻq", code: "expect(toBatches([], 3)).toEqual([]);" },
      ],
    },
    {
      id: "ai-training-3",
      type: "code",
      language: "javascript",
      title: "Erta toʻxtatish",
      prompt: `Tekshiruv maʼlumotlaridagi xato kamayib borar ekan, oʻqitish foyda beradi. U yaxshilanishdan toʻxtagach,
tarmoq oʻquv misollarini yodlay boshlaydi. **Erta toʻxtatish** qoidasi: xato ketma-ket \`patience\` ta epoxa davomida
yaxshilanmasa, oʻqitishni toʻxtatish.

\`earlyStopping(valLosses, patience)\` funksiyasini yozing. \`valLosses\` — har bir epoxadan keyingi tekshiruvdagi xato (raqamlar noldan boshlanadi).
Epoxalar boʻylab yuring: xato avvalgi eng yaxshisidan **qatʼiy kichik** boʻlsa, uning epoxasini eng yaxshi deb eslab qoling va kutish hisoblagichini nolga tushiring;
aks holda hisoblagichni oshiring. Hisoblagich \`patience\` ga yetishi bilan toʻxtang. \`{ bestEpoch, stopEpoch }\` ni qaytaring.
Toʻxtash roʻy bermagan boʻlsa, \`stopEpoch\` — oxirgi epoxaning raqami.`,
      hints: [
        "`let best = Infinity`, `let bestEpoch = 0`, `let waited = 0` ni eʼlon qiling.",
        "Toʻxtashda darhol `return { bestEpoch, stopEpoch: epoch };` qiling.",
        "Sikl toʻxtashsiz tugasa, `stopEpoch: valLosses.length - 1` ni qaytaring.",
      ],
      starter:
        "function earlyStopping(valLosses, patience) {\n  // { bestEpoch, stopEpoch } ni qaytaring\n}\n",
      solution: `function earlyStopping(valLosses, patience) {
  let best = Infinity;
  let bestEpoch = 0;
  let waited = 0;

  for (let epoch = 0; epoch < valLosses.length; epoch++) {
    if (valLosses[epoch] < best) {
      best = valLosses[epoch];
      bestEpoch = epoch;
      waited = 0;
    } else {
      waited += 1;
      if (waited >= patience) return { bestEpoch, stopEpoch: epoch };
    }
  }

  return { bestEpoch, stopEpoch: valLosses.length - 1 };
}
`,
      tests: [
        {
          name: "Xato 2-epoxada kamayishdan toʻxtadi",
          code: "expect(earlyStopping([1.0, 0.8, 0.7, 0.72, 0.75, 0.74, 0.6], 3)).toEqual({ bestEpoch: 2, stopEpoch: 5 });",
        },
        {
          name: "Xato muttasil kamayadi: toʻxtash shart emas",
          code: "expect(earlyStopping([1, 0.9, 0.8, 0.7], 2)).toEqual({ bestEpoch: 3, stopEpoch: 3 });",
        },
        {
          name: "Sabr 1 ga teng: birinchi yomonlashuvdayoq toʻxtash",
          code: "expect(earlyStopping([0.5, 0.4, 0.45, 0.3], 1)).toEqual({ bestEpoch: 1, stopEpoch: 2 });",
        },
        {
          name: "Bir xil xato yaxshilanish hisoblanmaydi",
          code: "expect(earlyStopping([0.5, 0.5, 0.5], 2)).toEqual({ bestEpoch: 0, stopEpoch: 2 });",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "Haddan tashqari moslashish nima?",
      options: [
        "Tarmoq oʻquv maʼlumotlarida aʼlo, yangilarida esa yomon ishlaydi, chunki misollarni yodlab olgan",
        "Tarmoq juda uzoq oʻqiydi va charchaydi",
        "Tarmoq juda kichik tanlanmada oʻqitilgan va umuman hech narsani bilmaydi",
        "Tarmoqqa haddan ziyod koʻp qatlam berilgan va u ishga tushmaydi",
      ],
      correct: 0,
      explanation:
        "Bu — biletlarni yodlab olgan oʻquvchi: tanish savollarga “besh”, yangilariga esa javob yoʻq. Haddan tashqari moslashish belgisi: oʻquv maʼlumotlaridagi xato kamayadi, tekshiruvdagisi esa oʻsadi.",
    },
    {
      prompt: "Xato grafiklarini kuzatib, haddan tashqari moslashishni qanday payqash mumkin?",
      options: [
        "Oʻquv maʼlumotlaridagi xato kamayishda davom etadi, tekshiruv maʼlumotlaridagisi esa oʻsa boshlaydi",
        "Ikkala xato ham bir xil oʻsadi",
        "Oʻquv maʼlumotlaridagi xato oʻsadi",
        "Grafiklar aynan ustma-ust tushadi",
      ],
      correct: 0,
      explanation:
        "Grafiklarning ajralib ketishi — asosiy signal: tarmoq tanish narsada yaxshilanadi, notanishda esa yomonlashadi.",
    },
    {
      prompt: "Haddan tashqari moslashishga qarshi kurashishda qaysi usullar yordam beradi?",
      options: [
        "Koʻproq maʼlumot, regulyarizatsiya (katta vaznlar uchun jarima), dropout, erta toʻxtatish",
        "Oʻqitish tezligini maksimal darajaga koʻtarish",
        "Tarmoqqa faqat bir xil misollarni koʻrsatish",
        "Tekshiruv maʼlumotlarini olib tashlash",
      ],
      correct: 0,
      explanation:
        "Bu usullarning barchasi tarmoqqa yodlashga xalaqit beradi: koʻproq xilma-xil misollar, murakkablik uchun jarimalar, neyronlarni tasodifiy “oʻchirish” (dropout) va vaqtida toʻxtash.",
    },
    {
      prompt: "Yetarlicha oʻrganmaslik nimani anglatadi?",
      options: [
        "Model juda sodda yoki kam oʻqigan va hatto oʻquv maʼlumotlarida ham yomon ishlaydi",
        "Model hamma narsada aʼlo ishlaydi",
        "Model maʼlumotlarni yodlab olgan",
        "Model faqat tekshiruv maʼlumotlarida ishlaydi",
      ],
      correct: 0,
      explanation:
        "Bu teskari muammo: xato oʻquv maʼlumotlarida ham, tekshiruvda ham katta. Moslashuvchanroq model yoki uzoqroq oʻqitish yordam beradi.",
    },
    {
      prompt: "Nega maʼlumotlar uch qismga boʻlinadi: oʻquv, validatsiya va test?",
      options: [
        "Oʻquv qismi — vaznlarni tanlash uchun, validatsiya qismi — sozlamalarni tanlash va erta toʻxtatish uchun, test qismi — yakuniy halol baho uchun",
        "Uch baravar koʻp maʼlumot olish uchun",
        "Bir vaqtda uchta tarmoqni oʻqitish uchun",
        "Bu faqat hisobot chiroyli chiqishi uchun kerak",
      ],
      correct: 0,
      explanation:
        "Tarmoq test maʼlumotlari boʻyicha sozlansa, ular “nomaʼlum” boʻlmay qoladi. Shuning uchun sozlamalar uchun validatsiya maʼlumotlari ishlatiladi, test maʼlumotlari esa yakuniy tekshiruvga asrab qoʻyiladi.",
    },
  ],
};
