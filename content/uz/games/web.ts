import type { GameWords } from "@/content/game-schema";

const web: GameWords = {
  island: "web",
  stages: [
    {
      title: "Koʻprik karkasi",
      goal: "HTML detallaridan jarlik ustida koʻprik va narigi qirgʻoqda dastak yasang.",
      beats: [
        "Bu olamning har bir detali — HTML element. `<div>` — ichiga boshqa detallarni solsa boʻladigan quti. `<img>` — rasm, uning ichida hech narsa yoʻq. `<button>` — tugma, bu yerda u dastak.",
        'Boshqa detal ichidagi detal ichma-ich joylashgan deyiladi. Taxtalarni `<div class="bridge">` ichiga soling — ular koʻprik uslubiga koʻra qatorga turadi. Tashqaridagi taxta qayerga tushsa, oʻsha yerda qoladi.',
        "Sahnadagi punktir — eskiz: olam shunday koʻrinishi kerak. Detallarni sahifaga sudrang, strelkalar bilan ichma-ich joylang va hammasi mos kelganda “Tekshirish”ni bosing.",
      ],
      success:
        "Toʻrtala taxta koʻprik ichida yotibdi, dastak narigi qirgʻoqda turibdi va olam eskizga mos keladi.",
      hints: [
        "Qaysi detal ichida boshqalarni saqlay oladi, qaysilari esa yoʻq?",
        "Eskizda nima koʻrinyapti: taxtalar koʻprik ichidami yoki uning yonida, toʻgʻridan-toʻgʻri sahifadami?",
        "Dastak taxtalar qatorida emas, narigi qirgʻoqda turibdi. U qaysi pogʻonada boʻlishi kerak — taxtalar bilan birgami yoki koʻprik bilan birga?",
      ],
    },
    {
      title: "Flex-koʻprik",
      goal: "CSS yordamida taxtalarni jarlik ustidan qatorga tizing va orolni yashil `#4caf50` rangga boʻyang.",
      beats: [
        "HTML qanday detallar borligini, CSS esa ular qanday koʻrinishi va qayerda turishini belgilaydi. CSS qoidasi — selektor va jingalak qavs ichidagi xossalar: `.bridge { … }` `bridge` klassli hamma elementlarni oʻzgartiradi.",
        "Hozir taxtalar ustma-ust, ustun boʻlib turibdi va suvga tushyapti. `display` xossasining `flex` qiymati qutini qatorga aylantiradi: uning bolalari chapdan oʻngga ketma-ket turadi.",
        "`gap` xossasi flex-quti bolalari orasidagi masofani beradi, masalan `gap: 4px`. `background-color` esa element fonini boʻyaydi: rang nomi yoki `#ff8800` kabi kod.",
      ],
      success:
        "Koʻprik narigi qirgʻoqqacha yetadi, taxtalar orasidagi tirqishlar eskizdagidek, orol esa yashil.",
      hints: [
        "CSSda koʻprik uchun qaysi qoida javob beradi va eskizga qaraganda unda qaysi xossalar yetishmayapti?",
        "Koʻprik qatorga turdi, lekin jarlikdan qisqa: necha piksel yetmayapti va ularni nechta taxta oraligʻiga boʻlish mumkin?",
        "Qaysi xossa element fonini boʻyaydi va kulrang `#4caf50` rangga aylanishi uchun uni qaysi qoidada oʻzgartirish kerak?",
      ],
    },
    {
      title: "Platforma oʻz joyida",
      goal: "Platformani eskiz chizgan joyga — narigi qirgʻoq ustiga qoʻying.",
      beats: [
        "Odatda elementlar oqimda turadi: matn satrlaridek, biri ortidan biri, yuqoridan pastga. Shuning uchun platforma hozir chap yuqori burchakka yopishib turibdi.",
        "`position: absolute` xossasi elementni oqimdan chiqaradi. Shunda `left` va `top` uni olamning chap va yuqori chetidan necha piksel siljitishni aytadi: `left: 10px; top: 20px`.",
        "Hisob `position` berilgan eng yaqin ajdoddan boshlanadi. Bu yerda bu — 480 ga 270 piksellik olamning oʻzi. Eskiz punktiri bilan solishtiring va sonlarni tanlang.",
      ],
      success: "Platforma eskizning punktir ramkasida aniq turibdi: uch pikselgacha ogʻish mumkin.",
      hints: [
        "Nega platforma kerakli joyda emas, burchakda turibdi: u hozir oqimdami yoki undan chiqarilganmi?",
        "Koʻprik jarlik ustida uchta xossa tufayli turibdi. Ulardan qaysilari bilan platformani ham siljitish mumkin?",
        "Masshtabni koʻprikning oʻz `left` va `top` qiymatlari koʻrsatadi. Eskiz ramkasi koʻprikdan oʻngroqda va qirgʻoqdan yuqorida boshlanadi — uning `left` va `top` qiymatlari qanday boʻlishi mumkin?",
      ],
    },
    {
      title: "Buzilgan sahifa",
      goal: "Vaqt tugaguncha HTML va CSSdagi uchta xatoni toping va tuzating.",
      beats: [
        "Buzilgan sahifa orolga yetib keldi: koʻprik tarqalib ketdi, platforma joyidan siljidi. Kodda uchta xato yashiringan — bittasi HTMLda, ikkitasi CSSda.",
        "Sizda ikki daqiqa bor. Olamni eskiz bilan solishtiring: nima joyida emas, oʻsha qayerdan qidirishni koʻrsatadi. Xato imlo xatosi ham boʻlishi mumkin — brauzer oʻzi bilmagan xossani indamay tashlab ketadi.",
      ],
      success: "Vaqt tugashidan oldin olam eskizga toʻliq mos keladi.",
      hints: [
        "HTMLda koʻprik ichida nechta taxta bor — toʻrttalasimi? `</div>` qayerda yopilyapti?",
        "Brauzer imlo xatosi bor xossalarni tashlab ketadi. `.bridge` qoidasidagi hamma xossa nomlari toʻgʻri yozilganmi?",
        "Platforma olam chetidan emas, oqimdagi oʻz joyidan siljigan. `position`ning qaysi qiymati `left` va `top`ni olam chetidan hisoblaydi?",
      ],
    },
  ],
};

export default web;
