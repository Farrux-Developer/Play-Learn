import type { WarehouseWords } from "@/content/warehouse-schema";

// Ombor-serverning soʻzlari: har bir missiya uchun bitta kalit, content/games/warehouse.ts dagi
// tartibda. Oʻyin yozilgan rus tilidan tarjima qilingan.
const words: WarehouseWords = {
  "warehouse-first-gate": {
    title: "Birinchi darvoza",
    goal: "Qabul maydoni bilan `users` peshtaxtasi orasiga darvoza qoʻying va uning jadvaliga `GET /users` uchun yoʻnalish yozing.",
    beats: [
      "Bu — Ombor-server. Server soʻrovlarni qabul qilib, ularga javob beradigan dastur, xuddi ombor buyurtmalarni qabul qilgandek. Har bir soʻrov qabul maydoniga joʻnatma boʻlib keladi, javobi esa chiroq yoqadi: ● 2xx — muvaffaqiyat, ▲ 4xx — soʻrovda xato, ■ 5xx — omborda nosozlik.",
      "Soʻrovning ikki asosiy qismi bor. Metod nima qilishni aytadi: `GET` — oʻqish, `POST` — yangi narsa yuborish, `DELETE` — oʻchirish. Yoʻl — soʻralayotgan narsaning manzili, masalan `/users`, foydalanuvchilar roʻyxati. Joʻnatmaning rangi — uning metodi.",
      "Darvoza metod va yoʻlni oʻqiydi va yoʻnalishlar jadvaliga qarab joʻnatmani qaysi lentaga yuborishni hal qiladi. Jadval qatori — metod, yoʻl va boriladigan peshtaxta. Qatori yoʻq soʻrov 404 oladi: “topilmadi”.",
    ],
    success:
      "uchala `GET /users` soʻrovi 200 va foydalanuvchilar roʻyxatini oladi, qolgan toʻrttasi esa 404 oladi.",
    learned:
      "Server soʻrovni kimga berishni metod va yoʻlga qarab tanlaydi, notanish manzilga esa 404 deb javob beradi.",
    hints: [
      "Qabul maydoni bilan `users` peshtaxtasi orasida qaysi mashina yetishmayapti?",
      "Peshtaxtaga yetib borishi kerak boʻlgan soʻrovning metodi va yoʻli qanday?",
      "Yoʻli bir xil boʻlsa ham, nega `POST /users` 404 olishi kerak?",
    ],
    checks: [
      "Darvoza oʻz maydonchasida turibdi, lentalar qabul maydonidan peshtaxtagacha boradi.",
      "Har bir `GET /users` 200 oladi.",
      "Qolgan barcha soʻrovlar 404 oladi.",
    ],
    places: {
      dock: "Qabul maydoni",
      users: "Foydalanuvchilar peshtaxtasi",
      gate: "Darvoza maydonchasi",
    },
  },
  "warehouse-routes": {
    title: "Yoʻnalishlar",
    goal: "Darvoza uchun buyurtmalar haqidagi har bir soʻrovni oʻz peshtaxtasiga yuboradigan `route(request)` funksiyasini yozing.",
    beats: [
      "Endi darvozani kod boshqaradi. Funksiya — nomli kod boʻlagi: ombor har bir joʻnatma uchun `route(request)` ni chaqiradi, u esa peshtaxta nomini qaytaradi (`return`). Hech bir lenta olib bormaydigan nom 404 beradi.",
      "Peshtaxtalar uchta: `orders` barcha buyurtmalarni koʻrsatadi (`GET /orders`), `create` yangisini qabul qiladi (`POST /orders`), `order` bitta buyurtmani koʻrsatadi, masalan `GET /orders/12`. `12` qismi oʻzgaradi: bu buyurtma raqami, uni `:id` deb yozishadi.",
      'Satrni `split` metodi qismlarga boʻladi: `"/orders/12".split("/")` natijasi `["", "orders", "12"]`. Qismlar roʻyxatining uzunligi bor, `parts.length`, `parts[1]` esa ikkinchi qism: sanoq noldan boshlanadi.',
      'Qolgan hammasi, masalan `DELETE /orders/7`, `PUT /orders/3`, `/users` va `/orders/12/items`, 404 olishi kerak. Buning uchun omborda yoʻq nomni qaytaring, masalan `"none"`.',
    ],
    success:
      "oʻn bitta soʻrovning har biri toʻgʻri darvoza beradigan javobni oladi: buyurtmalar oʻz peshtaxtalariga boradi, qolganlari 404 oladi.",
    learned:
      "Router — shartli funksiya: u yoʻlni qismlarga ajratadi va ishlov beruvchini tanlaydi.",
    hints: [
      "`split` `/orders` uchun nechta qism beradi, `/orders/12` uchun-chi?",
      "Yoʻli bir xil boʻlsa, `GET /orders` bilan `POST /orders` nimasi bilan farq qiladi?",
      "`/orders/12/items` yoʻlida nechta qism bor va u qanday javob olishi kerak?",
    ],
    checks: ["Har bir soʻrov toʻgʻri darvoza beradigan javobni oladi."],
    places: {
      dock: "Qabul maydoni",
      orders: "Barcha buyurtmalar peshtaxtasi",
      order: "Bitta buyurtma peshtaxtasi",
      create: "Yangi buyurtmalar peshtaxtasi",
      gate: "Darvoza",
    },
  },
  "warehouse-status": {
    title: "Javob kodlari",
    goal: "`respond(request, db)` funksiyasini toʻgʻri kod bilan javob berishga oʻrgating: 200, 201, 400 yoki 404.",
    beats: [
      "Serverning har bir javobida status kodi bor — ish qanday tugaganini bildiradigan uch xonali son. 200 — “mana, oling”, 201 — “yaratildi”, 400 — “soʻrov notoʻgʻri tuzilgan”, 404 — “bunday narsa yoʻq”, 500 — “omborning oʻzi buzildi”.",
      "`respond` obyekt qaytaradi — jingalak qavslar ichidagi nomli maydonlar toʻplami: `status` (kod) va `body` (mijoz oladigan javob tanasi). `db.get(request.path)` buyurtmani javondan oladi, bunday buyurtma boʻlmasa, `null` qaytaradi.",
      "`POST /orders` yangi buyurtmani `request.body` ichida olib keladi. U faqat `item` — mahsulot nomi yozilgan satr — va `qty` — noldan katta miqdor boʻlsagina yaroqli. Aks holda soʻrov yuborgan odam xato qilgan.",
      'Yangi buyurtma “mavjud buyurtmalar soni plyus bir” raqamini oladi: buyurtmalarni `db.keys("/orders/").length` sanaydi. Buyurtmani `db.set(path, order)` bilan javonga qoʻying va javob tanasida qaytaring.',
    ],
    success:
      "peshtaxta har bir soʻrovga toʻgʻrisi kabi javob beradi: topilgan buyurtma — 200, topilmagani — 404, yaroqli yangisi — 201, notoʻgʻrisi — 400.",
    learned:
      "Javob kodi nima boʻlganini aytadi: 200 — tayyor, 201 — yaratildi, 400 — soʻrovda xato, 404 — topilmadi.",
    hints: [
      "Bunday raqamli buyurtma boʻlmasa, `db.get` nima qaytaradi va unda qaysi kod 200 dan toʻgʻriroq?",
      "Server “yaratildi” degani qaysi kod bilan, “soʻrov notoʻgʻri tuzilgan” degani qaysi kod bilan aytiladi?",
      '`qty` 0 ga yoki `"two"` satriga teng boʻlgan buyurtmaning nimasi yomon va miqdor noldan kattaligini qanday tekshirasiz?',
    ],
    checks: [
      "Har bir topilgan buyurtma 200 kodi va toʻgʻri tanasi bilan keladi.",
      "Mavjud boʻlmagan buyurtma haqidagi har bir soʻrov 404 oladi.",
      "Har bir yaroqli yangi buyurtma 201 oladi va javonda saqlanadi.",
      "Har bir notoʻgʻri yangi buyurtma 400 oladi.",
    ],
    places: {
      dock: "Qabul maydoni",
      desk: "Buyurtmalar peshtaxtasi",
      rack: "Buyurtmalar javoni",
    },
  },
  "warehouse-guards": {
    title: "Qoʻriqlash",
    goal: "Qabul maydoni yoniga qoʻriqchi qoʻying va `authorize(request)` ni yozing, toki ruxsatnomasiz hech kim kirmasin, `/admin` ga esa faqat administrator oʻtsin.",
    beats: [
      "Autentifikatsiya — kimligingizni tekshirish: tashrif buyuruvchida token, yaʼni server kirishda bergan ruxsatnoma boʻlishi kerak. Avtorizatsiya — sizga nima mumkinligini tekshirish: xaridor doʻkonga kiradi, lekin administrator xonasiga kira olmaydi.",
      'Ruxsatnoma `request.headers.token` da, rol esa `request.headers.role` da: `"customer"` (xaridor) yoki `"admin"`. Ruxsatnomasiz joʻnatmada token umuman yoʻq, unda `!request.headers.token` `true` beradi.',
      "`authorize` oʻtkazish uchun `true` ni yoki rad etish kodini qaytaradi: 401 — “siz kirmagansiz”, 403 — “sizga bu yerga mumkin emas”. Kod xuddi darvoza nom qaytargandek qaytariladi: `return` va son.",
    ],
    success:
      "ruxsatnomali xaridorlar va administrator oʻtadi, ruxsatnomasiz joʻnatmalar 401, `/admin` dagi xaridorlar 403 oladi, xaridorning birorta joʻnatmasi administrator peshtaxtasiga yetmaydi.",
    learned:
      "401 — “siz kimsiz?”, 403 — “sizga mumkin emas” degani: avval kim kelgani, keyin unga nima mumkinligi tekshiriladi.",
    hints: [
      "Ruxsatnomasi umuman yoʻq joʻnatmaga ikki raddan qaysi biri kerak, administrator eshigi oldidagi xaridorga-chi?",
      "Soʻrovda rol qayerda turadi va uning qaysi qiymati `/admin` ga oʻtkaziladi?",
      "Qoʻriqchi `/admin` ga borayotgan hammani rad etsa, administratorning oʻzi bilan nima boʻladi?",
    ],
    checks: [
      "Qoʻriqchi oʻz maydonchasida turibdi.",
      "Ruxsatnomali xaridorlar doʻkonga kiradi: 200.",
      "Administrator hamma joyga oʻtadi: 200.",
      "Ruxsatnomasiz joʻnatmalar 401 oladi.",
      "`/admin` dagi xaridorlar 403 oladi.",
      "Xaridorning birorta joʻnatmasi administrator peshtaxtasiga yetmaydi.",
    ],
    places: {
      dock: "Qabul maydoni",
      gate: "Darvoza",
      admin: "Administrator peshtaxtasi",
      shop: "Doʻkon peshtaxtasi",
      guard: "Qoʻriqchi maydonchasi",
    },
  },
  "warehouse-select": {
    title: "Qutilarni olib kel",
    goal: "Valining har bir buyurtmasining raqami, mahsuloti va summasini eng qimmatidan boshlab javondan olib beradigan soʻrov yozing.",
    beats: [
      "Javon — maʼlumotlar bazasi, uning har bir tokchasi esa qatorlar (yozuvlar) va ustunlardan (maydonlardan) iborat jadval. `customers` da xaridorlar: `id`, `name`, `city`. `orders` da buyurtmalar: `id`, `customer_id`, `item`, `total`. `customer_id` — xaridor raqami.",
      "SQL — maʼlumotlar bazasiga savol beradigan til. `SELECT id, item FROM orders` “buyurtmalar jadvalidan shu ustunlarni ber” degani. `WHERE` faqat shart bajarilgan qatorlarni qoldiradi, `ORDER BY` esa saralaydi: `ASC` — oʻsish, `DESC` — kamayish tartibida.",
      "Soʻrovingizni javonda robot bajaradi. U keraklilarini topish uchun 60 ta qutining hammasini aylanib chiqadi: “Tekshirish”ni bosing va uning yurishini kuzating.",
    ],
    success:
      "soʻrov Valining har bir buyurtmasining raqami, mahsuloti va summasini eng qimmatidan eng arzonigacha qaytaradi.",
    learned:
      "`SELECT` kerakli ustunlarni oladi, `WHERE` qatorlarni tanlaydi, `ORDER BY … DESC` esa eng kattalarini birinchi qoʻyadi.",
    hints: [
      "`customers` jadvalida Valining raqami qanday va bu raqam `orders` ning qaysi ustuniga yozilgan?",
      "Qaysi uchta ustun kerak va `SELECT *` ortiqcha nima olib keladi?",
      "Saralash kattasidan kichigiga qarab borishi uchun qaysi soʻz yoziladi?",
    ],
    checks: ["Natija toʻgʻrisi bilan bir xil: Valining buyurtmalari qimmatidan arzonigacha."],
    places: {
      customers: "Xaridorlar tokchasi",
      orders: "Buyurtmalar tokchasi",
    },
  },
  "warehouse-join": {
    title: "Ikki tokcha birdan",
    goal: "800 dan qimmat buyurtmalarni xaridorlar bilan birlashtiring, toki har birining raqami va summasi yonida ism tursin.",
    beats: [
      "Buyurtmada faqat xaridorning raqami yozilgan, ismi esa boshqa tokchada. Maʼlumotlar bazalari shunday saqlaydi: har narsa bir joyda, bogʻlanish esa raqam orqali. Ismni buyurtma yonida koʻrish uchun jadvallar birlashtiriladi.",
      "`JOIN customers ON shart` `orders` ning har bir qatori yoniga `customers` ning shart bajarilgan qatorini qoʻyadi: shart qaysi ustunlar mos kelishi kerakligini aytadi. Ustun jadval nomi bilan yoziladi: `orders.total`, `customers.name`.",
      "Shart boʻlmasa, har bir qator boshqa jadvalning har bir qatori yoniga qoʻyiladi va chalkashlik chiqadi. Endi robot ikki tokchaga boradi: buyurtmalarni aylanib chiqadi, xaridorni esa raqami boʻyicha darhol topadi.",
    ],
    success:
      "soʻrov 800 dan qimmat har bir buyurtmaning raqami, xaridor ismi va summasini qaytaradi.",
    learned:
      "`JOIN` ikki jadvalni umumiy raqam boʻyicha birlashtiradi, shunda maʼlumotni ikki marta saqlash shart emas.",
    hints: [
      "`orders` ning qaysi ustunida buyurtma kimniki ekani yozilgan va u `customers` ning qaysi ustuniga mos kelishi kerak?",
      "Nega boshlangʻich kod ism emas, `customer_id` ni koʻrsatadi va ism qaysi jadvalda turadi?",
      "Soʻrovda ikki jadval boʻlsa va ikkalasida ham `id` boʻlsa, qaysi `id` ni nazarda tutganingizni qanday aytasiz?",
    ],
    checks: [
      "Natija toʻgʻrisi bilan bir xil: 800 dan qimmat har bir buyurtmaning raqami, ismi va summasi.",
    ],
    places: {
      customers: "Xaridorlar tokchasi",
      orders: "Buyurtmalar tokchasi",
    },
  },
  "warehouse-write": {
    title: "Tokchaga yozish",
    goal: "Gulnoraning 120 lik chiroq (`lamp`) buyurtmasini qoʻshing, 12-buyurtmani gilamga (`rug`) aylantiring va 7-buyurtmani bekor qiling.",
    beats: [
      "Server faqat oʻqimaydi, yozadi ham: `POST /orders` tokchaga yangi qator qoʻyadi, tahrir eskisini oʻzgartiradi, bekor qilish olib tashlaydi. SQL da buning uchun uchta buyruq bor: `INSERT`, `UPDATE` va `DELETE`.",
      "`INSERT INTO orders (customer_id, item, total) VALUES (1, 'tea', 50)` qator qoʻshadi, `id` raqamini esa maʼlumotlar bazasining oʻzi beradi. `UPDATE orders SET item = 'cup'` ustunni oʻzgartiradi, `DELETE FROM orders` qatorlarni oʻchiradi.",
      "Ehtiyot boʻling: `WHERE` siz `UPDATE` va `DELETE` jadvalning hamma qatorini birdaniga oʻzgartiradi yoki oʻchiradi. `WHERE` aynan qaysilarini aytadi. Robot siz tekkan qutilar oldiga boradi.",
    ],
    success:
      "tokchada Gulnoraning 120 lik chiroq buyurtmasi paydo boʻldi, 12-buyurtma gilam boʻldi, 7-buyurtma yoʻq, qolgan hammasi esa avvalgidek.",
    learned:
      "`INSERT` qoʻshadi, `UPDATE` oʻzgartiradi, `DELETE` oʻchiradi, `WHERE` boʻlmasa esa hamma qator oʻzgarardi.",
    hints: [
      "Gulnoraning raqami qanday va yangi buyurtma qaysi uchta ustunga yoziladi?",
      "`UPDATE` da `WHERE` boʻlmasa, hamma buyurtmalar bilan nima boʻladi?",
      "Qaysi shart oʻchirish uchun faqat bitta qatorni qoldiradi?",
    ],
    checks: [
      "Tokcha toʻgʻri buyruqlardan keyingidek: yangi buyurtma bor, 12-buyurtma — gilam, 7-buyurtma yoʻq.",
    ],
    places: {
      customers: "Xaridorlar tokchasi",
      orders: "Buyurtmalar tokchasi",
    },
  },
  "warehouse-index": {
    title: "Indeks",
    goal: "Indeks yarating, toki robot xaridorning buyurtmalarini butun javonni aylanib chiqmasdan topsin.",
    beats: [
      "Tigʻiz soat: xaridorning buyurtmalari daqiqasiga minglab marta soʻraladi, robot esa har safar 60 ta qutining hammasini aylanib chiqadi. Buni toʻliq koʻrib chiqish (`SCAN`) deyishadi: tokcha qancha uzun boʻlsa, aylanish shuncha uzoq.",
      "Indeks kitob oxiridagi alifbo koʻrsatkichiga oʻxshaydi: unda ustun qiymati boʻyicha kerakli qatorlar qayerdaligi darhol koʻrinadi. U bilan robot toʻgʻri tokchaga boradi (`SEARCH … USING INDEX`).",
      "Indeks bir marta `CREATE INDEX nom ON jadval (ustun)` buyrugʻi bilan yaratiladi. Uni qidiriladigan ustun, yaʼni `WHERE` dagi ustun boʻyicha qurish kerak. Soʻrovning oʻzini oʻzgartirmang.",
    ],
    success:
      "robot `orders` da indeks boʻyicha qidiradi, soʻrov esa indekssiz qaytargan buyurtmalarni qaytaradi.",
    learned:
      "Indeks kitob oxiridagi koʻrsatkichga oʻxshaydi: baza hammasini oʻqimay, kerakli qatorlarga toʻgʻri boradi.",
    hints: [
      "Soʻrov buyurtmalarni qaysi ustun boʻyicha qidiradi?",
      "SQL ning qaysi buyrugʻi indeks quradi va jadval nomidan keyin nima yoziladi?",
      "Nega `total` boʻyicha indeks xaridor boʻyicha qidiradigan soʻrovga yordam bermaydi?",
    ],
    checks: [
      "Robot `orders` da butun tokchani aylanmay, indeks boʻyicha qidiradi.",
      "Soʻrov toʻgʻrisi qaytargan buyurtmalarni qaytaradi.",
    ],
    places: {
      customers: "Xaridorlar tokchasi",
      orders: "Buyurtmalar tokchasi",
    },
  },
  "warehouse-cache": {
    title: "Kesh tokchasi",
    goal: "Javon oldiga kesh tokchasini qoʻying va `handle(request, cache, db)` ni yozing, toki narxlar har safar javondan tashilmasin.",
    beats: [
      "Javon ishonchli, lekin sekin: unga har bir savol 400 millisekund oladi va u birma-bir javob beradi. Smenadagi oʻnlab soʻrovlar esa ayni uch narsani soʻraydi va navbatga tizilib qoladi.",
      "Kesh — eng koʻp olinadigan narsalar qoʻyiladigan eshik yonidagi tokcha. Javondan javob keltirdingizmi — nusxasini tokchaga qoʻying. Yana shuni soʻrashdimi — tokchadan bering, javonga bormang.",
      "Bu yerda kesh — `Map`, “kalit → qiymat” lugʻati. `cache.has(key)` — kalit ostida biror narsa bormi, `cache.get(key)` — olish, `cache.set(key, value)` — qoʻyish. `db.get(path)` javondan soʻraydi. Kalit sifatida yoʻl yaxshi xizmat qiladi.",
    ],
    success:
      "har bir javob toʻgʻri, oʻrtacha javob 600 millisekunddan oshmaydi, javondan esa smenada 6 martadan koʻp soʻralmaydi.",
    learned:
      "Kesh tayyor javobni yaqinda saqlaydi: birinchi marta bazadan soʻraladi, keyin nusxasi beriladi.",
    hints: [
      "Smenada javondan `/menu` haqida necha marta soʻraladi va bu javoblar bir-biridan farq qiladimi?",
      "Javonga borishdan oldin tokcha nimani tekshirishi kerak?",
      "Hamma narsa bitta kalit ostiga qoʻyilsa, `/menu` dan keyin `/prices/tea` nima oladi?",
    ],
    checks: [
      "Kesh tokchasi javon oldida turibdi.",
      "Har bir javob toʻgʻri tokcha beradigan javob bilan bir xil.",
      "Oʻrtacha javob 600 ms dan oshmaydi.",
      "Javondan 6 martadan koʻp soʻralmaydi.",
    ],
    places: {
      dock: "Qabul maydoni",
      rack: "Narxlar javoni",
      shelf: "Kesh tokchasi maydonchasi",
    },
  },
  "warehouse-invalidate": {
    title: "Bag-inspektor: eski narx",
    goal: "Narx oʻzgargandan keyin tokcha nega eskisini berishini toping va `handle` ni tuzating.",
    beats: [
      "Bu tokchani boshqa birov yozgan. U javoblarni keshlaydi va yangi narxlarni javonga yozadi, lekin xaridorlar shikoyat qilyapti: choy qimmatlagan, ularga esa hamon eski narxni aytishyapti.",
      "Javondagidan farq qiladigan kesh javobi eskirgan deyiladi. Keshning asosiy qiyinchiligi shunda: nusxa asl narsa oʻzgarganini oʻzi bilmaydi. Aslini kim oʻzgartirsa, nusxani ham oʻsha olib tashlaydi.",
      "`Map` da `cache.delete(key)` bor: u kalit ostidagi narsani olib tashlaydi. Shunda keyingi `GET` nusxani topmaydi, javonga borib, tokchaga yangisini qoʻyadi.",
    ],
    success:
      "har bir narx oʻzgarishidan keyin xaridorlar darhol yangi narxni oladi, javondan esa smenada 12 martadan koʻp soʻralmaydi.",
    learned:
      "Maʼlumot oʻzgarsa, keshdagi eski nusxani olib tashlash kerak, aks holda odamlar kechagisini koʻradi.",
    hints: [
      "Qaysi soʻrov narxni oʻzgartiradi va shu paytda tokchada nima qolib ketadi?",
      "Ayni yoʻlga `POST` kelganda tokcha oʻz nusxasi bilan nima qilishi kerak?",
      "Javondan 12 martadan koʻp soʻrab boʻlmasa, keshni butunlay olib tashlash nega yechim emas?",
    ],
    checks: [
      "Har bir javob toʻgʻri tokcha beradigan javob bilan bir xil.",
      "Tokcha birorta ham eskirgan narx bermaydi.",
      "Javondan 12 martadan koʻp soʻralmaydi.",
    ],
    places: {
      dock: "Qabul maydoni",
      rack: "Narxlar javoni",
      shelf: "Kesh tokchasi",
    },
  },
  "warehouse-queue": {
    title: "Navbat lentasi",
    goal: "Navbat lentasi ortiga ishchilarni qoʻying va uning uzunligini belgilang, toki buyurtmalar choʻqqisi yoʻqotishsiz oʻtsin.",
    beats: [
      "Tigʻiz soatda buyurtmalar toʻlqin boʻlib keladi: yarim soniya davomida odatdagidan olti baravar koʻp. Ishchi bitta buyurtmaga 200 millisekund sarflaydi va toʻrttadan koʻpini ushlamaydi; ortigʻi 503 bilan yoʻqoladi: “ombor uddalay olmadi”.",
      "Navbat — buyurtmalar ishchi boʻshashini kutadigan lenta, xuddi kassa oldidagi odamlardek. Toʻlqin lentaga tushadi, ishchilar esa uni keyin tarqatadi. Lentada nechta joy boʻlishini siz belgilaysiz.",
      "Qisqa lenta toʻlib ketadi, ishchilar kam boʻlsa, buyurtmalar juda uzoq kutadi. Koʻpi bilan uchta ishchi qoʻyish mumkin. Yuklama slayderi omborni turli oqimda koʻrsatadi, tekshiruv esa soniyasiga 6 va 10 ta buyurtmaga qaraydi.",
    ],
    success:
      "soniyasiga 6 ta buyurtmada ham, 10 tasida ham birortasi yoʻqolmaydi, 100 ta buyurtmadan 95 tasi esa 2 soniyadan kechikmay javob oladi.",
    learned:
      "Navbat choʻqqini tekislaydi: soʻrovlar yoʻqolmay, boʻsh ishchini kutadi, lekin juda uzun navbat uzoq kuttiradi.",
    hints: [
      "Toʻlqin yarim soniyada nechta buyurtma olib keladi va ulardan nechtasi 8 oʻrinli lentaga sigʻadi?",
      "Hozir lentani nechta ishchi tarqatyapti va ular uchun nechta maydoncha boʻsh turibdi?",
      "Ishchi bitta boʻlsa, uzun lenta oxiridagi buyurtma qancha kutadi, uchta boʻlsa-chi?",
    ],
    checks: [
      "Navbat lentasi va ishchilar maydonchalarda turibdi, ishchilar uchtadan koʻp emas.",
      "Birorta buyurtma yoʻqolmagan.",
      "100 ta buyurtmadan 95 tasi 2 soniyadan kechikmay javob oladi.",
    ],
    places: {
      dock: "Qabul maydoni",
      queue: "Navbat lentasi maydonchasi",
      w1: "1-ishchi maydonchasi",
      w2: "2-ishchi maydonchasi",
      w3: "3-ishchi maydonchasi",
    },
  },
  "warehouse-balance": {
    title: "Balanslovchi",
    goal: "Yuklama balanslovchisini qoʻying va `pick(servers, request)` ni yozing, toki uchta server joʻnatmalarni boʻlishsin va birortasi yoʻqolmasin.",
    beats: [
      "Server toʻrttadan koʻp joʻnatmani ushlamaydi, qolganlari yoʻqoladi. Shuning uchun serverlar uchta, yuklama balanslovchisi esa har bir joʻnatma kimga tushishini hal qiladi.",
      "Serverlar har xil: ikkitasi joʻnatmaga ikki takt sarflaydi (takt — 100 millisekund), uchinchisi, eski mashina, oltita. `pick` `servers` roʻyxatini oladi va noldan sanab, server raqamini qaytaradi. `servers[i].waiting` — hozir `i` serverda nechta joʻnatma borligi.",
      "Navbat bilan tarqatish adolatli tuyuladi, lekin eski server ham tezkorlar kabi koʻp oladi va boʻgʻilib qoladi. Yaxshi balanslovchi tanlashdan oldin serverlarga qaraydi.",
    ],
    success:
      "48 ta joʻnatmaning hammasiga xizmat koʻrsatildi, birortasi yoʻqolmadi, 100 tadan 95 tasi esa 600 millisekunddan kechikmay javob oladi.",
    learned:
      "Balanslovchi soʻrovni eng boʻsh serverga beradi, shuning uchun bir necha server bitta tez serverdek ishlaydi.",
    hints: [
      "Boshlangʻich kodda har bir joʻnatma 0-serverga ketadi. Toʻrtinchisidan keyin u bilan nima boʻladi?",
      "Navbat bilan, yaʼni 0, 1, 2, 0, 1, 2 tartibida tarqatilsa, qaysi server orqada qoladi va nega?",
      "Har bir server nechta ushlab turganini koʻrsangiz, yangi joʻnatmani kimga berardingiz va eng kichik `waiting` ni sikl bilan qanday topasiz?",
    ],
    checks: [
      "Balanslovchi uchta server oldida turibdi.",
      "Birorta joʻnatma yoʻqolmagan.",
      "100 ta joʻnatmadan 95 tasi 600 ms dan kechikmay javob oladi.",
    ],
    places: {
      dock: "Qabul maydoni",
      balancer: "Balanslovchi maydonchasi",
      s1: "0-server",
      s2: "1-server",
      s3: "2-server, eskisi",
    },
  },
  "warehouse-transaction": {
    title: "Bag-inspektor: oxirgi chiroq",
    goal: "Robotlarning SQL kodini qayta yozing, toki ikkalasi bitta oxirgi chiroqni ikki marta sota olmasin.",
    beats: [
      "Omborda bitta chiroq qoldi va uning ortidan bir vaqtda ikki robot keldi. Har biri avval `notes` ga nechta chiroq koʻrganini yozadi, keyin bittasini boʻlsa ham koʻrgan boʻlsa, sotadi. Navbat bilan hammasi toʻgʻri, birga esa chiroq ikkalasiga sotilib ketadi.",
      "Bu — poyga: natija kimning qadami oldin boʻlishiga bogʻliq. Birinchisi olib ketguncha ikkala robot ham chiroqni koʻrib ulguradi. Tekshiruv ikki robot qadamlarining barcha tartiblarini sinab koʻradi va yomonini, agar bor boʻlsa, topadi.",
      "Yechim — tekshirish va sotishni boʻlinmas bitta qadamga aylantirish. Bitta SQL buyrugʻi butunligicha bajariladi, uning `WHERE` qismi qoldiqni oʻzi tekshira oladi. Yoki qadamlarni tranzaksiyaga oling: `BEGIN;` va `COMMIT;` orasidagi hamma narsa bir boʻlak boʻlib bajariladi.",
    ],
    success:
      "robotlarning qadamlari qanday tartibda boʻlmasin, chiroq bir martadan koʻp sotilmaydi va qoldiq noldan pastga tushmaydi, navbat bilan esa u roppa-rosa bir marta sotiladi.",
    learned:
      "Tranzaksiya bir necha qadamni bir butun qiladi: biri sotib olayotganda, boshqasi oʻrtaga suqula olmaydi.",
    hints: [
      "Birinchi robot yozuv qilgani bilan sotgani orasida ikkinchi robot nima qilib ulguradi?",
      "Bitta `UPDATE` buyrugʻi qoldiqni kamaytirishdan oldin chiroq hali borligiga oʻzi ishonch hosil qila oladimi?",
      "Bitta robotning qadamlari orasiga boshqasining qadami kira olmasa, nima oʻzgaradi?",
    ],
    checks: [
      "Robotlar navbat bilan yurganda chiroq roppa-rosa bir marta sotiladi.",
      "Qadamlar har qanday tartibda boʻlganda ham chiroq ikki marta sotilmaydi, qoldiq esa noldan past emas.",
    ],
    places: {
      stock: "Qoldiqlar tokchasi",
      notes: "Robotlar yozuvlari",
      sales: "Savdo jurnali",
    },
  },
  "warehouse-retry": {
    title: "Ikki marta toʻlamasdan qayta urinish",
    goal: "`send(order, supplier)` ni shunday yozingki, yetkazib beruvchi nosoz ishlaganda ham har bir buyurtma roppa-rosa bir marta toʻlansin.",
    beats: [
      "Toʻlov peshtaxtasi pulni tashqi yetkazib beruvchi orqali yechadi: `supplier.charge(id, amount, key)`. U ishonchsiz: goh “band” deb javob beradi (`busy`), goh pulni yechib, javobni yoʻqotadi (`timeout`). Nosozlik — xato, uni `try … catch` ushlaydi.",
      "Qayta urinish — yana sinab koʻrish. Lekin yetkazib beruvchi bir-ikki soniya ishlamay qolsa, ketma-ket soʻrash befoyda: urinishlar orasida kutiladi, har safar uzoqroq. `supplier.wait(ms)` shuncha millisekund kutadi.",
      "Qayta urinish xavfli: pul yechilib, javob yoʻqolgan boʻlsa, ikkinchi soʻrov yana yechadi. Idempotentlik kaliti — toʻlov yorligʻi, barcha qayta urinishlar va takroriy bosishlar uchun bitta: kalitni tanigan yetkazib beruvchi ikkinchi marta yechmaydi. U `order.key` da turadi.",
    ],
    success:
      "har bir buyurtma toʻlangan, birortasidan ikki marta pul yechilmagan, bitta toʻlov esa yetkazib beruvchiga 10 martadan koʻp murojaat qilmaydi.",
    learned:
      "Soʻrovning oʻz kaliti boʻlsa, uni takrorlash xavfsiz: kalitdan bu oʻsha toʻlov ekani bilinadi.",
    hints: [
      "Yetkazib beruvchi “band” deb javob bersa va `send` boshqa urinmasa, toʻlov bilan nima boʻladi?",
      "Darhol qayta urinilsa, yetkazib beruvchi ikki yarim soniya ishlamay turganda nechta urinish sarflanadi?",
      "Ikkinchi soʻrov yangi toʻlov emas, aynan oʻsha toʻlov ekanini yetkazib beruvchi qanday biladi?",
    ],
    checks: [
      "Har bir buyurtma toʻlangan.",
      "Birorta buyurtmadan ikki marta pul yechilmagan.",
      "Bitta toʻlov yetkazib beruvchiga 10 martadan koʻp murojaat qilmaydi.",
    ],
    places: {
      dock: "Qabul maydoni",
      desk: "Toʻlov peshtaxtasi",
    },
  },
  "warehouse-chaos": {
    title: "Tartibsizlik maymuni",
    goal: "Replika qoʻying va `pick` ni ishdan chiqqan serverlarni chetlab oʻtishga oʻrgating, toki ombor ulardan istalgan biri oʻchsa ham ishlashda davom etsin.",
    beats: [
      "Serverlar buziladi: kimdir vilkani sugʻurib oladi, tok oʻchadi. Replika — serverning nusxasi, u serverning ishini oʻz zimmasiga ola oladi. Lekin balanslovchi oʻlik serverga joʻnatma yuborishni toʻxtatgandagina u yordam beradi.",
      "`servers` dagi har bir serverda `down` maydoni bor: server ishdan chiqsa, u `true` ga teng. Ishdan chiqqan server boʻsh koʻrinadi, chunki navbati yoʻq, eng boʻshini qidiradigan balanslovchi esa unga deyarli hamma narsani yuboradi.",
      "Smena davomida istalgan serverda “Vilkani sugʻurish”ni sinab koʻring. Muhandislar bunday sinovchini tartibsizlik maymuni deydi: u tizim omon qolishini tekshirish uchun serverlarni ataylab oʻchiradi. Tekshiruv har bir serverni navbat bilan oʻchiradi.",
    ],
    success:
      "qaysi server ishdan chiqmasin, xaridorlarning 100 ta joʻnatmasidan kamida 90 tasi 2xx javob oladi.",
    learned:
      "Ishonchli tizim nosozlikka tayyor turadi: zaxira server bor, balanslovchi esa ishdan chiqqanlarini chetlab oʻtadi.",
    hints: [
      "Ishdan chiqqan server oldida nechta joʻnatma kutyapti va nega balanslovchi uni eng boʻsh deb hisoblaydi?",
      "`pick` dagi sikl `down` qiymati `true` boʻlgan serverga duch kelganda nima qilishi kerak?",
      "Serverlar uchta boʻlishi uchun qaysi maydonchaga mashina yetishmayapti?",
    ],
    checks: [
      "Replika balanslovchi ortidagi oʻz maydonchasida turibdi.",
      "Qaysi server ishdan chiqmasin, xaridorlarning 100 ta joʻnatmasidan kamida 90 tasi 2xx oladi.",
    ],
    places: {
      dock: "Qabul maydoni",
      balancer: "Balanslovchi",
      s1: "0-server",
      s2: "1-server",
      s3: "Replika maydonchasi, 2-server",
    },
  },
  "warehouse-black-friday": {
    title: "Qora juma",
    goal: "Qoʻriqchini, tokchani, xarid va toʻlov peshtaxtalarini hamda balanslovchini tuzating, toki ombor Qora jumadan omon chiqsin.",
    beats: [
      "Qora juma: smenaning bir daqiqasi, odatdagidan oʻn baravar katta ikki toʻlqin, bitta buyurtmaga yopirilgan toʻrtta bot, 30-soniyada oʻladigan replika va “toʻlash”ni ikki marta bosadigan xaridorlar. Ombor hozir siz kelguningizcha qanday boʻlsa, shunday.",
      "Qoʻriqchiga `allow(request, counts)` kerak — chastota cheklovi: `request.client` manzilidan soniyasiga bir nechta soʻrov. U oʻtkazish uchun `true`, qolganlariga `false` qaytaradi, ombor ularga 429 beradi. `request.time` — ms dagi vaqt, `counts` — butun smena yashaydigan `Map`.",
      "Tokchaga 9-missiyadagidek kesh kerak. `buy` peshtaxtasi javondan sotadi: kamaytirishdan oldin qoldiqni tekshiring, mahsulot tugagan boʻlsa, 409 — “ziddiyat” deb javob bering. Toʻlovga kalitli qayta urinish, balanslovchiga ishdan chiqqanlarni chetlab oʻtish kerak.",
      "Har bir tuzatish bitta muammoni yopadi: istalganini olib tashlang, roʻyxatdagi nimadir yiqiladi. Tekshiruv butun smenani soatsiz oʻynaydi, shuning uchun shoshilishga hojat yoʻq.",
    ],
    success:
      "xaridorlarning 100 ta `GET` soʻrovidan kamida 95 tasi 2xx oladi, qoldiqdan ortiq hech narsa sotilmaydi, har bir buyurtma roppa-rosa bir marta toʻlanadi, xaridorlarning 100 ta soʻrovidan 95 tasi esa 1,5 soniyadan kechikmay javob oladi.",
    learned:
      "Katta yuklamani hammasi birga koʻtaradi: cheklovchi, kesh, navbat, toʻgʻri qoldiq va kalitli takrorlash.",
    hints: [
      "Haqiqiy xaridor soniyasiga nechta soʻrov yuboradi, bot-chi, va ular orasidagi chegarani qayerdan oʻtkazasiz?",
      "Mahsulotni tokchadan olishdan oldin `buy` peshtaxtasi nimani tekshirishi kerak?",
      "Oldingi missiyalarning qaysi ikki muammosi qaytdi: oʻladigan server va ikki marta keladigan toʻlov?",
    ],
    checks: [
      "Xaridorlarning 100 ta `GET` soʻrovidan kamida 95 tasi 2xx oladi.",
      "Qoldiqdan ortiq hech narsa sotilmagan.",
      "Birorta buyurtmadan ikki marta pul yechilmagan.",
      "Har bir buyurtma toʻlangan.",
      "Xaridorlarning 100 ta soʻrovidan 95 tasi 1,5 soniyadan kechikmay javob oladi.",
    ],
    places: {
      dock: "Qabul maydoni",
      gate: "Doʻkon darvozasi",
      stock: "Mahsulotlar javoni",
      buy: "Xarid peshtaxtasi",
      pay: "Toʻlov peshtaxtasi",
      guard: "Qoʻriqchi maydonchasi",
      cache: "Mahsulotlar tokchasi maydonchasi",
      balancer: "Buyurtmalar balanslovchisi maydonchasi",
      s1: "1-server",
      s2: "2-server",
      s3: "Replika maydonchasi, 0-server",
    },
  },
};

export default words;
