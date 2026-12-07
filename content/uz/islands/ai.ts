import type { Island } from "@/content/island-schema";

export const aiIsland: Island = {
  track: "ai",
  name: "Sunʼiy intellekt oroli",
  boss: {
    name: "Ortiqcha oʻrganish bagi",
    phases: [
      {
        kind: "debug",
        id: "island-ai-boss-1",
        title: "Juda yaxshi baho",
        prompt:
          "Model 100% aniqlik oldi, lekin yangi maʼlumotlarda adashmoqda. Xato qatorni toping va tuzatishni tanlang.",
        code: [
          "const data = loadData();",
          "const [train, test] = split(data, 0.8);",
          "const model = fit(train);",
          "const score = evaluate(model, train);",
        ],
        bug: 3,
        fixes: [
          "const score = evaluate(model, test);",
          "const score = evaluate(train, model);",
          "const score = fit(test);",
        ],
        fix: 0,
        explanation:
          "Modelni u oʻrgangan maʼlumotlarning oʻzida tekshirish — oʻquvchiga javoblari bilan imtihon berish bilan barobar. Halol bahoni faqat test toʻplami beradi.",
      },
      {
        kind: "order",
        id: "island-ai-boss-2",
        title: "Oʻqitish sikli",
        prompt: "Oʻqitish siklini yigʻing: taxmin qilish, xatoni hisoblash, modelni tuzatish.",
        lines: [
          "for (let epoch = 0; epoch < 10; epoch++) {",
          "  const guess = model.predict(x);",
          "  const loss = lossOf(guess, y);",
          "  model.update(loss);",
          "}",
        ],
        explanation:
          "Har bir epoxa — bitta aylana: model bashorat qiladi, yoʻqotish funksiyasi u javobdan qanchalik uzoqligini aytadi, model esa vaznlarini tuzatadi.",
      },
    ],
  },
  stages: [
    [
      {
        kind: "scheme",
        id: "island-ai-1-1",
        title: "Model qanday oʻrganadi",
        prompt: "Mashinali oʻqitish qadamlarini tartib bilan joylang.",
        slots: [
          { label: "1-qadam", part: "Maʼlumot yigʻish" },
          { label: "2-qadam", part: "Modelni oʻqitish" },
          { label: "3-qadam", part: "Yangi maʼlumotda tekshirish" },
          { label: "4-qadam", part: "Bashorat qilish" },
        ],
        extras: ["Javoblarni qoʻlda tuzatish"],
        explanation:
          "Maʼlumotsiz oʻrganadigan narsa yoʻq, tekshiruvsiz esa modelga ishonib boʻlmaydi. Bashorat qilishga faqat tekshirilgan model qoʻyiladi.",
      },
      {
        kind: "order",
        id: "island-ai-1-2",
        title: "Gradient tushish",
        prompt: "Gradientga qarshi yuz marta kichik qadam tashlaydigan kodni yigʻing.",
        lines: [
          "let weight = 0;",
          "for (let step = 0; step < 100; step++) {",
          "  weight -= 0.1 * gradient(weight);",
          "}",
          "console.log(weight);",
        ],
        explanation:
          "Vazn sikldan oldin eʼlon qilinadi, sikl ichida gradientga qarshi suriladi, tushish tugagach esa sikldan keyin chop etiladi.",
      },
    ],
    [
      {
        kind: "debug",
        id: "island-ai-2-1",
        title: "Model aniqligi",
        prompt:
          "Model 50 ta misoldan 45 tasiga toʻgʻri javob berdi, lekin kod 0.9 ni chiqarmayapti. Xatoni toping va tuzatishni tanlang.",
        code: [
          "const right = 45;",
          "const total = 50;",
          "const accuracy = total / right;",
          "console.log(accuracy);",
        ],
        bug: 2,
        fixes: [
          "const accuracy = right / total;",
          "const accuracy = right - total;",
          "const accuracy = right * total;",
        ],
        fix: 0,
        explanation:
          "Aniqlik — toʻgʻri javoblar ulushi: toʻgʻrilari hammasiga boʻlinadi. 45 / 50 = 0.9, yaʼni 90%.",
      },
      {
        kind: "scheme",
        id: "island-ai-2-2",
        title: "Neyron orqali yoʻl",
        prompt: "Neyron kirish sonlari bilan nima qilishini tartib bilan joylang.",
        slots: [
          { label: "1-qadam", part: "Kirishlarni olish" },
          { label: "2-qadam", part: "Vaznlarga koʻpaytirish" },
          { label: "3-qadam", part: "Qoʻshib, siljishni qoʻshish" },
          { label: "4-qadam", part: "Faollashtirish funksiyasini qoʻllash" },
        ],
        extras: ["Kirishlarni saralash"],
        explanation:
          "Neyron har bir kirishni vaznlaydi, natijalarni siljish bilan qoʻshadi va yigʻindini faollashtirish funksiyasidan oʻtkazadi. Kirishlar tartibini u oʻzgartirmaydi.",
      },
    ],
    [
      {
        kind: "order",
        id: "island-ai-3-1",
        title: "Koddagi neyron",
        prompt: "ReLU faollashtirishli neyron funksiyasini yigʻing.",
        lines: [
          "function neuron(inputs, weights, bias) {",
          "  let sum = bias;",
          "  for (let i = 0; i < inputs.length; i++) {",
          "    sum += inputs[i] * weights[i];",
          "  }",
          "  return Math.max(0, sum);",
          "}",
        ],
        explanation:
          "Yigʻindi siljishdan boshlanadi, sikl har bir kirishni oʻz vazniga koʻpaytirib qoʻshadi, oxirida ReLU manfiy yigʻindini nolga almashtiradi.",
      },
    ],
  ],
};
