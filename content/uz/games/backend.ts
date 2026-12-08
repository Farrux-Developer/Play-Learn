import type { GameWords } from "@/content/game-schema";

const backend: GameWords = {
  island: "backend",
  stages: [
    {
      title: "Marshrutlash",
      goal: "Har bir soʻrov oʻz servisiga yetib boradigan qilib `route`ni yozing.",
      beats: [
        "Server — soʻrovlarni kutib, ularga javob beradigan dastur. Soʻrovning metodi bor — u nima qilmoqchi (`GET` oʻqiydi, `POST` yangi narsa yuboradi), va yoʻli bor — u soʻrayotgan manzil, masalan `/menu/tea`.",
        "Kafe serverida bir nechta servis bor: `menu` menyuni koʻrsatadi, `orders` buyurtmalarni qabul qiladi va koʻrsatadi. Marshrutizator har bir soʻrovni oʻqib, kerakli servisga yuboradi, hech qaysi servisga tegishli boʻlmagan manzil esa `notFound` — mashhur 404 xatosini oladi.",
        '`request.path.startsWith("/menu")` `/menu` uchun ham, uning ostidagi hamma narsa uchun ham rost. “Trafikni yurgizish”ni bosing va nuqtalar qayerga tushishini kuzating: halqadagi nuqta notoʻgʻri servisga ketgan.',
      ],
      success:
        "Oʻn ikkala soʻrov ham kerakli servisga yetadi: menyuni oʻqish — `menu`ga, buyurtmalar haqidagi hammasi — `orders`ga, qolgani — `notFound`ga.",
      hints: [
        "Tayyorlama qaysi soʻrovlarni, ular uchun servis boʻla turib, `notFound`ga yuboryapti?",
        "`/orders/12` va `/orders` bir xil boshlanadi. Matn nima bilan boshlanishini qaysi satr metodi tekshiradi?",
        "`POST /menu` menyuni oʻzgartirmoqchi, bu yerda esa buni hech kim qila olmaydi. Menyu qoidasi yoʻldan tashqari yana nimaga qarashi kerak?",
      ],
    },
    {
      title: "Kesh",
      goal: "Javoblar tez kelishi va toʻgʻri qolishi uchun `handle`ga kesh qoʻshing.",
      beats: [
        "Maʼlumotlar bazasi kafe maʼlumotlarini ishonchli saqlaydi, lekin unga har bir murojaat 400 millisekund oladi va u bittadan javob beradi. Bir necha soniyadagi oʻttizta soʻrov allaqachon navbat hosil qiladi.",
        "Kesh — server yonidagi tezkor daftarcha: javob bazadan kelgach, uni yozib qoʻying, xuddi shu narsa yana soʻralganda esa bazaga qayta murojaat qilmasdan daftarchadan oʻqing.",
        "Bu yerda kesh — `Map`. `cache.has(key)` kalit ostida biror narsa yozilganini aytadi, `cache.get(key)` oʻqiydi, `cache.set(key, value)` yozadi. Kalitni oʻylab tanlang: javob yoʻlga bogʻliq.",
      ],
      success:
        "Har bir javob maʼlumotlar bazasidagi bilan bir xil, oʻrtacha javob esa 300 millisekunddan oshmaydi.",
      hints: [
        "Yurgizish paytida maʼlumotlar bazasiga qarang: u yerda nechta soʻrov kutyapti va ulardan nechtasi bir xil narsani soʻrayapti?",
        "Bazadan soʻrashdan oldin server nimani tekshirishi mumkin va bazadan kelgan javob bilan nima qilishi kerak?",
        "Agar hammasi bitta kalit ostida yozilsa, `/menu`dan keyin `/prices/tea` soʻrovi nima oladi? Soʻrovdagi qaysi narsa javoblarni bir-biridan ajratadi?",
      ],
    },
    {
      title: "Balansirovkachi",
      goal: "Uchta server trafikni boʻlishib olishi va birorta soʻrov yoʻqolmasligi uchun `pick`ni yozing.",
      beats: [
        "Bitta server ulgurmaydi: u koʻpi bilan toʻrtta soʻrovni ushlab tura oladi, undan ortigʻi yoʻqoladi. Shuning uchun serverlar uchta, yuklama balansirovkachisi esa har bir soʻrov kimga tushishini tanlaydi.",
        "Serverlar har xil: ikkitasi bitta soʻrovga ikki takt sarflaydi, uchinchisi, eski mashina, olti takt. `servers[i].waiting` — hozir `i`-serverdagi soʻrovlar soni.",
        "Navbat bilan berish adolatli tuyuladi, lekin eski server ham tezkorlar qancha olsa, shuncha oladi. Yaxshi balansirovkachi tanlashdan oldin serverlarga qaraydi.",
      ],
      success:
        "48 ta soʻrovning hammasiga xizmat koʻrsatildi, birortasi ham toʻlgan serverda yoʻqolmadi.",
      hints: [
        "Tayyorlama bilan har bir soʻrov 0-serverga ketadi. Toʻrtta soʻrovdan keyin unga nima boʻladi?",
        "Agar soʻrovlar navbat bilan — 0, 1, 2, 0, 1, 2 — berilsa, qaysi server orqada qoladi va nega?",
        "Har bir server nechta soʻrovni ushlab turganini koʻrsangiz, yangi soʻrovni kimga berardingiz? Sikl bilan eng kichik `waiting`ni qanday topish mumkin?",
      ],
    },
    {
      title: "DDoS toʻlqini",
      goal: "Foydalanuvchilar botlar toʻlqinidan oʻtishi uchun cheklovchi va balansirovkachini tuzating.",
      beats: [
        "DDoS toʻlqini yaqinlashmoqda: ikkita bot serverni har qanday odamnikidan bir necha baravar koʻp soʻrovlar bilan bosib ketmoqda. Serverlar botlarning soʻrovlari bilan toʻladi, haqiqiy foydalanuvchilar esa yoʻqoladi.",
        "Tezlik cheklovi har bir manzildan soniyasiga bir nechta soʻrovnigina oʻtkazadi, qolganlarini 429 kodi bilan rad etadi. Xatolar uchta: ikkitasi `allow`da, bittasi `pick`da. Sizda uch daqiqa bor.",
      ],
      success:
        "Vaqt tugashidan oldin, botlarga qaramay, foydalanuvchilarning 36 ta soʻrovidan kamida 34 tasiga xizmat koʻrsatildi.",
      hints: [
        "`allow` soʻrovlarni sanaydi, lekin u qaytaradigan narsa shu hisobga umuman bogʻliqmi?",
        "Cheklov soniyaga hisoblanadi. `second` oʻzgaruvchisi hisoblanyapti, lekin biror joyda ishlatilyaptimi? Hisobi hech qachon qaytadan boshlanmaydigan foydalanuvchiga nima boʻladi?",
        "`pick`da taqqoslash qaysi server gʻolib boʻlishini hal qiladi. U eng kam soʻrov kutayotgan serverni tanlayaptimi yoki eng koʻpini?",
      ],
    },
  ],
};

export default backend;
