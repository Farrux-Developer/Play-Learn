import type { Lesson } from "@/content/schema";

// A ball in a 100 × 80 box, with any of its fields overridden.
const makeBall = `const makeBall = (props) => ({ x: 50, y: 40, vx: 0, vy: 0, radius: 2, ...props });`;

// The wall every push-out test starts from: it covers x 10..20 and y 10..20.
const wallAndOverlaps = `const wall = { x: 10, y: 10, width: 10, height: 10 }; const overlaps = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;`;

export const collisionResponse: Lesson = {
  id: "game-collision-response",
  slug: "collision-response",
  title: "Toʻqnashuvlarga javob",
  summary:
    "Toʻqnashuv topilgandan keyin nima qilish kerak: sapchish, devordan itarib chiqarish va jismlar orasida harakat almashinuvi.",
  minutes: 60,
  tasks: [
    {
      id: "game-collision-response-1",
      type: "code",
      language: "javascript",
      title: "Qutidagi toʻp",
      prompt: `\`{ x, y, vx, vy, radius }\` toʻpi \`(0, 0)\` dan \`(width, height)\` gacha boʻlgan toʻgʻri toʻrtburchak quti ichida uchib yuradi (Y oʻqi ekrandagidek pastga yoʻnalgan).
\`bounceOffWalls(ball, width, height, restitution)\` funksiyasini yozing. Toʻp devordan tashqariga chiqsa, ikki ishni bajaring:
1. **uni joyiga qaytaring**: markaz toʻp devorga ichkaridan tegib turadigan qilib suriladi (masalan, chap devorda \`x = radius\`);
2. **tezlikni teskariga buring** — uni \`-restitution\` ga (elastiklik koeffitsiyentiga) koʻpaytirib, **lekin faqat toʻp devor tomonga uchayotgan boʻlsa**. U allaqachon devordan uzoqlashayotgan boʻlsa, tezlik oʻzgarmaydi.

Toʻrt devorni tekshiring: chap, oʻng, yuqori va pastki. Funksiya toʻpni joyida oʻzgartiradi.`,
      hints: [
        "Chap devor: `if (ball.x - ball.radius < 0) { ball.x = ball.radius; if (ball.vx < 0) ball.vx = -ball.vx * restitution; }`.",
        "Oʻng devor: `ball.x + ball.radius > width`, joylashuv `width - ball.radius`, tezlikni `ball.vx > 0` boʻlganda teskariga buramiz. Y oʻqi uchun hammasi xuddi shunday, faqat `height` bilan.",
      ],
      starter: "function bounceOffWalls(ball, width, height, restitution) {\n  // Kodingiz\n}\n",
      solution: `function bounceOffWalls(ball, width, height, restitution) {
  if (ball.x - ball.radius < 0) {
    ball.x = ball.radius;
    if (ball.vx < 0) ball.vx = -ball.vx * restitution;
  } else if (ball.x + ball.radius > width) {
    ball.x = width - ball.radius;
    if (ball.vx > 0) ball.vx = -ball.vx * restitution;
  }

  if (ball.y - ball.radius < 0) {
    ball.y = ball.radius;
    if (ball.vy < 0) ball.vy = -ball.vy * restitution;
  } else if (ball.y + ball.radius > height) {
    ball.y = height - ball.radius;
    if (ball.vy > 0) ball.vy = -ball.vy * restitution;
  }
}
`,
      tests: [
        {
          name: "Chap devordan sapchish",
          code: `${makeBall} const ball = makeBall({ x: 1, vx: -10 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.x).toBe(2); expect(ball.vx).toBe(5);`,
        },
        {
          name: "Oʻng devordan sapchish",
          code: `${makeBall} const ball = makeBall({ x: 99, vx: 10 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.x).toBe(98); expect(ball.vx).toBe(-5);`,
        },
        {
          name: "Yuqori devordan yoʻqotishsiz sapchish",
          code: `${makeBall} const ball = makeBall({ y: 1, vy: -20 }); bounceOffWalls(ball, 100, 80, 1); expect(ball.y).toBe(2); expect(ball.vy).toBe(20);`,
        },
        {
          name: "Pastki devordan (poldan) sapchish",
          code: `${makeBall} const ball = makeBall({ y: 79, vy: 20 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.y).toBe(78); expect(ball.vy).toBe(-10);`,
        },
        {
          name: "Burchakda ikkala oʻq ham ishlaydi",
          code: `${makeBall} const ball = makeBall({ x: 1, y: 79, vx: -10, vy: 20 }); bounceOffWalls(ball, 100, 80, 0.5); expect([ball.x, ball.y, ball.vx, ball.vy]).toEqual([2, 78, 5, -10]);`,
        },
        {
          name: "Quti oʻrtasida hech narsa oʻzgarmaydi",
          code: `${makeBall} const ball = makeBall({ vx: 3, vy: -4 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball).toEqual({ x: 50, y: 40, vx: 3, vy: -4, radius: 2 });`,
        },
        {
          name: "Devordan allaqachon uzoqlashayotgan toʻp ikkinchi marta burilmaydi",
          code: `${makeBall} const ball = makeBall({ x: 1, vx: 10 }); bounceOffWalls(ball, 100, 80, 0.5); expect(ball.x).toBe(2); expect(ball.vx).toBe(10);`,
        },
        {
          name: "Nol elastiklik: toʻp devor yonida toʻxtaydi",
          code: `${makeBall} const ball = makeBall({ x: 1, vx: -10 }); bounceOffWalls(ball, 100, 80, 0); expect(ball.vx).toBeCloseTo(0, 10);`,
        },
      ],
    },
    {
      id: "game-collision-response-2",
      type: "code",
      language: "javascript",
      title: "Devordan itarib chiqarish",
      prompt: `Toʻgʻri toʻrtburchak qahramon \`mover\` qoʻzgʻalmas \`wall\` devoriga “botib ketdi” (ikkalasi ham — \`{ x, y, width, height }\`, Y oʻqi pastga yoʻnalgan). \`resolveRectOverlap(mover, wall)\` funksiyasini yozing:
qahramonni **eng qisqa yoʻl bilan** itarib chiqaring. Algoritm:
1. Har bir oʻq boʻyicha kesishish chuqurligini toping: \`overlapX = Math.min(mover.x + mover.width, wall.x + wall.width) - Math.max(mover.x, wall.x)\`; \`overlapY\` — \`y\` va \`height\` uchun xuddi shunday.
2. \`overlapX <= 0\` yoki \`overlapY <= 0\` boʻlsa, kesishish yoʻq: hech narsani oʻzgartirmang.
3. Aks holda qahramonni kesishish **kichikroq** boʻlgan oʻq boʻyicha shu kesishish miqdoriga suring. Yoʻnalish: devor markazidan nariga (qahramon markazi devor markazidan chapda boʻlsa, chapga, aks holda oʻngga suramiz; Y oʻqi uchun: yuqorida boʻlsa — yuqoriga, aks holda pastga).

Faqat \`mover\` ni oʻzgartiring; devor qoʻzgʻalmas.`,
      hints: [
        "Qahramonning X boʻyicha markazi: `mover.x + mover.width / 2`, devor markazi: `wall.x + wall.width / 2`. Birinchisi kichik boʻlsa, siljish manfiy.",
        "Avval `overlapX < overlapY` ni solishtiring: shunday boʻlsa, `mover.x` ni, aks holda `mover.y` ni oʻzgartiring.",
      ],
      starter: "function resolveRectOverlap(mover, wall) {\n  // Kodingiz\n}\n",
      solution: `function resolveRectOverlap(mover, wall) {
  const overlapX =
    Math.min(mover.x + mover.width, wall.x + wall.width) - Math.max(mover.x, wall.x);
  const overlapY =
    Math.min(mover.y + mover.height, wall.y + wall.height) - Math.max(mover.y, wall.y);

  if (overlapX <= 0 || overlapY <= 0) return;

  if (overlapX < overlapY) {
    const fromLeft = mover.x + mover.width / 2 < wall.x + wall.width / 2;
    mover.x += fromLeft ? -overlapX : overlapX;
  } else {
    const fromTop = mover.y + mover.height / 2 < wall.y + wall.height / 2;
    mover.y += fromTop ? -overlapY : overlapY;
  }
}
`,
      tests: [
        {
          name: "Qahramon devorga chapdan kirdi: chapga itarib chiqariladi",
          code: `${wallAndOverlaps} const mover = { x: 2, y: 12, width: 10, height: 4 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 0, y: 12, width: 10, height: 4 });`,
        },
        {
          name: "Qahramon oʻngdan kirdi: oʻngga itarib chiqariladi",
          code: `${wallAndOverlaps} const mover = { x: 18, y: 12, width: 6, height: 4 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 20, y: 12, width: 6, height: 4 });`,
        },
        {
          name: "Qahramon devorga yuqoridan tushdi: yuqoriga itarib chiqariladi",
          code: `${wallAndOverlaps} const mover = { x: 12, y: 2, width: 4, height: 10 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 12, y: 0, width: 4, height: 10 });`,
        },
        {
          name: "Qahramon pastdan kirdi: pastga itarib chiqariladi",
          code: `${wallAndOverlaps} const mover = { x: 12, y: 18, width: 4, height: 6 }; resolveRectOverlap(mover, wall); expect(mover).toEqual({ x: 12, y: 20, width: 4, height: 6 });`,
        },
        {
          name: "Itarib chiqarilgandan soʻng kesishish yoʻq, devor esa qimirlamagan",
          code: `${wallAndOverlaps} const movers = [{ x: 2, y: 12, width: 10, height: 4 }, { x: 18, y: 12, width: 6, height: 4 }, { x: 12, y: 2, width: 4, height: 10 }, { x: 12, y: 18, width: 4, height: 6 }]; for (const mover of movers) { resolveRectOverlap(mover, wall); expect(overlaps(mover, wall)).toBe(false); } expect(wall).toEqual({ x: 10, y: 10, width: 10, height: 10 });`,
        },
        {
          name: "Kesishishsiz (va tegib turganda) hech narsa oʻzgarmaydi",
          code: `${wallAndOverlaps} const far = { x: 0, y: 0, width: 5, height: 5 }; const touching = { x: 0, y: 10, width: 10, height: 10 }; resolveRectOverlap(far, wall); resolveRectOverlap(touching, wall); expect(far).toEqual({ x: 0, y: 0, width: 5, height: 5 }); expect(touching).toEqual({ x: 0, y: 10, width: 10, height: 10 });`,
        },
      ],
    },
    {
      id: "game-collision-response-3",
      type: "order",
      title: "Toʻqnashuvni qayta ishlash tartibi",
      prompt:
        "Toʻqnashuvni qayta ishlash qadamlarini oʻyin ularni fizikaning bir qadamida bajaradigan tartibda joylashtiring.",
      items: [
        "Kesishayotgan buyumlarni topish (aniqlash)",
        "Buyumlarni kesishishdan eng qisqa yoʻl bilan itarib chiqarish",
        "Tezliklarni oʻzgartirish: toʻxtatish, sapchitish yoki harakatni uzatish",
        "Oʻyinga hodisa haqida xabar berish: tovush, zarar, ochkolar",
      ],
      explanation:
        "Avval toʻqnashuv borligini bilish kerak. Soʻng buyumlar bir-birida tiqilib qolmasligi uchun joylashuv tuzatiladi. Shundan keyin tezliklar oʻzgaradi (aks holda buyum devorni “bosishda” davom etadi). Oxirida oʻyin uchun oqibatlar keladi: zarba tovushi, zarar, ochkolar.",
    },
    {
      id: "game-collision-response-4",
      type: "code",
      language: "javascript",
      title: "Bir chiziqdagi bilyard",
      prompt: `Ikki shar bir toʻgʻri chiziq boʻylab dumalab, elastik toʻqnashadi. \`m1\`, \`m2\` massalari va zarbagacha boʻlgan \`v1\`, \`v2\` tezliklari maʼlum (ishora yoʻnalishni koʻrsatadi).
\`elasticCollision1D(m1, v1, m2, v2)\` funksiyasini yozing: u impuls va energiyaning saqlanishidan kelib chiqadigan formulalar boʻyicha \`[yangi v1, yangi v2]\` massivini qaytaradi:
\`\`\`
yangi v1 = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2)
yangi v2 = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2)
\`\`\``,
      hints: [
        "Avval `total = m1 + m2` ni saqlang, soʻng ikki formulani hisoblab, ularni massivda qaytaring.",
        "Tekshiruv: massalar teng boʻlsa, sharlar shunchaki tezliklarini almashadi.",
      ],
      starter:
        "function elasticCollision1D(m1, v1, m2, v2) {\n  // [yangi v1, yangi v2] ni qaytaring\n}\n",
      solution: `function elasticCollision1D(m1, v1, m2, v2) {
  const total = m1 + m2;
  const newV1 = ((m1 - m2) * v1 + 2 * m2 * v2) / total;
  const newV2 = ((m2 - m1) * v2 + 2 * m1 * v1) / total;

  return [newV1, newV2];
}
`,
      tests: [
        {
          name: "Teng massalar tezliklarini almashadi",
          code: "expect(elasticCollision1D(1, 5, 1, -3)).toEqual([-3, 5]);",
        },
        {
          name: "Ogʻir shar (3) tinch turgan yengil sharga (1) uriladi",
          code: "expect(elasticCollision1D(3, 4, 1, 0)).toEqual([2, 6]);",
        },
        {
          name: "Yengil shar ogʻiridan sapchib qaytadi",
          code: "expect(elasticCollision1D(1, 4, 3, 0)).toEqual([-2, 2]);",
        },
        {
          name: "Impuls va energiya saqlanadi",
          code: "const [a, b] = elasticCollision1D(2, 3, 5, -1); expect(2 * a + 5 * b).toBeCloseTo(2 * 3 + 5 * -1, 10); expect(0.5 * 2 * a * a + 0.5 * 5 * b * b).toBeCloseTo(0.5 * 2 * 9 + 0.5 * 5 * 1, 10);",
        },
        {
          name: "Nisbiy tezlik ishorasini oʻzgartiradi (elastik zarba)",
          code: "const [a, b] = elasticCollision1D(2, 3, 5, -1); expect(b - a).toBeCloseTo(-(-1 - 3), 10);",
        },
        {
          name: "Ulkan massa devor kabi ishlaydi",
          code: "const [a, b] = elasticCollision1D(1, 10, 1e9, 0); expect(a).toBeCloseTo(-10, 4); expect(b).toBeCloseTo(0, 4);",
        },
      ],
    },
    {
      id: "game-collision-response-5",
      type: "number",
      title: "Balandlik boʻyicha elastiklik",
      prompt: `Toʻp 10 metr balandlikdan tashlandi va polga urilgandan soʻng 2,5 metrga sapchidi. Bu zarbaning elastiklik koeffitsiyenti (\`restitution\`) nechaga teng?
Maslahat: koʻtarilish balandligi tezlikning **kvadratiga** mutanosib, elastiklik koeffitsiyenti esa — zarbadan keyingi va oldingi tezliklar nisbati.`,
      answer: 0.5,
      tolerance: 0.01,
      explanation:
        "Balandlik tezlikning kvadratiga mutanosib, shuning uchun balandliklar nisbati koeffitsiyentning kvadratiga teng: 2,5 ÷ 10 = 0,25 = e². Demak, e = √0,25 = 0,5. Zarbadan keyingi tezlik ikki baravar kichik, sapchish esa toʻrt baravar past.",
    },
  ],
  quiz: [
    {
      prompt: "Elastiklik koeffitsiyentining 0 va 1 qiymatlari nimani anglatadi?",
      options: [
        "0 — buyum umuman sapchimaydi (loydek), 1 — yoʻqotishsiz mukammal elastik sapchish",
        "0 — eng ogʻir buyum, 1 — eng yengili",
        "0 — buyum koʻrinmaydi, 1 — koʻrinadi",
        "Farqi yoʻq: bu bir xil narsa",
      ],
      correct: 0,
      explanation:
        "Zarbadan keyingi tezlik zarbagacha boʻlgan tezlikning koeffitsiyentga koʻpaytmasiga teng. Oʻyinlarda u koʻz bilan chamalab tanlanadi: 0,3 — lanj toʻp, 0,6 — jonli, 0,9 — juda sakrovchan.",
    },
    {
      prompt:
        "Nega devordan sapchishda tezlik faqat buyum devor TOMONGA uchayotgandagina teskariga buriladi?",
      options: [
        "Aks holda shar devor “ichida” ekan, tezlik har kadrda buriladi, shar titray boshlaydi va yopishib qoladi",
        "Xotirani tejash uchun",
        "Chunki aks holda toʻp tezlashadi",
        "Bu faqat chiroy uchun kerak",
      ],
      correct: 0,
      explanation:
        "Joylashuvni biz allaqachon tuzatdik, shuning uchun ikkinchi burish ortiqcha: u toʻpni yana devorga qaytarar edi. Tezlik ishorasi boʻyicha oddiy shart muammoni hal qiladi.",
    },
    {
      prompt: "Toʻgʻri toʻrtburchak devordan qaysi oʻq boʻylab itarib chiqariladi?",
      options: [
        "Kesishish kichikroq boʻlgan oʻq boʻylab: bu tashqariga eng qisqa yoʻl",
        "Doim gorizontal boʻyicha",
        "Doim vertikal boʻyicha",
        "Kesishish kattaroq boʻlgan oʻq boʻylab",
      ],
      correct: 0,
      explanation:
        "Qahramon devorga yon tomondan 2 birlik va pastga 8 birlik kirgan boʻlsa, uni 8 birlik yuqoriga emas, 2 birlik yonga itarib chiqarish osonroq: aks holda u kutilmagan masofaga “teleportatsiya” boʻladi.",
    },
    {
      prompt: "Ikki sharning elastik toʻqnashuvida nima saqlanadi?",
      options: [
        "Umumiy impuls (massa × tezlik) va umumiy harakat energiyasi",
        "Faqat sharlarning rangi",
        "Har bir sharning tezligi",
        "Hech narsa: ular doim toʻxtaydi",
      ],
      correct: 0,
      explanation:
        "Yangi tezliklar formulalari aynan shu ikki “saqlanish qonuni”dan kelib chiqadi. Energiyaning bir qismi issiqlik va deformatsiyaga ketsa (zarba noelastik), 1 dan kichik elastiklik koeffitsiyenti ishlatiladi.",
    },
    {
      prompt: "Yengil shar juda ogʻir qoʻzgʻalmas sharga urilsa, nima boʻladi?",
      options: [
        "Yengili deyarli oʻsha tezlikda orqaga sapchiydi, ogʻiri esa deyarli qimirlamaydi",
        "Ogʻiri uchib ketadi, yengili esa joyida qoladi",
        "Ikkalasi ham toʻxtaydi",
        "Ikkalasi ham bir xil tezlikda oldinga uchadi",
      ],
      correct: 0,
      explanation:
        "Bunday ogʻir buyum mohiyatan devor. Aynan shuning uchun qoʻzgʻalmas devorlardan sapchish uchun oddiy `−v × e` formulasidan foydalanish mumkin: massasi cheksiz devor qimirlamaydi.",
    },
  ],
};
