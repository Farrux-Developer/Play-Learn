import type { GameWords } from "@/content/game-schema";

const gameDev: GameWords = {
  island: "game-dev",
  stages: [
    {
      title: "Gravitatsiya",
      goal: "Gravitatsiya va sakrash tezligini shunday tanlang: robot toʻsinga tegmasdan uzoqdagi platformaga qoʻnsin.",
      beats: [
        "Oʻyinda gravitatsiya shunchaki son: narsa har soniyada qanchalik tezroq tushishi, m/s² da. Oyda bu 1,6, Marsda 3,7, Yerda 9,8, Yupiterda 24,8. Son qancha katta boʻlsa, sakrash shuncha tez pastga qaytadi.",
        "Sakrash tezligi — robot yerdan yuqoriga qanchalik tez uzilishi. Gravitatsiya bu tezlikni asta-sekin olib qoʻyadi: robot sekinlashadi, yoyning eng yuqori nuqtasida toʻxtaydi va tusha boshlaydi. Bu ikki son birgalikda sakrash qanchalik baland va uzoq boʻlishini belgilaydi.",
        "Robot yuguradi, punktir chiziqda sakraydi va havoda ham yugurishda davom etadi. “Robotni ishga tushirish”ni bosing va uning yoʻlini kuzating: u binafsha toʻsinga tegmasdan yuqoridagi platformaga qoʻnishi kerak.",
      ],
      success: "Robot uzoqdagi platformaga qoʻnadi va toʻsinga tegmasdan oʻsha yerda toʻxtaydi.",
      hints: [
        "Oyda robot havoda uzoq osilib turadi. Uning yoʻli qayerda tugaydi va yoʻlda nimaga urilib ketadi?",
        "Juda baland sakrash toʻsinga tegadi, juda past sakrash esa robotni jarlikka tushiradi. Ikki sondan qaysi biri robot havoda qancha vaqt boʻlishini oʻzgartiradi?",
        "Qaysi sayyorada soniyasiga taxminan yetti metr tezlikdagi sakrash jarlikdan oʻtgan zahoti pastga tushadi?",
      ],
    },
    {
      title: "Ishqalanish",
      goal: "Yerning ilashishi va yugurish tezligini shunday tanlang: robot sirpanib borib bayroq yonida toʻxtasin.",
      beats: [
        "Robot punktir chiziqda “yugurish”ni qoʻyib yuborganda darhol toʻxtamaydi, balki sirpanadi. Uni ishqalanish sekinlashtiradi: har soniyada yer uning tezligining bir qismini olib qoʻyadi.",
        "Ilashish qancha qismini aytadi: robot har soniyada ilashish × 9,8 m/s tezlik yoʻqotadi. Muzda ilashish deyarli yoʻq, betondagi rezinada esa koʻp. Robot qancha tez yugurgan boʻlsa, shuncha uzoq sirpanadi: ikki baravar tezlik — toʻrt baravar uzunroq yoʻl.",
        "Robot bayroq ostidagi yashil chiziqda toʻxtaydigan juftlikni toping: undan oldin emas va platforma chetidan narida ham emas.",
      ],
      success:
        "Robot chiziqda yugurishni qoʻyib yuboradi va bayroq ostidagi yashil chiziqda toʻxtaydi.",
      hints: [
        "Muzda robot platforma chetidan sirpanib tushib ketadi. Qaysi slayder yerni robotni mahkamroq ushlashga majbur qiladi?",
        "Robot juda erta toʻxtasa, ilashishdan tashqari yana nimani oʻzgartirish mumkin?",
        "Soniyasiga olti metr tezlikda robot taxminan olti metr sirpanishi kerak. Chorak bilan uchdan bir orasidagi qaysi ilashish aynan shuncha tezlikni olib qoʻyadi?",
      ],
    },
    {
      title: "Kadrlar chastotasi",
      goal: "`move` ni shunday qayta yozing: robot soniyasiga 30, 60 va 120 kadrda bir xil paytda qoʻnsin.",
      beats: [
        "Oʻyin rasmni soniyasiga koʻp marta chizadi, har bir rasm esa kadr deyiladi. Har bir kadrdan oldin dvijok `move` ni chaqiradi, u robotni biroz siljitadi. `dt` — oldingi kadrdan beri oʻtgan vaqt: soniyasiga 60 kadrda 1/60 soniya, 30 kadrda 1/30.",
        "Bu `move` soniyasiga 60 kadr uchun yozilgan: har kadrda u robotni tezlikning oltmishdan bir qismiga siljitadi. 30 kadrli sekin telefon ikki baravar kam qadam qiladi va oʻyin sekinlashtirilgan kinodek boradi; 120 Gs ekranda esa ikki baravar tez.",
        "Tezlik soniyaga berilgan. Uni `dt` ga koʻpaytiring — shunda robot har qanday kadrlar chastotasida bir soniyada bir xil masofani bosib oʻtadi. Kodingizni birdaniga uchta robot ishlatadi: binafsha 30 da, koʻk 60 da, yashil 120 da.",
      ],
      success:
        "Soniyasiga 30, 60 va 120 kadrda robot uzoqdagi platformaga bir xil paytda, koʻpi bilan 0,15 soniya farq bilan qoʻnadi.",
      hints: [
        "Qaysi robot birinchi, qaysi biri oxirgi boʻlib qoʻnadi? Ular nimasi bilan farq qiladi?",
        "Agar robot har kadrda `body.vx / 60` ga siljisa, soniyasiga 30 kadrda u bir soniyada qancha uzoqqa boradi?",
        "`dt` — bitta kadrning vaqti. Metr/soniyadagi tezlikni soniyadagi vaqtga koʻpaytirsangiz, nima hosil boʻladi?",
      ],
    },
    {
      title: "Buzilgan dvijok",
      goal: "Robot jarlikdan sakrab oʻtib, bayroq yonida toʻxtashi uchun `update` dagi uchta xatoni tuzating.",
      beats: [
        "Bu bir necha qatorli dvijok: `update` har kadrda chaqiriladi, `input` dan tugmalarni oʻqiydi va robotning tezliklari hamda joylashuvini oʻzgartiradi. Robot yuguradi, birinchi chiziqda sakraydi, qoʻnadi, ikkinchisida yugurishni qoʻyib yuboradi va bayroq yonida toʻxtashi kerak.",
        "Uni uchta xato buzgan: gravitatsiyada, ishqalanishda va sakrashda. Robotni ishga tushiring, nima notoʻgʻri ketayotganini kuzating va xatolarni bittadan tuzating. Sizda uch daqiqa bor.",
      ],
      success:
        "Robot jarlikdan sakrab oʻtadi, qoʻnadi, chiziqda yugurishni qoʻyib yuboradi va bayroq yonida toʻxtaydi.",
      hints: [
        "Robot birinchi kadrdanoq koʻtariladi va boshqa tushmaydi. Gravitatsiya qayoqqa tortadi, kod esa qayoqqa itaradi?",
        "Gravitatsiya tuzatilgach, robot toʻxtovsiz sakrayveradi. U qachon sakrashi kerak: tugma bosilganda, yerda turganda yoki faqat ikkalasi ham toʻgʻri boʻlganda?",
        "Qoʻngandan keyin robot deyarli darhol toʻxtaydi. Oldingi bosqichni eslang: ishqalanish bitta kadrda qancha tezlikni olib qoʻyishi kerak?",
      ],
    },
  ],
};

export default gameDev;
