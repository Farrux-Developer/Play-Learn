import type { ForestWords } from "@/content/forest-schema";

const words: ForestWords = {
  "forest-sort": {
    title: "Ikki savat",
    goal: "Oʻn ikkita rezavorni savatlarga ajrating: yeyiladiganlarini biriga, zaharlilarini boshqasiga.",
    beats: [
      "Bu — Neyro-oʻrmon. Bu yerda neyronchalar yashaydi: ular faqat koʻrsatilgan narsadan oʻrganadigan nurli jonivorlar. Rasmli kartochkalardan oʻrganayotgan bola kabi, hozircha ular hech narsani bilmaydi.",
      "Har bir rezavor — bitta misol. Hamma misollar birgalikda maʼlumotlar deyiladi. Misolga yopishtirilgan “yeyiladigan” yoki “zaharli” degan yozuv esa yorliq deyiladi: bu jonivorlar oʻrganadigan toʻgʻri javob.",
      "Keksa terimchi aytadi: bu yerda yeyiladigan rezavorlar qizgʻish, zaharlilari esa koʻkimtir. Har bir rezavorning rangiga qarang va uni oʻz savatiga soling.",
    ],
    success: "12 ta rezavordan kamida 11 tasi toʻgʻri savatda.",
    learned:
      "Oʻrganish uchun maʼlumotlar — yorliqli misollar, yaʼni odam qoʻygan toʻgʻri javoblar.",
    hints: [
      "Terimchi yeyiladigan degan rezavorlar qanday rangda?",
      "Qaysi rezavorlar hali hech bir savatga solinmagan?",
      "Rezavor ikki rang chegarasida tursa, uning qoʻshnilari qaysi tomonga koʻproq oʻxshaydi?",
    ],
    checks: ["12 ta rezavordan kamida 11 tasi toʻgʻri savatda."],
  },
  "forest-centroid": {
    title: "Oʻrtadagi totemlar",
    goal: "Har bir totemni oʻz turidagi rezavorlar bulutining oʻrtasiga qoʻying.",
    beats: [
      "Model — jonivor yangi rezavorni nima qilishni shunga qarab hal qiladigan qoida. Hamma rezavorni eslash shart emas: odatiy yeyiladigan va odatiy zaharli rezavor qayerdaligini bilish yetarli. Olmani limondan ham shunday ajratamiz: har bir mevani emas, odatiy olma va limonni eslab.",
      "Bulutning oʻrtasi — oʻrtacha qiymat: bir turdagi hamma rezavorning rangini qoʻshib, ularning soniga boʻling, keyin dogʻlari bilan ham shunday qiling. Shu turning totemi aynan oʻsha yerda turishi kerak.",
      "Yangi rezavorni jonivor ikki totem bilan solishtiradi va yeyiladiganlar totemi yaqinroq boʻlsagina uni yeydi. Bu — oʻrmonning birinchi modeli.",
    ],
    success:
      "har bir totem oʻz bulutining oʻrtasida turibdi va jonivorlar 100 ta yangi rezavordan kamida 90 tasini toʻgʻri baholaydi.",
    learned:
      "Eng oddiy model har bir turning faqat oʻrtasini eslaydi va yangisini eng yaqiniga qoʻshadi.",
    hints: [
      "Yeyiladigan rezavorlar qayerda eng zich joylashgan, zaharlilari esa qayerda?",
      "Bir turdagi rezavorlar chapda oʻngdagidan koʻproq boʻlsa, ularning oʻrtasi qayoqqa siljiydi?",
      "Qaysi totem hozir boshqa turning bulutida turibdi?",
    ],
    checks: [
      "Har bir totem oʻz turining oʻrtasidan 0,1 dan uzoqda emas.",
      "100 ta yangi rezavordan kamida 90 tasi toʻgʻri baholanadi.",
    ],
  },
  "forest-knn": {
    title: "Qoʻshnilardan soʻra",
    goal: "Jonivor nechta eng yaqin qoʻshnisidan maslahat soʻrashini tanlang, toki u yangi oʻrmonda kamroq adashsin.",
    beats: [
      "Yana bir usul: tanish rezavorlar orasidan yangisiga eng oʻxshashlarini, yaʼni eng yaqin qoʻshnilarini topib, koʻpchilik nima desa, shuni qilish. Kafe tanlaganda ham bitta emas, bir nechta doʻstdan soʻraymiz.",
      "Soʻraladigan qoʻshnilar soni `k` deyiladi. Muammo shundaki, qirqta tanish rezavordan oltitasining yorligʻi xato: maʼlumotlarda shovqin, yaʼni tasodifiy xatolar bor.",
      "`k = 1` boʻlsa, jonivor bitta qoʻshnini tinglaydi va uning xatosini takrorlaydi. Qoʻshnilar koʻp boʻlsa, bitta xatoning taʼsiri kamayadi, lekin juda katta `k` turlar orasidagi chegarani xiralashtiradi.",
    ],
    success: "jonivorlar oldin koʻrmagan 100 ta rezavordan kamida 90 tasini toʻgʻri baholaydi.",
    learned:
      "Qoʻshnilar usuli oʻxshash misollarning ovozi bilan hal qiladi: bitta qoʻshni oson adashadi, bir nechtasi kamroq adashadi.",
    hints: [
      "Yangi rezavorning yagona qoʻshnisi xato yorliqli boʻlsa, nima boʻladi?",
      "Qoʻshnilar koʻp boʻlsa, qolganlarini yengish uchun nechta xato qoʻshni kerak?",
      "Nega bu yerda qoʻshnilar soni doim toq?",
    ],
    checks: ["100 ta yangi rezavordan kamida 90 tasi toʻgʻri baholanadi."],
  },
  "forest-mislabel": {
    title: "Bag-inspektor: begona savatlar",
    goal: "Birovning saralashida notoʻgʻri savatga tushgan toʻrtta rezavorni toping va ularni joyiga oʻtkazing.",
    beats: [
      "Bu 24 ta rezavorni sizdan oldin kimdir saralagan va toʻrt marta adashgan. Jonivorlar yorliqlardan boricha oʻrganadi: yorliq xato ekanini ular bila olmaydi.",
      "Yomon maʼlumotdan nodon jonivor chiqadi. Shu savatlardan oʻrgangan jonivorlar zaharli butaga borib, mevasini yeydi. Kirishda axlat boʻlsa, chiqishda ham axlat boʻladi.",
      "Begona bulut ichida yotgan rezavorlarni qidiring: zaharli savatdagi qizil dogʻli rezavorni yoki yeyiladigan savatdagi koʻkimtir silliq rezavorni.",
    ],
    success:
      "24 ta rezavorning hammasi toʻgʻri savatda va ulardan oʻrgangan jonivorlar 100 ta yangi rezavordan kamida 97 tasini toʻgʻri baholaydi.",
    learned:
      "Model yorliqlardagi xatolarni takrorlaydi, shuning uchun maʼlumotlar oʻrganishdan oldin tekshiriladi.",
    hints: [
      "Qaysi rezavorni boshqa turdagi rezavorlar oʻrab olgan?",
      "Bu oʻrmonda yeyiladigan rezavorlar qanday rangda va ularda dogʻ koʻpmi?",
      "Yorligʻi toʻgʻri boʻlgan rezavorni ham oʻtkazmadingizmi va u chegaraning qaysi tomonida yotibdi?",
    ],
    checks: [
      "24 ta rezavorning hammasi toʻgʻri savatda.",
      "100 ta yangi rezavordan kamida 97 tasi toʻgʻri baholanadi.",
    ],
  },
  "forest-line": {
    title: "Yaltiroq qoʻngʻizlar chizigʻi",
    goal: "Yaltiroq qoʻngʻizlar buluti orqali har biriga imkon qadar yaqin oʻtadigan toʻgʻri chiziq torting.",
    beats: [
      "Yulduzli dalada yaltiroq qoʻngʻizlar qanchalik keksa boʻlsa, shunchalik baland uchadi. Ularning buluti orqali toʻgʻri chiziq tortsangiz, faqat yoshini bilib, balandligini taxmin qila olasiz. Bu — regressiya: sonni bashorat qilish.",
      "Chiziq ikki son bilan beriladi: balandlik = `w` × yosh + `b`. `w` — qiyalik, yaʼni yosh oshganda chiziq qanchalik koʻtarilishi; `b` — chiziq qaysi balandlikdan boshlanishi.",
      "Qoʻngʻizdan chiziqqacha boʻlgan ip — qoldiq, yaʼni chiziqning shu misoldagi xatosi. Hamma qoldiqlarning kvadratlari qoʻshilib, ularning soniga boʻlinadi: bu oʻrtacha kvadratik xato, MSE.",
    ],
    success: "chiziqning oʻrtacha kvadratik xatosi 0,005 dan oshmaydi.",
    learned:
      "Chiziqli regressiya hamma nuqtalargacha boʻlgan xatolari yigʻindisi eng kichik chiziqni tortadi.",
    hints: [
      "Qoldiq iplari qayoqqa choʻzilgan: yuqoriga yoki pastga, bu chiziq haqida nima deydi?",
      "Chapda chiziq bulutdan pastda, oʻngda esa yuqorida boʻlsa, nimani oʻzgartirish kerak: qiyalikni yoki boshlanishini?",
      "Eng yosh qoʻngʻizlar yonida chiziq qayerdan oʻtyapti?",
    ],
    checks: ["Oʻrtacha kvadratik xato 0,005 dan oshmaydi."],
  },
  "forest-valley": {
    title: "Xatolar vodiysi",
    goal: "Shar vodiy tubiga dumalab tushadigan va undan uchib chiqib ketmaydigan oʻrganish tezligini tanlang.",
    beats: [
      "Har bir chiziq — bu relyefdagi bir nuqta, relyefning balandligi esa uning xatosi. Eng yaxshi chiziq vodiy tubida yotadi. Kompyuter vodiyni butunlay koʻrmaydi: tumandagi yoʻlovchi kabi, faqat oyogʻi ostidagi qiyalikni sezadi.",
      "Gradiyent tushish: har qadamda shar qiyalik boʻylab pastga yuradi. Oʻrganish tezligi qadam qanchalik katta ekanini bildiradi. Bu yerda qirqta qadam bor.",
      "Qadam juda kichik boʻlsa, shar tubga yetib bormaydi. Juda katta boʻlsa, tubdan sakrab oʻtadi, har safar balandroq, va oxiri vodiydan uchib chiqadi.",
    ],
    success: "qirq qadamdan keyin xato 0,006 dan oshmaydi va hech bir qadamda oʻsmaydi.",
    learned:
      "Oʻrganish — xato boʻylab kichik qadamlar bilan pastga tushish: juda katta qadam tubdan oshib ketadi, juda kichigi yetib bormaydi.",
    hints: [
      "Shar qirq qadamda tubga yetdimi yoki qiyalikda qolib ketdimi?",
      "Qadam juda katta boʻlsa, xato egri chizigʻida nima koʻrinadi?",
      "Sharni vodiydan uloqtirib yubormaydigan eng katta qiymat qaysi?",
    ],
    checks: [
      "Qirq qadamdan keyin xato 0,006 dan oshmaydi.",
      "Xato egri chizigʻi biror marta ham yuqoriga koʻtarilmadi.",
    ],
  },
  "forest-mse": {
    title: "Kodli tosh: xato",
    goal: "`mse(points, w, b)` funksiyasini oxiriga yetkazing: u chiziqning oʻrtacha kvadratik xatosini qaytarsin.",
    beats: [
      "Endi shu xatoni oʻzingiz, haqiqiy JavaScript kodida hisoblaysiz. Funksiya — nomi bor kod boʻlagi: u maʼlumot oladi, hisoblaydi va javobni `return` orqali qaytaradi.",
      "`points` — qoʻngʻizlar roʻyxati, har birida `x` (yoshi) va `y` (balandligi) bor. Har biri uchun chiziqning taxmini `w * point.x + b`, xato esa taxmindan haqiqiy balandlikni ayirganda chiqadi.",
      "Xato kvadratga koʻtariladi: shunda minus plusga aylanadi, katta xatolar esa koʻproq hisobga olinadi. Kvadratlar `total` ga qoʻshiladi, oxirida esa qoʻngʻizlar soniga boʻlinadi.",
    ],
    success:
      "funksiya beshta yashirin tekshiruvning hammasida namunadagi bilan bir xil xatoni beradi.",
    learned:
      "Oʻrtacha kvadratik xato shunday hisoblanadi: har bir xatoni kvadratga koʻtarib, hammasini qoʻshib, nuqtalar soniga boʻlinadi.",
    hints: [
      "Hozir sikl ichida `total` bilan nima boʻlyapti?",
      "Qaysi amal minusni plusga aylantiradi va katta xatoni kichigidan koʻproq hisobga oladi?",
      "Yigʻindimi yoki oʻrtachami: funksiya eng oxirida nimani qaytarishi kerak?",
    ],
    checks: [
      "Beshta yashirin tekshiruvning hammasi verguldan keyin oltita xonagacha namuna bilan mos.",
    ],
  },
  "forest-neuron": {
    title: "Bitta neyron",
    goal: "Neyronning ikki vazni va siljishini sozlang: u yalanglikdagi oʻn ikkita rezavorning hammasini toʻgʻri baholasin.",
    beats: [
      "Neyron — kichkina hakam. U rezavorning har bir belgisini oʻz vazniga koʻpaytiradi, qoʻshadi va siljishni qoʻshadi. Belgi — rezavorda koʻrinadigan narsa: rangi yoki dogʻlari. Natija noldan katta boʻlsa — “yeyiladigan”.",
      "Vazn belgining qanchalik muhimligini va yoʻnalishini bildiradi: plyus “yeyiladigan” tomonga, minus “zaharli” tomonga tortadi. Siljish chegarani burmasdan suradi.",
      "Neyronning yerdagi chegarasi — toʻgʻri chiziq. Hozir neyron faqat dogʻlarga qaraydi, bu yalanglikda esa rang muhimroq.",
    ],
    success: "yalanglikdagi 12 ta rezavorning hammasi chegaraning toʻgʻri tomonida.",
    learned:
      "Neyron belgilarni vaznlarga koʻpaytirib, siljishni qoʻshadi va shu bilan “ha” va “yoʻq” orasida toʻgʻri chegara tortadi.",
    hints: [
      "Bu yalanglikda qaysi belgi yeyiladigan rezavorlarni zaharlilaridan eng yaxshi ajratadi?",
      "Rang vazni dogʻlar vaznidan katta boʻlsa, chegara bilan nima boʻladi?",
      "Qaysi rezavor hali ham begona tomonda va uni qamrab olish uchun chegarani qayoqqa surish kerak?",
    ],
    checks: ["12 ta rezavorning hammasi toʻgʻri baholanadi."],
  },
  "forest-rate": {
    title: "Oʻrganish tezligi",
    goal: "Neyron ellik qadamda deyarli adashmay qoladigan oʻrganish tezligini tanlang.",
    beats: [
      "Endi neyron vaznlarni oʻzi sozlaydi: bu oʻrganish. Har qadamda u qanchalik adashganiga qaraydi va vaznlarni xato kamroq boʻladigan tomonga biroz suradi.",
      "Oʻrganishdagi xato yoʻqotish deyiladi. Neyron ishonch bilan adashsa, yoʻqotish katta boʻladi; toʻgʻri va ishonchli boʻlsa, deyarli nolga teng. Yoʻqotish egri chizigʻi uning har qadamda qanday tushishini koʻrsatadi.",
      "Qadamlar bor-yoʻgʻi ellikta. Oʻrganish tezligi juda kichik boʻlsa, yoʻqotish tushishga ulgurmaydi.",
    ],
    success: "oʻrganish oxirida oʻtloqdagi rezavorlar boʻyicha yoʻqotish 0,22 dan oshmaydi.",
    learned:
      "Oʻrganish tezligi sinab koʻrib tanlanadi va yoʻqotish egri chizigʻiga qaraladi: u tez va sakramasdan tushishi kerak.",
    hints: [
      "Ellik qadamda yoʻqotish egri chizigʻi qanchalik tushdi?",
      "Har bir qadamni bir necha baravar kattalashtirsangiz nima boʻladi?",
      "Egri chiziq qayerda tez tushadi, lekin hali tepaga-pastga sakray boshlamaydi?",
    ],
    checks: ["Oʻrganish oxirida yoʻqotish 0,22 dan oshmaydi."],
  },
  "forest-ring": {
    title: "Zaharli halqa",
    goal: "Neyronga yashirin yordamchilar qoʻshing, toki gala halqali yalanglikdagi hamma rezavorni toʻgʻri baholasin.",
    beats: [
      "Bu yerda yeyiladigan rezavorlar doira ichida, zaharlilari esa uning atrofida halqa boʻlib oʻsadi. Bitta neyron faqat toʻgʻri chiziq torta oladi, toʻgʻri chiziq bilan esa doirani halqadan ajratib boʻlmaydi: eng yaxshisi — 24 tadan 14 tasi.",
      "Yashirin qatlam — rezavor bilan javob orasidagi bir nechta neyron. Har biri oʻz chizigʻini tortadi, oxirgi neyron esa ularning fikrini yigʻadi. Toʻgʻri taxtalardan qurilgan devor kabi: ular birgalikda yalanglikni oʻrab oladi.",
      "Neyronlar juda kam boʻlsa, doira burchakli chiqadi. Ularni bittadan qoʻshing va yerdagi fikrlar xaritasiga qarang.",
    ],
    success: "yalanglikdagi 24 ta rezavorning hammasi toʻgʻri baholanadi.",
    learned:
      "Bitta neyron faqat toʻgʻri chiziq torta oladi, yashirin qatlam esa bir necha chiziqdan egri chegara yasaydi.",
    hints: [
      "Nega bitta toʻgʻri chiziq doirani uning atrofidagi halqadan ajrata olmaydi?",
      "Biror joyni har tomondan oʻrab olish uchun nechta toʻgʻri taxta kerak?",
      "Qaysi rezavorlar hali ham notoʻgʻri tomonda va neyronlar koʻpayganda bu oʻzgaradimi?",
    ],
    checks: ["24 ta rezavorning hammasi toʻgʻri baholanadi."],
  },
  "forest-features": {
    title: "Jonivor nimani koʻradi",
    goal: "Jonivorlar rezavorning qaysi belgilariga qarashini tanlang, toki ular yangi rezavorlarni toʻgʻri baholasin.",
    beats: [
      "Belgilar — jonivor rezavorda koʻradigan narsalar: rangi, dogʻlari, kattaligi, hidi. Har bir belgi ham foydali emas. Shamollashni aniqlayotgan shifokor kurtkangizning rangiga qaramaydi.",
      "Bu oʻrmonda toʻrt belgidan uchtasi hal qiladi, bittasi esa shovqin: u rezavor haqida hech narsa demaydi. Lekin kichik tanlanmada, yaʼni oz sonli misollarda, shovqin tasodifan foydali boʻlib koʻrinishi mumkin.",
      "Shovqinga qaraydigan jonivorlar tasodifni oʻrganib oladi va yangi oʻrmonda adashadi. Turli toʻplamlarni sinab koʻring va har biri nechta yangi rezavorni toʻgʻri baholashini solishtiring.",
    ],
    success: "jonivorlar 100 ta yangi rezavordan kamida 90 tasini toʻgʻri baholaydi.",
    learned:
      "Model faqat unga berilgan belgilarni koʻradi: foydalilari yordam beradi, keraksizlari chalgʻitadi.",
    hints: [
      "Faqat rangga qaralsa, nechta yangi rezavor toʻgʻri baholanadi?",
      "Qaysi belgi qoʻshilganda yangi oʻrmondagi natija yaxshilanish oʻrniga yomonlashadi?",
      "Belgi oʻttizta rezavorda foydali koʻrinib, yuzta yangisida hech narsani anglatmasligi mumkinmi?",
    ],
    checks: ["100 ta yangi rezavordan kamida 90 tasi toʻgʻri baholanadi."],
  },
  "forest-fog": {
    title: "Tumanli oʻrmon",
    goal: "Oʻrganishni sozlang: gala oʻz misollarini yodlab olmasin, yangi oʻrmonni esa toʻgʻri baholasin.",
    beats: [
      "Javoblarni yodlab olgan oʻquvchi yangi savolda qoqilib qoladi. Gala ham shunday: 5000 qadamda u oʻzining 40 ta rezavorining deyarli hammasini, xato yorliqlari bilan birga, yodlab oladi va yangi oʻrmonda adashadi.",
      "Bu — haddan tashqari moslashish: model qoida oʻrniga shovqinni oʻrgangan. Yangi rezavorlardagi egri chiziq avval tushadi, keyin yana oʻsadi, oʻz misollaridagisi esa hamon tushishda davom etadi.",
      "Erta toʻxtatish — yangi rezavorlardagi yoʻqotish hali past paytda oʻrganishni tugatish. Ikkala egri chiziqqa ham qarang.",
    ],
    success:
      "gala oldin koʻrmagan tumanli oʻrmonning 100 ta rezavoridan kamida 88 tasini toʻgʻri baholaydi.",
    learned:
      "Ortiqcha oʻrganish — misollarni yodlab, yangisini tushunmaslik; uni soddaroq model va oʻz vaqtida toʻxtash davolaydi.",
    hints: [
      "Yangi rezavorlardagi egri chiziq qaysi paytda tushishdan toʻxtaydi?",
      "Bu yerda nima foydaliroq: uzoqroq oʻrganishmi yoki ertaroq toʻxtashmi?",
      "Gala oʻz misollarini va yangilarini qanday baholaydi, nega farq shunchalik katta?",
    ],
    checks: ["100 ta yangi rezavordan kamida 88 tasi toʻgʻri baholanadi."],
  },
  "forest-gather": {
    title: "Yaltiroq dron",
    goal: "Dronni tumandagi bogʻlar boʻylab olib yuring va kamida uchta turli bogʻdan rezavor yigʻing.",
    beats: [
      "Tumanli oʻrmonda beshta bogʻ bor va har biridan yeyiladigan rezavorlar tugaydigan chegaraning faqat bir qismi koʻrinadi. Bitta bogʻda oʻsgan jonivorlar butun oʻrmon ham shunday deb oʻylaydi.",
      "Model faqat maʼlumotlarida bor narsani biladi. Misollar qanchalik xilma-xil boʻlsa, u yangi narsani shunchalik yaxshi baholaydi. Sayyoh mamlakatni bitta koʻchani koʻrgan odamdan yaxshiroq tushunadi.",
      "Dronni yoʻnalish tugmalari yoki WASD bilan boshqaring yoxud xarita ostidagi bogʻ tugmalarini bosing. Gala yigʻilgan hamma narsadan oʻrganadi.",
    ],
    success:
      "rezavorlar kamida uchta bogʻdan yigʻilgan va gala 100 ta yangi rezavordan kamida 75 tasini toʻgʻri baholaydi.",
    learned:
      "Xilma-xil misollar koʻp bir xil misoldan foydaliroq: model faqat maʼlumot yigʻilgan joylarni biladi.",
    hints: [
      "Bitta bogʻdan doira chegarasining qaysi qismi koʻrinadi?",
      "Qaysi bogʻlar bir-biridan uzoqda joylashgan?",
      "Yigʻilganlarga yana bitta bogʻ qoʻshilsa, yangi oʻrmonda nima oʻzgaradi?",
    ],
    checks: [
      "Rezavorlar kamida uchta bogʻdan yigʻilgan.",
      "100 ta yangi rezavordan kamida 75 tasi toʻgʻri baholanadi.",
    ],
  },
  "forest-fair": {
    title: "Adolatli oʻrmon",
    goal: "Tanlanmani koʻk va qizil mox orasida boʻling: gala ikkalasining rezavorlarini ham birdek yaxshi baholasin.",
    beats: [
      "Tanlanma — model oʻrganadigan misollar. Bu yerda unda faqat koʻk moxdagi rezavorlar bor, qizil moxda esa gala deyarli har uchinchi rezavorda adashadi.",
      "Yeyiladigan rezavor qoidasi ikkala moxda ham bir xil, lekin gala faqat yarmini koʻrgan. Bu — bir tomonlama tanlanma: model maʼlumotlarda boʻlmaganlarga nisbatan adolatsiz. Hayotda bu yuzlar, ovozlar va tillar bilan ham boʻladi.",
      "Tanlanmadagi qirqta oʻrinni slayder bilan boʻling. Har bir moxdagi toʻgʻri javoblar ulushini va ular orasidagi farqni solishtiring.",
    ],
    success:
      "har bir mox kamida 85 % hollarda toʻgʻri baholanadi, ular orasidagi farq esa 10 foiz punktidan oshmaydi.",
    learned:
      "Maʼlumotda biror guruh kam boʻlsa, model unda koʻproq adashadi, shuning uchun aniqlik har bir guruh uchun alohida hisoblanadi.",
    hints: [
      "Hozir tanlanmada qizil moxdan nechta rezavor bor?",
      "Tanlanmani butunlay qizil moxga bersangiz, koʻk mox bilan nima boʻladi?",
      "Qanday boʻlishda ikkala ulush ham baland va bir-biriga yaqin boʻladi?",
    ],
    checks: [
      "Har bir mox kamida 85 % hollarda toʻgʻri baholanadi, ulushlar orasidagi farq esa 10 foiz punktidan oshmaydi.",
    ],
  },
  "forest-oracle": {
    title: "Bashoratchi daraxt",
    goal: "Ibora kartochkalarini toʻrtta niyat boʻyicha saralang va daraxtni jonivorlarning savollarini tushunishga oʻrgating.",
    beats: [
      "Bashoratchi daraxt savollarga javob beradi, lekin qanchalik yaxshi oʻrgatilgan boʻlsa, shunchalik yaxshi. Bu kichik chatbot: u javob toʻqimaydi, balki niyatni, yaʼni soʻrovchi nima istayotganini taxmin qilib, tayyor javobni tanlaydi.",
      "Niyatlar toʻrtta: salomlashish, kristallar, xavf, xayrlashish. Daraxt iborani soʻzlar xaltasi deb koʻradi: unda qaysi soʻzlar borligiga qaraydi, ularning tartibiga emas. Har soʻzdan birinchi beshta harfni oladi, shuning uchun “kristallar” va “kristall” bir xil.",
      "Keyin jonivorlar daraxt koʻrmagan oʻn ikkita savol beradi. Ehtiyot boʻling: baʼzi kartochkalar bir-biriga oʻxshaydi, lekin maʼnosi boshqa.",
    ],
    success: "daraxt 12 ta yangi savoldan kamida 10 tasini toʻgʻri tushunadi.",
    learned:
      "Til modeli yorliqli iboralardan oʻrganadi va niyatni soʻzlardan taniydi, hatto aynan shunday savolni koʻrmagan boʻlsa ham.",
    hints: [
      "Qaysi kartochkalar salomlashadi, qaysilari xayrlashadi, hatto bir xil boshlansa ham?",
      "Kartochkadagi qaysi soʻz uning niyati haqida eng koʻp gapiradi?",
      "Daraxt qaysi savolni notoʻgʻri tushundi va uni qaysi kartochka chalgʻitdi?",
    ],
    checks: ["12 ta yangi savoldan kamida 10 tasi toʻgʻri tushunildi."],
    oracle: {
      phrases: [
        { text: "Salom!", intent: "greeting" },
        { text: "Assalomu alaykum, daraxt!", intent: "greeting" },
        { text: "Xayrli tong!", intent: "greeting" },
        { text: "Xayrli kech, oʻrmon!", intent: "greeting" },
        { text: "Salom, dono daraxt", intent: "greeting" },
        { text: "Qalaysan, daraxt?", intent: "greeting" },
        { text: "Kristallar qayerda?", intent: "crystals" },
        { text: "Kristallni qanday topaman?", intent: "crystals" },
        { text: "Menga kristallarni koʻrsat", intent: "crystals" },
        { text: "Yaltiroq toshlar qayerda?", intent: "crystals" },
        { text: "Nurli tosh topmoqchiman", intent: "crystals" },
        { text: "Bu yerda kristall bormi?", intent: "crystals" },
        { text: "Bu yer xavflimi?", intent: "danger" },
        { text: "Bu rezavorlar zaharlimi?", intent: "danger" },
        { text: "Nimadan qoʻrqishim kerak?", intent: "danger" },
        { text: "Bu yerda chuqur bormi?", intent: "danger" },
        { text: "Bu joy xavfsizmi?", intent: "danger" },
        { text: "Yoʻlda tuzoq bormi?", intent: "danger" },
        { text: "Xayr!", intent: "goodbye" },
        { text: "Xayr, dono daraxt", intent: "goodbye" },
        { text: "Xayrli tun!", intent: "goodbye" },
        { text: "Koʻrishguncha, oʻrmon", intent: "goodbye" },
        { text: "Men ketishim kerak", intent: "goodbye" },
        { text: "Omon boʻl, daraxt", intent: "goodbye" },
      ],
      // The creatures type as people do: “Ko'rishguncha” with a typewriter apostrophe, and
      // “o‘rmon” with a quotation mark. The Tree's tokenizer reads both as the right letters.
      questions: [
        { text: "Salom, o‘rmon!", intent: "greeting" },
        { text: "Assalomu alaykum!", intent: "greeting" },
        { text: "Xayrli tong, daraxt", intent: "greeting" },
        { text: "Kristallar qayerda bor?", intent: "crystals" },
        { text: "Yaltiroq tosh koʻrsat", intent: "crystals" },
        { text: "Kristall topsam boʻladimi?", intent: "crystals" },
        { text: "Bu yerda xavfli joy bormi?", intent: "danger" },
        { text: "Zaharli rezavor bormi?", intent: "danger" },
        { text: "Tuzoqlar bormi?", intent: "danger" },
        { text: "Xayr, oʻrmon!", intent: "goodbye" },
        { text: "Ko'rishguncha!", intent: "goodbye" },
        { text: "Xayrli tun, daraxt", intent: "goodbye" },
      ],
      replies: {
        greeting: "Salom, yoʻlovchi! Oʻrmon seni koʻrganidan xursand.",
        crystals: "Kristallar ildizlarim yonida, soy ortida yaltiraydi.",
        danger: "Ehtiyot boʻl: zaharli rezavorlardan va soy yonidagi chuqurdan uzoqroq yur.",
        goodbye: "Oq yoʻl! Yana kel.",
      },
    },
  },
};

export default words;
