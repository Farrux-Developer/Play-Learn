import type { Lesson } from "@/content/schema";

export const classificationMetrics: Lesson = {
  id: "ai-classification-metrics",
  slug: "classification-metrics",
  title: "Tasniflash va metrikalar",
  summary:
    "Eng yaqin qoʻshnilar algoritmi toifani qanday tanlaydi va javoblar sifatini qanday halol baholash mumkin.",
  minutes: 50,
  tasks: [
    {
      id: "ai-classification-metrics-1",
      type: "code",
      language: "javascript",
      title: "Obyektlar orasidagi masofa",
      prompt: `Obyektlar belgilar roʻyxati bilan tasvirlanadi, masalan \`[boʻy, vazn]\`. “Oʻxshashlik” — bu kichik
masofa. \`distance(a, b)\` funksiyasini yozing: bir xil uzunlikdagi ikki roʻyxat orasidagi Yevklid masofasi —
mos sonlar ayirmalari kvadratlari yigʻindisining ildizi.`,
      hints: [
        "Ikki belgi uchun bu Pifagor teoremasi: `Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2)`.",
        "Istalgan uzunlik uchun indekslarni sikl bilan aylanib chiqing va kvadratlar yigʻindisini toʻplang.",
      ],
      starter: "function distance(a, b) {\n  // Kodingiz\n}\n",
      solution: `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }

  return Math.sqrt(sum);
}
`,
      tests: [
        { name: "Misr uchburchagi 3-4-5", code: "expect(distance([0, 0], [3, 4])).toBe(5);" },
        {
          name: "Oʻzigacha boʻlgan masofa — 0",
          code: "expect(distance([2, 7, 1], [2, 7, 1])).toBe(0);",
        },
        { name: "Uchta belgi", code: "expect(distance([1, 2, 2], [0, 0, 0])).toBe(3);" },
        {
          name: "Masofa tartibga bogʻliq emas",
          code: "expect(distance([5, 1], [2, 5])).toBe(distance([2, 5], [5, 1]));",
        },
      ],
    },
    {
      id: "ai-classification-metrics-2",
      type: "code",
      language: "javascript",
      title: "Eng yaqin qoʻshnilar algoritmi",
      prompt: `k ta eng yaqin qoʻshni algoritmi (k-NN) yangi obyektning toifasini shunday aniqlaydi: eng yaqin \`k\` ta
oʻquv obyektini topadi va ular orasida eng koʻp uchraydigan toifani tanlaydi. \`distance\` funksiyasi tayyor.
\`knnPredict(points, labels, query, k)\` funksiyasini yozing: \`points\` — obyektlar roʻyxati, \`labels\` — ularning toifalari (xuddi shu tartibda),
\`query\` — yangi obyekt. Gʻolib chiqqan toifani qaytaring. (Testlarda durang yoʻq.)`,
      hints: [
        "Har bir nuqta uchun “soʻrovgacha masofa va yorliq” juftligini saqlang, masofa boʻyicha saralang va dastlabki `k` tasini oling.",
        "Ovozlar lugʻat-obyektda sanaladi: `votes[label] = (votes[label] ?? 0) + 1`.",
        "Gʻolib — eng koʻp ovoz olgan yorliq.",
      ],
      starter: `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(sum);
}

function knnPredict(points, labels, query, k) {
  // k ta eng yaqin qoʻshni orasida eng koʻp uchraydigan toifani qaytaring
}
`,
      solution: `function distance(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += (a[i] - b[i]) ** 2;
  }
  return Math.sqrt(sum);
}

function knnPredict(points, labels, query, k) {
  const neighbours = points
    .map((point, index) => ({ label: labels[index], dist: distance(point, query) }))
    .sort((first, second) => first.dist - second.dist)
    .slice(0, k);

  const votes = {};
  for (const { label } of neighbours) {
    votes[label] = (votes[label] ?? 0) + 1;
  }

  let best = neighbours[0].label;
  for (const label of Object.keys(votes)) {
    if (votes[label] > votes[best]) best = label;
  }
  return best;
}
`,
      tests: [
        {
          name: "“a” guruhi yonidagi nuqta",
          code: 'const points = [[1, 1], [1, 2], [2, 1], [8, 8], [9, 8], [8, 9]]; const labels = ["a", "a", "a", "b", "b", "b"]; expect(knnPredict(points, labels, [2, 2], 3)).toBe("a");',
        },
        {
          name: "“b” guruhi yonidagi nuqta",
          code: 'const points = [[1, 1], [1, 2], [2, 1], [8, 8], [9, 8], [8, 9]]; const labels = ["a", "a", "a", "b", "b", "b"]; expect(knnPredict(points, labels, [8, 7], 3)).toBe("b");',
        },
        {
          name: "Eng yaqin bitta qoʻshni emas, yaqinlarning koʻpchiligi yutadi",
          code: 'const points = [[0, 0], [3, 0], [3, 1], [30, 30]]; const labels = ["x", "y", "y", "x"]; expect(knnPredict(points, labels, [1, 0], 1)).toBe("x"); expect(knnPredict(points, labels, [1, 0], 3)).toBe("y");',
        },
      ],
    },
    {
      id: "ai-classification-metrics-3",
      type: "code",
      language: "javascript",
      title: "Aniqlik, toʻliqlik va toʻgʻrilik",
      prompt: `Spam tasniflagichining ishini baholang. Bir xil uzunlikdagi ikkita mantiqiy qiymatlar roʻyxati berilgan:
\`actual\` (aslida spammi?) va \`predicted\` (model “spam” dedimi?). Quyidagi obyektni qaytaradigan
\`metrics(actual, predicted)\` funksiyasini yozing:
- \`accuracy\` — toʻgʻri javoblar ulushi (toʻgʻrilik);
- \`precision\` — model spam deb atagan xatlar orasidagi haqiqiy spam ulushi (aniqlik);
- \`recall\` — barcha haqiqiy spam orasidan topilgan spam ulushi (toʻliqlik).

Boʻluvchi nol boʻlsa (model biror marta ham “spam” demagan yoki spam umuman yoʻq), \`NaN\` oʻrniga 0 qaytaring.`,
      hints: [
        "Toʻrtta sonni sanang: TP (spam va spam deb atalgan), FP (spam emas, lekin spam deb atalgan), FN (spam, lekin oʻtkazib yuborilgan), TN (spam emas va spam deb atalmagan).",
        "`accuracy = (TP + TN) / jami`, `precision = TP / (TP + FP)`, `recall = TP / (TP + FN)`.",
      ],
      starter:
        "function metrics(actual, predicted) {\n  // { accuracy, precision, recall } ni qaytaring\n}\n",
      solution: `function metrics(actual, predicted) {
  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  for (let i = 0; i < actual.length; i++) {
    if (actual[i] && predicted[i]) tp++;
    else if (!actual[i] && predicted[i]) fp++;
    else if (actual[i] && !predicted[i]) fn++;
    else tn++;
  }

  return {
    accuracy: (tp + tn) / actual.length,
    precision: tp + fp === 0 ? 0 : tp / (tp + fp),
    recall: tp + fn === 0 ? 0 : tp / (tp + fn),
  };
}
`,
      tests: [
        {
          name: "Aralash holat: ikkita toʻgʻri topilma, bitta oʻtkazib yuborish, bitta soxta xavotir",
          code: "const result = metrics([true, true, true, false, false], [true, true, false, true, false]); expect(result.accuracy).toBeCloseTo(0.6, 5); expect(result.precision).toBeCloseTo(2 / 3, 5); expect(result.recall).toBeCloseTo(2 / 3, 5);",
        },
        {
          name: "Mukammal tasniflagich",
          code: "expect(metrics([true, false, true], [true, false, true])).toEqual({ accuracy: 1, precision: 1, recall: 1 });",
        },
        {
          name: "Model doim “spam emas” deydi: toʻgʻrilik yuqori, toʻliqlik esa nol",
          code: "const actual = [true, false, false, false, false, false, false, false, false, false]; const result = metrics(actual, actual.map(() => false)); expect(result.accuracy).toBe(0.9); expect(result.recall).toBe(0); expect(result.precision).toBe(0);",
        },
      ],
    },
  ],
  quiz: [
    {
      prompt: "k ta eng yaqin qoʻshni algoritmi yangi obyektning toifasini qanday aniqlaydi?",
      options: [
        "Eng oʻxshash k ta oʻquv obyekti orasida koʻproq uchraydigan toifani tanlaydi",
        "Barcha nuqtalar orqali toʻgʻri chiziq oʻtkazadi",
        "Tasodifiy toifani tanlaydi",
        "Eng kam uchraydigan toifani oladi",
      ],
      correct: 0,
      explanation:
        "“Qoʻshnilaring kimligini ayt, men sening kimligingni aytaman”. Oʻqitishning oʻzi yoʻq: algoritm misollarni shunchaki saqlab qoʻyadi.",
    },
    {
      prompt: "Nega k-NN dan oldin belgilarni bir xil masshtabga keltirish kerak?",
      options: [
        "Katta sonli belgi masofada ustunlik qilmasligi uchun",
        "Maʼlumotlar kamroq joy egallashi uchun",
        "Barcha toifalar bir xil boʻlishi uchun",
        "Bu faqat regressiya uchun kerak",
      ],
      correct: 0,
      explanation:
        "Boʻy santimetrda, vazn esa tonnada oʻlchansa, masofani deyarli toʻliq boʻy belgilaydi. Normallashtirish belgilarning hissasini tenglashtiradi.",
    },
    {
      prompt:
        "Spam tasniflagichi 1000 ta xatdan 990 tasini toʻgʻri aniqlaydi, chunki u doim “spam emas” deb javob beradi, maʼlumotlarda esa spam 1%. Bu nimani anglatadi?",
      options: [
        "Model aʼlo: 99% aniqlik",
        "Toʻgʻrilik aldamchi: toʻliqlik nolga teng, birorta ham spam xat topilmagan",
        "Model haddan tashqari moslashib qolgan",
        "Maʼlumotlarni oʻchirish kerak",
      ],
      correct: 1,
      explanation:
        "Sinflar muvozanatsiz boʻlganda toʻgʻri javoblar ulushi deyarli hech narsa bildirmaydi. Kam uchraydigan sinf boʻyicha aniqlik va toʻliqlikka qarash kerak.",
    },
    {
      prompt: "Toʻliqlik (recall) nimani oʻlchaydi?",
      options: [
        "Model haqiqiy ijobiy holatlarning qancha ulushini topganini",
        "Model ijobiy deb atagan holatlarning qancha ulushi haqiqiy ekanini",
        "Jami nechta javob toʻgʻri boʻlganini",
        "Model qanchalik tez ishlashini",
      ],
      correct: 0,
      explanation:
        "Toʻliqlik “haqiqiy spamning qanchasini tutdik?” degan savolga javob beradi. U oʻtkazib yuborish qimmatga tushadigan hollarda, masalan, kasallikni izlashda muhim.",
    },
    {
      prompt: "Yuqori aniqlik (precision) qachon ayniqsa muhim?",
      options: [
        "Soxta xavotir qimmatga tushganda: masalan, haqiqiy xat spam sifatida oʻchib ketadi",
        "Maʼlumotlar kam boʻlganda",
        "Oʻqitishni tezlashtirish kerak boʻlganda",
        "Hech qachon: toʻgʻrilikning oʻzi yetarli",
      ],
      correct: 0,
      explanation:
        "Yuqori aniqlik “spam” deb atalgan narsa deyarli har doim chindan ham spam ekanini bildiradi. Aniqlik va toʻliqlik orasida odatda murosa izlashga toʻgʻri keladi.",
    },
  ],
};
