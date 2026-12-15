import type { GameWords } from "@/content/game-schema";

const ai: GameWords = {
  island: "ai",
  stages: [
    {
      title: "Qoʻlda sozlangan neyron",
      goal: "Uy hayvoni har bir mevani toʻgʻri baholashi uchun rang vaznini top: qolgan ikkitasi allaqachon joyida.",
      beats: [
        "Uy hayvoningiz bilan tanishing. U qaysi mevalar pishganini bilmoqchi, miyasi esa bitta neyron: kichkina kalkulyator. U koʻrgan narsalarini vaznlarga koʻpaytiradi, siljish bilan qoʻshadi va yigʻindi noldan katta boʻlsa “pishgan” deydi.",
        "Uy hayvoni ikki narsani koʻradi: rangni (yashildan qizilgacha) va yumshoqlikni (qattiqdan yumshoqqacha). Katta vazn “bu juda muhim” degani, manfiy vazn esa “bu pishganlikka qarshi” degani.",
        "Grafikdagi boʻyoq uy hayvonining har bir nuqta haqidagi fikri. Slayderlarni suring va qahrabo bilan yashil orasidagi chegara qanday burilib, siljishini kuzating. Halqadagi meva — uy hayvoni xato qilgan meva.",
      ],
      success: "Oʻn ikkala meva toʻgʻri baholangan: grafikda birorta halqa yoʻq.",
      hints: [
        "Grafikdagi pishgan mevalarga qarang: ularning umumiy jihati nima — rangmi yoki yumshoqlikmi?",
        "Chegara grafikni kesib oʻtadi. Qaysi vazn uni buradi, qaysi biri burmasdan siljitadi?",
        "Hozir faqat yumshoqlik hisobga olinyapti. Agar rang yumshoqlikdan ikki baravar koʻp hisobga olinsa, chegara nima boʻladi?",
      ],
    },
    {
      title: "Oʻrganish tezligi",
      goal: "Uy hayvonining xatosi ellik qadamda maqsadgacha tushadigan oʻrganish tezligini tanlang.",
      beats: [
        "Vaznlarni qoʻlda tanlash uzoq. Tarmoq oʻzi oʻrganadi: qanchalik xato qilayotganini (xato, yaʼni loss) oʻlchaydi va har bir vaznni xato kamayadigan tomonga biroz suradi. Bitta surish — oʻrganishning bitta qadami.",
        "Oʻrganish tezligi — surishning kattaligi. Juda kichik boʻlsa, ellik qadamda uy hayvoni deyarli siljimaydi. Juda katta boʻlsa, har qadam eng yaxshi vaznlardan sakrab oʻtadi va xato sakraydi.",
        "Tezlikni tanlang, “Uy hayvonini oʻrgatish”ni bosing va xato chizigʻini kuzating. Bozordagi ikki meva gʻalati, shuning uchun xato nolga yetmaydi: maqsad — yashil punktir.",
      ],
      success: "Ellik qadamdan keyin misollardagi xato maqsad darajasida yoki undan past.",
      hints: [
        "Oʻrganishdan keyin xato chizigʻiga qarang: eng oxirida u hali pastga ketyaptimi yoki zigzag boʻlib sakrayaptimi?",
        "Agar oxirida chiziq hali tushayotgan boʻlsa, har bir qadam kattaroq boʻlishi kerakmi yoki kichikroq?",
        "Slayderning har bir boʻlagi tezlikni taxminan uch baravar oshiradi. Necha boʻlak yuqorida chiziq oxirida tushishdan toʻxtaydi va sakray boshlashigacha yana nechta boʻlak bor?",
      ],
    },
    {
      title: "Yashirin qatlam",
      goal: "Uy hayvoniga yigirma toʻrtta mevaning hammasini toʻgʻri baholashga yetarli yashirin neyron bering.",
      beats: [
        "Bu bogʻda pishgan mevalar pishmaganlar atrofida halqa boʻlib yotibdi. Bitta neyron faqat toʻgʻri chegara chiza oladi, toʻgʻri chiziq bilan esa halqani oʻrtasidan ajratib boʻlmaydi.",
        "Yashirin neyronlar koʻzlar bilan javob orasida turadi. Har biri oʻz toʻgʻri chizigʻini chizadi, chiqish neyroni esa ularni birlashtiradi: bir nechta chiziq birga oʻrtani oʻrab olishi mumkin.",
        "“+” tugmasi bilan yashirin neyron qoʻshing, oʻrgating va boʻyoqni kuzating. Neyron koʻp boʻlsa, shakllar ham koʻp boʻladi, lekin oʻrgatish ham koʻpayadi.",
      ],
      success: "Uy hayvoni yigirma toʻrtta mevaning hammasini toʻgʻri baholaydi: halqa yoʻq.",
      hints: [
        "Yashirin neyronlar boʻlmasa, qahrabo bilan yashil orasidagi chegara qanday shaklda boʻladi?",
        "Grafik oʻrtasi atrofida yopiq shakl chizish uchun nechta toʻgʻri chiziq kerak?",
        "Ikki chiziq yopiq shakl emas, yoʻlak hosil qiladi. Shaklni yopadigan eng kam chiziq soni nechta va bitta ortigʻini olish ishonchliroq emasmi?",
      ],
    },
    {
      title: "Ortiqcha moslashish",
      goal: "Uy hayvonini 100 ta yangi mevadan kamida 88 tasini toʻgʻri baholaydigan qilib oʻrgating.",
      beats: [
        "Ortiqcha moslashish bostirib keldi: uy hayvoni qirqta misolini, notoʻgʻri belgilangan toʻrttasi bilan birga, yod olib qoʻydi. Ularda u deyarli benuqson, lekin hech koʻrmagan koʻp mevalarda xato qiladi.",
        "Uzoq oʻrgangan katta miya chegarasini har bir gʻalati meva atrofida egadi. Muhimi — yangi mevalarni qanday baholashi: boʻsh nuqtalar va grafikdagi punktir. Kamroq qadam yoki kamroq neyron uni yodlashdan oldin toʻxtatadi.",
      ],
      success: "Vaqt tugashidan oldin 100 ta yangi mevadan kamida 88 tasi toʻgʻri baholangan.",
      hints: [
        "Grafikda yangi mevalar punktiri qayerda eng past: oʻrganish oxiridami yoki undan oldinroqmi?",
        "Agar yangi mevalar yoʻlning oʻrtasida eng yaxshi baholangan boʻlsa, oʻrganishni oʻsha yerda toʻxtatsa nima boʻladi?",
        "Uy hayvonini yodlashdan saqlashning ikki yoʻli bor: kichikroq miya yoki qisqaroq oʻrganish. Qadamlarning qaysi boʻlagi punktirning eng past nuqtasiga eng yaqin?",
      ],
    },
  ],
};

export default ai;
