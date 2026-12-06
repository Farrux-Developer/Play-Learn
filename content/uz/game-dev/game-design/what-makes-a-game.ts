import type { Lesson } from "@/content/schema";

export const whatMakesAGame: Lesson = {
  id: "game-what-makes-a-game",
  slug: "what-makes-a-game",
  title: "Oʻyin nimalardan tashkil topgan",
  summary:
    "Maqsad, qoidalar va qayta aloqa: nega baʼzi mashgʻulotlar oʻyinga aylanadi, boshqalari esa yoʻq.",
  minutes: 40,
  tasks: [
    {
      id: "game-what-makes-a-game-1",
      type: "code",
      language: "javascript",
      title: "Oʻyinchiga ishora",
      prompt: `“Sonni top” oʻyinida kompyuter son oʻylaydi, oʻyinchi esa oʻz variantlarini aytadi. Har bir urinishdan soʻng **qayta aloqa**
(ishora) kerak. \`checkGuess(secret, guess)\` funksiyasini yozing: \`secret\` — oʻylangan son, \`guess\` — urinish. Satr qaytaring:
- \`"katta"\` — oʻylangan son aytilganidan **katta** boʻlsa (oʻyinchi kattaroq son aytishi kerak);
- \`"kichik"\` — oʻylangan son aytilganidan **kichik** boʻlsa;
- \`"topdingiz"\` — sonlar teng boʻlsa.`,
      hints: [
        'Avval tenglikka solishtiring: `if (guess === secret) return "topdingiz";`.',
        'Keyin: `guess < secret` boʻlsa, oʻylangan son katta va javob `"katta"`.',
      ],
      starter:
        'function checkGuess(secret, guess) {\n  // "katta", "kichik" yoki "topdingiz" ni qaytaring\n}\n',
      solution: `function checkGuess(secret, guess) {
  if (guess === secret) return "topdingiz";

  return guess < secret ? "katta" : "kichik";
}
`,
      tests: [
        {
          name: "Urinish oʻylangan sondan kichik — “katta” ishorasi",
          code: 'expect(checkGuess(50, 20)).toBe("katta");',
        },
        {
          name: "Urinish oʻylangan sondan katta — “kichik” ishorasi",
          code: 'expect(checkGuess(50, 80)).toBe("kichik");',
        },
        { name: "Sonlar teng — gʻalaba", code: 'expect(checkGuess(7, 7)).toBe("topdingiz");' },
      ],
    },
    {
      id: "game-what-makes-a-game-2",
      type: "code",
      language: "javascript",
      title: "Gʻalaba va magʻlubiyat shartlari",
      prompt: `Oʻyin qanday tugashini aniq aytishi kerak. Bizning oʻyinda oʻyinchi kristallar yigʻadi. Oʻyin holati —
\`{ lives, collected, target }\` obyekti: nechta jon qolgani, nechta kristall yigʻilgani va nechta yigʻish kerakligi.
\`gameStatus(state)\` funksiyasini yozing, u quyidagini qaytarsin:
- \`"win"\` — kamida \`target\` ta yigʻilgan boʻlsa (gʻalabani **birinchi** tekshiring);
- \`"lose"\` — jon qolmagan boʻlsa (\`lives <= 0\`);
- \`"playing"\` — qolgan barcha hollarda.`,
      hints: [
        "Uch shart tartib bilan tekshiriladi: gʻalaba, keyin magʻlubiyat, aks holda oʻyin davom etadi.",
        "Oʻyinchi oxirgi kristallni yigʻib, shu lahzada oxirgi jonini yoʻqotsa, gʻalaba hisoblanadi: shuning uchun u birinchi tekshiriladi.",
      ],
      starter: 'function gameStatus(state) {\n  // "win", "lose" yoki "playing" ni qaytaring\n}\n',
      solution: `function gameStatus(state) {
  if (state.collected >= state.target) return "win";
  if (state.lives <= 0) return "lose";

  return "playing";
}
`,
      tests: [
        {
          name: "Oʻyin davom etmoqda",
          code: 'expect(gameStatus({ lives: 3, collected: 4, target: 10 })).toBe("playing");',
        },
        {
          name: "Kerakli son yigʻildi — gʻalaba",
          code: 'expect(gameStatus({ lives: 1, collected: 10, target: 10 })).toBe("win");',
        },
        {
          name: "Jonlar tugadi — magʻlubiyat",
          code: 'expect(gameStatus({ lives: 0, collected: 4, target: 10 })).toBe("lose");',
        },
        {
          name: "Ikkalasi bir vaqtda bajarilsa, gʻalaba magʻlubiyatdan ustun",
          code: 'expect(gameStatus({ lives: 0, collected: 12, target: 10 })).toBe("win");',
        },
      ],
    },
    {
      id: "game-what-makes-a-game-3",
      type: "choice",
      title: "Oʻyinni oʻyin qiladigan narsa",
      prompt:
        "Oʻyin taʼrifiga kiradigan hamma narsani tanlang. Majburiy belgilar — oʻyinni chiroyli yoki qimmat qiladiganlari emas, balki ularsiz oʻyin oʻyin boʻlmay qoladiganlari.",
      options: [
        "Oʻyinchi intiladigan maqsad",
        "Maqsadga erishish yoʻllarini cheklaydigan qoidalar",
        "Qayta aloqa: oʻyinchi ishlar qanday ketayotganini koʻradi",
        "Uch oʻlchamli grafika",
        "Ixtiyoriy ishtirok: oʻyinni oʻz xohishi bilan oʻynashadi",
      ],
      correct: [0, 1, 2, 4],
      explanation:
        "Shashka hech qanday grafikasiz oʻynaladi, lekin maqsad, qoidalar, qayta aloqa va ixtiyoriyliksiz u oʻyin boʻlmas edi. Grafika, musiqa va syujet oʻyinni yaxshilaydi, lekin uni belgilamaydi.",
    },
  ],
  quiz: [
    {
      prompt: "Oʻyinga qoidalar nima uchun kerak?",
      options: [
        "Ular maqsadga erishish yoʻllarini cheklaydi va shu tufayli qiziqarli vazifa paydo boʻladi",
        "Ular faqat hakamlar uchun kerak",
        "Ular oʻyinni foydasiz uzaytiradi",
        "Ularsiz oʻyin tezroq boʻladi",
      ],
      correct: 0,
      explanation:
        "Hamma narsaga ruxsat boʻlsa, gʻalaba zerikarli: yugurishda shunchaki velosipedga oʻtirib olish mumkin. Cheklovlar sinov yaratadi, odamlar esa sinovni yengish uchun oʻynaydi.",
    },
    {
      prompt: "Oʻyinda qayta aloqa nima?",
      options: [
        "Oʻyinning oʻyinchi harakatiga har qanday javobi: tovush, ochkolar, animatsiya, ishora",
        "Qoʻllab-quvvatlash xizmatiga xat",
        "Dasturdagi xatolar roʻyxati",
        "Doʻkon saytidagi reyting",
      ],
      correct: 0,
      explanation:
        "Oʻyinchi harakati ish berganini va u qanchalik yaxshi ekanini darhol tushunishi kerak. Javobsiz oʻyin jonsiz va tushunarsiz tuyuladi.",
    },
    {
      prompt: "MDA modelida (mexanikalar, dinamika, estetika) “mexanikalar” nima?",
      options: [
        "Ishlab chiquvchi belgilagan qoidalar va harakatlar: sakrash, buyumlarni yigʻish, doʻkondagi narx",
        "Oʻyinchi his qiladigan tuygʻular",
        "Grafika va tovushlar",
        "Kompyuter protsessori",
      ],
      correct: 0,
      explanation:
        "Mexanikalar — “konstruktor detallari”. Oʻyin paytida ulardan dinamika (tizim va oʻyinchilarning xatti-harakati), yakunda esa estetika — odamlar aynan shu uchun oʻynaydigan kechinmalar paydo boʻladi.",
    },
    {
      prompt: "MDA modelida oʻyin estetikasi deb nimaga aytiladi?",
      options: [
        "Oʻyinchining his-tuygʻulari va kechinmalari: hayajon, tadqiqot, musobaqa, muloqot",
        "Menyuning tashqi koʻrinishi",
        "Oʻyin faylining hajmi",
        "Darajalar soni",
      ],
      correct: 0,
      explanation:
        "Yaxshi dizayner “oʻyinchi nimani his qilishi kerak?” degan savoldan boshlaydi, soʻng shuni keltirib chiqaradigan mexanikalarni tanlaydi.",
    },
    {
      prompt:
        "Nega oʻyinning birinchi prototipini qogʻozdan yoki oddiy shakllardan yasagan maʼqul?",
      options: [
        "Gʻoyani grafika va kodga haftalar sarflamasdan bir soatda tekshirish mumkin",
        "Qogʻoz oʻyinlar yaxshiroq sotiladi",
        "Grafika doim xalaqit beradi",
        "Doʻkonlarning qoidalari shuni talab qiladi",
      ],
      correct: 0,
      explanation:
        "Oddiy varianti qiziq boʻlmasa, chiroyli grafika uni qutqarmaydi. Gʻoyani erta bosqichda arzon tekshirish — dizaynning asosiy qoidasi.",
    },
  ],
};
