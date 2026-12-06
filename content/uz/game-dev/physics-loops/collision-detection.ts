import type { Lesson } from "@/content/schema";

const rectsOverlapCode = `function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
`;

export const collisionDetection: Lesson = {
  id: "game-collision-detection",
  slug: "collision-detection",
  title: "Toʻqnashuvlarni aniqlash",
  summary:
    "Oʻyin ikki buyum bir-biriga tekkanini qanday biladi: ramkalar, doiralar va juftliklarni birma-bir tekshirish.",
  minutes: 55,
  tasks: [
    {
      id: "game-collision-detection-1",
      type: "code",
      language: "javascript",
      title: "Toʻgʻri toʻrtburchaklar kesishadimi",
      prompt: `Toʻgʻri toʻrtburchak \`{ x, y, width, height }\` obyekti bilan berilgan, bu yerda \`(x, y)\` — koordinatalari **eng kichik** boʻlgan burchak. \`rectsOverlap(a, b)\` funksiyasini yozing:
toʻgʻri toʻrtburchaklar bir-birining ustiga tushsa, u \`true\`, aks holda \`false\` qaytaradi. Toʻgʻri toʻrtburchaklar ularning kesmalari
**X oʻqi boʻyicha ham, Y oʻqi boʻyicha ham** ustma-ust tushganda kesishadi. Ular faqat chetlari bilan tegib tursa, bu kesishish hisoblanmaydi.`,
      hints: [
        "X oʻqi boʻyicha kesmalar `a.x < b.x + b.width` **va** `a.x + a.width > b.x` boʻlganda ustma-ust tushadi.",
        "Y oʻqi uchun ham xuddi shunday, `y` va `height` bilan. Toʻrt shartni `&&` orqali birlashtiring.",
      ],
      starter: "function rectsOverlap(a, b) {\n  // true yoki false ni qaytaring\n}\n",
      solution: rectsOverlapCode,
      tests: [
        {
          name: "Ustma-ust tushgan toʻgʻri toʻrtburchaklar",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 2, y: 2, width: 4, height: 4 })).toBe(true);",
        },
        {
          name: "X oʻqi boʻyicha ajralgan",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 10, y: 0, width: 4, height: 4 })).toBe(false);",
        },
        {
          name: "Y oʻqi boʻyicha ajralgan (X boʻyicha ustma-ust)",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 1, y: 10, width: 4, height: 4 })).toBe(false);",
        },
        {
          name: "Chet bilan tegish — kesishish emas",
          code: "expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 4, y: 0, width: 4, height: 4 })).toBe(false); expect(rectsOverlap({ x: 0, y: 0, width: 4, height: 4 }, { x: 0, y: 4, width: 4, height: 4 })).toBe(false);",
        },
        {
          name: "Biri ikkinchisining ichida, istalgan tartibda",
          code: "const big = { x: 0, y: 0, width: 10, height: 10 }; const small = { x: 3, y: 3, width: 2, height: 2 }; expect(rectsOverlap(big, small)).toBe(true); expect(rectsOverlap(small, big)).toBe(true);",
        },
      ],
    },
    {
      id: "game-collision-detection-2",
      type: "code",
      language: "javascript",
      title: "Doiralar kesishadimi",
      prompt: `Doira \`{ x, y, radius }\` obyekti bilan berilgan, bu yerda \`(x, y)\` — markaz. Ikki doira markazlar orasidagi masofa **radiuslar yigʻindisidan kichik** boʻlganda kesishadi.
\`circlesOverlap(a, b)\` funksiyasini yozing. Kvadratlar yigʻindisidan ildiz chiqarish shart emas: kattaliklarning **kvadratlarini** solishtiring. Masofaning kvadrati \`dx * dx + dy * dy\` ga teng,
bu yerda \`dx\` va \`dy\` — markazlar koordinatalarining ayirmalari. Faqat bir-biriga tegib turgan doiralar kesishmaydi.`,
      hints: [
        "`const dx = a.x - b.x; const dy = a.y - b.y; const sum = a.radius + b.radius;`.",
        "Natija: `dx * dx + dy * dy < sum * sum`.",
      ],
      starter: "function circlesOverlap(a, b) {\n  // true yoki false ni qaytaring\n}\n",
      solution: `function circlesOverlap(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const radii = a.radius + b.radius;

  return dx * dx + dy * dy < radii * radii;
}
`,
      tests: [
        {
          name: "Doiralar ustma-ust tushadi",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 3 }, { x: 4, y: 0, radius: 3 })).toBe(true);",
        },
        {
          name: "Doiralar bir-biridan uzoqda",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 3 }, { x: 10, y: 0, radius: 3 })).toBe(false);",
        },
        {
          name: "Tegish — kesishish emas (masofa 5 = 2 + 3)",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 2 }, { x: 3, y: 4, radius: 3 })).toBe(false);",
        },
        {
          name: "Diagonal boʻylab joylashgan doiralar",
          code: "expect(circlesOverlap({ x: 0, y: 0, radius: 2 }, { x: 2, y: 2, radius: 1.5 })).toBe(true); expect(circlesOverlap({ x: 0, y: 0, radius: 1 }, { x: 2, y: 2, radius: 1 })).toBe(false);",
        },
        {
          name: "Markazi bir xil",
          code: "expect(circlesOverlap({ x: 5, y: 5, radius: 1 }, { x: 5, y: 5, radius: 4 })).toBe(true);",
        },
      ],
    },
    {
      id: "game-collision-detection-3",
      type: "code",
      language: "javascript",
      title: "Doira toʻgʻri toʻrtburchakka qarshi",
      prompt: `Dumaloq qahramon (doira) devorga (toʻgʻri toʻrtburchak) yaqinlashdi. \`circleHitsRect(circle, rect)\` funksiyasini yozing. Algoritm:
1. **Toʻgʻri toʻrtburchakning doira markaziga eng yaqin nuqtasini** toping: \`nearestX\` — \`rect.x\` va \`rect.x + rect.width\` orasiga “qisilgan” \`circle.x\`; \`nearestY\` — Y oʻqi boʻyicha xuddi shunday.
2. Doira markazidan shu nuqtagacha masofani (kvadratda) hisoblang.
3. U \`radius * radius\` dan **kichik** boʻlsa, doira toʻgʻri toʻrtburchak bilan kesishadi.

Qiymatni chegaralar orasiga “qisish”ga \`Math.max(min, Math.min(qiymat, max))\` yordam beradi.`,
      hints: [
        "`const nearestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));` va Y uchun ham shunday.",
        "Doira markazi toʻgʻri toʻrtburchak ichida boʻlsa, eng yaqin nuqta markazning oʻzi bilan ustma-ust tushadi, masofa 0 va natija `true`.",
      ],
      starter: "function circleHitsRect(circle, rect) {\n  // true yoki false ni qaytaring\n}\n",
      solution: `function circleHitsRect(circle, rect) {
  const nearestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.width));
  const nearestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.height));
  const dx = circle.x - nearestX;
  const dy = circle.y - nearestY;

  return dx * dx + dy * dy < circle.radius * circle.radius;
}
`,
      tests: [
        {
          name: "Doira markazi toʻgʻri toʻrtburchak ichida",
          code: "expect(circleHitsRect({ x: 5, y: 5, radius: 1 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(true);",
        },
        {
          name: "Doira yon tomondan ichkariga kiradi",
          code: "expect(circleHitsRect({ x: -2, y: 5, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(true);",
        },
        {
          name: "Doira yonida turibdi, lekin yetib bormagan",
          code: "expect(circleHitsRect({ x: -4, y: 5, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(false);",
        },
        {
          name: "Burchak yonida: doiraning ramkasi tegadi, doiraning oʻzi esa — yoʻq",
          code: "expect(circleHitsRect({ x: -2, y: -2, radius: 2.5 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(false); expect(circleHitsRect({ x: -2, y: -2, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(true);",
        },
        {
          name: "Tegish — kesishish emas",
          code: "expect(circleHitsRect({ x: -3, y: 5, radius: 3 }, { x: 0, y: 0, width: 10, height: 10 })).toBe(false);",
        },
        {
          name: "Katta doira kichik toʻgʻri toʻrtburchakni qoplaydi",
          code: "expect(circleHitsRect({ x: 5, y: 5, radius: 20 }, { x: 4, y: 4, width: 1, height: 1 })).toBe(true);",
        },
      ],
    },
    {
      id: "game-collision-detection-4",
      type: "code",
      language: "javascript",
      title: "Barcha juftliklar",
      prompt: `Sahnada buyumlar koʻp. \`findCollisions(objects)\` funksiyasini yozing. Har bir buyum — \`id\` maydonli toʻgʻri toʻrtburchak: \`{ id, x, y, width, height }\`.
Funksiya barcha kesishayotgan buyumlar uchun \`[idA, idB]\` juftliklari roʻyxatini qaytaradi. Har bir juftlikni **bir marta**, buyumlarning kirish roʻyxatidagi tartibida qaytarish kerak
(\`[idA, idB]\`, bu yerda \`A\` roʻyxatda \`B\` dan oldin turadi), buyumni oʻzi bilan tekshirish esa shart emas. \`rectsOverlap\` funksiyasi allaqachon yozilgan.`,
      hints: [
        "Ikkita ichma-ich sikl: tashqi `i` 0 dan, ichki `j` esa `i + 1` dan boshlanadi. Shunda har bir juftlik bir marta uchraydi va “buyum oʻzi bilan” juftliklari boʻlmaydi.",
        "`rectsOverlap(objects[i], objects[j])` boʻlsa, natijaga `[objects[i].id, objects[j].id]` ni qoʻshing.",
      ],
      starter: `${rectsOverlapCode}
function findCollisions(objects) {
  // [idA, idB] juftliklari roʻyxatini qaytaring
}
`,
      solution: `${rectsOverlapCode}
function findCollisions(objects) {
  const pairs = [];
  for (let i = 0; i < objects.length; i++) {
    for (let j = i + 1; j < objects.length; j++) {
      if (rectsOverlap(objects[i], objects[j])) {
        pairs.push([objects[i].id, objects[j].id]);
      }
    }
  }

  return pairs;
}
`,
      tests: [
        {
          name: "Uch buyumdan bitta kesishuvchi juftlik",
          code: "const objects = [{ id: 'a', x: 0, y: 0, width: 4, height: 4 }, { id: 'b', x: 3, y: 3, width: 4, height: 4 }, { id: 'c', x: 20, y: 20, width: 2, height: 2 }]; expect(findCollisions(objects)).toEqual([['a', 'b']]);",
        },
        {
          name: "Zanjir: a b bilan va b c bilan, lekin a c bilan emas",
          code: "const objects = [{ id: 'a', x: 0, y: 0, width: 4, height: 4 }, { id: 'b', x: 3, y: 0, width: 4, height: 4 }, { id: 'c', x: 6, y: 0, width: 4, height: 4 }]; expect(findCollisions(objects)).toEqual([['a', 'b'], ['b', 'c']]);",
        },
        {
          name: "Uchalasi ham kesishadi: uch juftlik, har biri bir marta",
          code: "const objects = [{ id: 'a', x: 0, y: 0, width: 5, height: 5 }, { id: 'b', x: 1, y: 1, width: 5, height: 5 }, { id: 'c', x: 2, y: 2, width: 5, height: 5 }]; expect(findCollisions(objects)).toEqual([['a', 'b'], ['a', 'c'], ['b', 'c']]);",
        },
        {
          name: "Boʻsh roʻyxat va bitta buyum",
          code: "expect(findCollisions([])).toEqual([]); expect(findCollisions([{ id: 'a', x: 0, y: 0, width: 1, height: 1 }])).toEqual([]);",
        },
      ],
    },
    {
      id: "game-collision-detection-5",
      type: "number",
      title: "Nechta tekshiruv",
      prompt: `Sahnada 100 ta buyum bor va har birini boshqa har biri bilan toʻqnashuvga tekshirish kerak. Har bir juftlik bir marta tekshiriladi.
Fizikaning bir qadamida nechta juftlikni tekshirishga toʻgʻri keladi? (Maslahat: birinchi buyumning 99 ta “sherigi” bor, ikkinchisida 98 ta yangisi qoldi, uchinchisida 97 ta va hokazo.)`,
      answer: 4950,
      explanation:
        "99 + 98 + … + 1 yigʻindisi 100 × 99 ÷ 2 = 4950 ga teng. Umumiy formula: n × (n − 1) ÷ 2. 1000 ta buyum uchun bu har qadamda 499 500 juftlik, soniyasiga 60 marta. Shuning uchun katta sahnalar uchun aniq uzoqda turgan buyumlarni saralab tashlash usullari oʻylab topiladi (modulning oxirgi darsida).",
    },
  ],
  quiz: [
    {
      prompt:
        "Nega toʻqnashuvlarni tekshirish uchun modelning aniq shakli emas, oddiy shakllar (ramkalar, doiralar) ishlatiladi?",
      options: [
        "Oddiy shakllar yuzlab marta tezroq hisoblanadi, oʻyin uchun esa ularning aniqligi odatda yetarli",
        "Aniq shaklni chizib boʻlmaydi",
        "Brauzer shuni talab qiladi",
        "Chunki haqiqiy toʻqnashuvlar aniq boʻlmaydi",
      ],
      correct: 0,
      explanation:
        "Minglab uchburchakdan iborat modelni soniyasiga 60 marta juftlab solishtirib boʻlmaydi. Shuning uchun buyum atrofida soddaroq “koʻrinmas ramka” quriladi va ramkalar toʻqnashtiriladi. Baʼzan faqat ramkalari kesishgan juftliklar uchun aniq tekshiruv qoʻshiladi.",
    },
    {
      prompt: "Tomonlari oʻqlar boʻylab joylashgan ikki toʻgʻri toʻrtburchak qachon kesishadi?",
      options: [
        "Ularning kesmalari X oʻqi boʻyicha ham, Y oʻqi boʻyicha ham ustma-ust tushganda",
        "X oʻqi yoki Y oʻqi boʻyicha ustma-ust tushganda (bittasi yetarli)",
        "Yuzalari bir xil boʻlganda",
        "Umumiy burchagi boʻlganda",
      ],
      correct: 0,
      explanation:
        "Ular loaqal bitta oʻq boʻyicha “ajralgan” boʻlsa (biri butunlay ikkinchisidan chapda yoki yuqorida), kesishish yoʻq. Shuning uchun shart ikkala oʻq boʻyicha bir vaqtda mos kelishni talab qiladi: `||` emas, `&&`.",
    },
    {
      prompt: "Nega doiralarni tekshirishda masofalarning oʻzi emas, kvadratlari solishtiriladi?",
      options: [
        "Kvadrat ildiz hisoblamaslik uchun: u sekinroq, solishtirish natijasi esa bir xil",
        "Chunki masofani hisoblab boʻlmaydi",
        "Chunki kvadratlar doim kattaroq",
        "Yozuv chiroyli boʻlishi uchun",
      ],
      correct: 0,
      explanation:
        "Bir musbat son boshqasidan kichik boʻlsa, ularning kvadratlari ham xuddi shunday bogʻlangan. Toʻqnashuv tekshiruvida ildiz bir kadrda minglab marta chaqiriladi, shuning uchun tejam seziladi.",
    },
    {
      prompt: "Oʻyin fizikasida “tunnellanish” nima?",
      options: [
        "Tez kichik buyum bir qadamda yupqa devordan uchib oʻtadi va u bilan biror marta ham kesishmaydi",
        "Yer osti darajasi",
        "Teksturalarni yuklash xatosi",
        "Chizishni tezlashtirish usuli",
      ],
      correct: 0,
      explanation:
        "Oʻq bir qadamda 10 birlik uchsa, devor qalinligi esa 2 boʻlsa, bir qadamda oʻq devor oldida, keyingisida esa allaqachon uning ortida boʻladi. Buni qisqa qadamlar, qalin devorlar yoki butun bosib oʻtilgan yoʻlni nur bilan tekshirish orqali davolashadi.",
    },
    {
      prompt:
        "Nega katta sahnalarda buyumlarning barcha juftliklarini birma-bir tekshirish sekinlashadi?",
      options: [
        "Juftliklar soni buyumlar sonining kvadrati kabi oʻsadi: 100 ta buyum 4950 juftlik, 1000 tasi esa deyarli 500 ming juftlik beradi",
        "Juftliklarni kompyuterda sanab boʻlmaydi",
        "Juftliklar soni har bir buyum bilan bittaga oʻsadi",
        "Katta sahnalar qoʻllab-quvvatlanmaydi",
      ],
      correct: 0,
      explanation:
        "Buyumlar sonini ikki baravar oshirish tekshiruvlar sonini taxminan toʻrt baravar koʻpaytiradi. Shuning uchun katta oʻyinlarda makon kataklarga boʻlinadi va faqat yaqin qoʻshnilar tekshiriladi.",
    },
  ],
};
