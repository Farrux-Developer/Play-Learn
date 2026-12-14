import type { WorkshopWords } from "@/content/workshop-schema";

// Olamlar ustaxonasining soʻzlari: stansiyalar nomlari va har bir missiya uchun bitta kalit,
// content/games/workshop.ts dagi tartibda. Oʻyin yozilgan rus tilidan tarjima qilingan.
const words: WorkshopWords = {
  stations: {
    physics: "Fizika",
    loop: "Oʻyin sikli",
    design: "Oʻyin dizayni",
    studio: "3D studiya",
    lag: "Lag",
  },
  missions: {
    "workshop-gravity": {
      title: "Gravitatsiya",
      goal: "Gravitatsiya va sakrash tezligini shunday tanlang: robot toʻsin ostidagi jarlikdan uchib oʻtib, narigi tokchaga qoʻnsin.",
      beats: [
        "Bu — Olamlar ustaxonasi: bu yerda oʻyin xuddi soatsoz soatni yiqqandek qismma-qism yigʻiladi. Oʻyin dvigateli — qahramonlarni qoidalar boʻyicha soniyasiga koʻp marta siljitadigan dastur. Birinchi qoida — gravitatsiya: u robotni doim pastga tortadi.",
        "Sakrash — itarilish paytidagi yuqoriga tezlik. Gravitatsiya bu tezlikni robot tusha boshlaguncha olib qoʻyadi. Oydagidek kuchsiz gravitatsiya uzoq va baland sakrash beradi, Yupiterdagidek kuchlisi esa yerga bosib turadi.",
        "Jarlik ustida toʻsin osilib turibdi. Juda baland sakrasangiz, robot boshini unga uradi, juda past sakrasangiz, yetib bormaydi. “Oʻynash”ni bosing, sakrashni kuzating va u aniq tushguncha slayderlarni suring.",
      ],
      success:
        "robot toʻsinga bir marta ham tegmasdan jarlikdan uchib oʻtadi va narigi tokchada toʻxtaydi.",
      learned:
        "Sakrash — gravitatsiya asta-sekin kamaytiradigan yuqoriga tezlik: balandlik ham, masofa ham shu ikkisiga bogʻliq.",
      hints: [
        "Oyda sakrash bilan nima boʻladi: robot Yerdagidan balandroq koʻtariladimi yoki pastroqmi?",
        "Qaysi sayyorada robot xuddi oʻzingiz odatlangandek sakragan boʻlardi?",
        "Robot toʻsinga urilsa, sayyorani oʻzgartirmasdan qaysi slayder uning sakrashini pasaytiradi?",
      ],
      checks: ["Robot narigi tokchaga qoʻnadi.", "Robot boshini toʻsinga bir marta ham urmaydi."],
    },
    "workshop-friction": {
      title: "Ishqalanish",
      goal: "Yerning ilashishi va yugurish tezligini shunday tanlang: robot “yugurish”ni qoʻyib yuborgach, bayroq yonida toʻxtasin.",
      beats: [
        "Aravachani muz ustida itarsangiz, u uzoq dumalaydi, gilam ustida esa darhol toʻxtaydi. Sirpanishda tezlikni soʻndiradigan kuch ishqalanish deyiladi. Dvigatelda uni ilashish belgilaydi: yer oyoqlarni qanchalik mahkam ushlashi.",
        "Inersiya — jismning oʻz tezligini saqlash odati. Robot yuguradi, “yugurish”ni qoʻyib yuboradi va ishqalanish butun tezligini olib qoʻymaguncha sirpanadi: har soniyada u ilashish × 9,8 m/s tezlik yoʻqotadi.",
        "Hozir yer deyarli muzdek, robot esa chetdan sirpanib ketadi. Yugurish qancha tez boʻlsa, sirpanish shuncha uzun, shuning uchun ikkala slayder birga ishlaydi. Bayroq ostida chiziq bor: robot aynan unda toʻxtashi kerak.",
      ],
      success:
        "robot “yugurish”ni qoʻyib yuboradi, sirpanadi va bayroq ostidagi chiziqda toʻxtaydi.",
      learned:
        "Ishqalanish tugma qoʻyib yuborilgach tezlikni soʻndiradi: qahramon sirpanadimi yoki mahkam turadimi, shunday sozlanadi.",
      hints: [
        "Yer oyoqlarni mahkamroq ushlasa, sirpanish bilan nima boʻladi?",
        "Yugurish tezligini oʻzgartirmasangiz, qaysi ilashish robotni chetdan oldin, lekin bayroqdan oldin emas, toʻxtatadi?",
        "Nega sekin yugurganda robot bayroqqa umuman yetib bormasligi mumkin?",
      ],
      checks: ["Robot bayroq ostidagi chiziqda toʻxtaydi."],
    },
    "workshop-mass": {
      title: "Massa",
      goal: "Yashikning massasi va itarish kuchini shunday tanlang: yashik bosim plitasida toʻxtasin.",
      beats: [
        "Boʻsh qutini itarish oson, shkafni esa qiyin. Bu Nyuton qonuni: tezlanish, yaʼni tezlik qanchalik tez oʻsishi, kuchning massaga boʻlinganiga teng. Massa — jismda qancha modda borligi, kilogrammda (kg); kuch — itarish, nyutonda (N).",
        "Robot “yugurish”ni bosib turguncha yashikni itaradi, keyin qoʻyib yuboradi, yashik esa uni pol ishqalanishi toʻxtatguncha sirpanadi. Ishqalanish taxminan 2,9 m/s² olib qoʻyadi: bundan kuchsiz itarish yashikni joyidan ham qoʻzgʻatmaydi.",
        "Kuchli itarishdan yengil yashik plitadan oʻtib ketadi, juda ogʻiri esa joyidan jilmaydi. Plita tor: yashik unga oʻrtasi bilan turishi kerak. Kuchning massaga boʻlingani kerakli tezlanishni beradigan juftlikni qidiring.",
      ],
      success: "yashik oʻrtasi bilan bosim plitasiga turadi, robot esa uni hali ham siljita oladi.",
      learned:
        "Tezlanish — kuchning massaga boʻlinmasi: yashik qancha ogʻir boʻlsa, shuncha kuchli itarish kerak.",
      hints: [
        "Yashikning massasini ikki baravar kamaytirsangiz, u necha baravar tezroq tezlashadi?",
        "Nega 2 kg lik yashik 100 N itarishdan plitaning yonidan oʻtib ketadi?",
        "Yashik umuman joyidan qoʻzgʻalishi uchun qaysi biri kattaroq boʻlishi kerak: kuchning massaga boʻlinganimi yoki pol ishqalanishimi?",
      ],
      checks: [
        "Yashik bosim plitasida toʻxtaydi.",
        "Itarish yashikni ishqalanish sekinlatganidan kamida 0,5 m/s² koʻproq tezlashtiradi.",
      ],
    },
    "workshop-formula": {
      title: "Sakrash formulasi",
      goal: "Berilgan balandlikka aynan yetkazadigan sakrash tezligini qaytaruvchi `jumpSpeedFor(height, gravity)` funksiyasini yozing.",
      beats: [
        "Daraja dizayneri aytadi: “bu yerda 2 metrli tokcha”. Oʻyin dasturchisi buni sakrash tezligiga aylantiradi. Funksiya — nomli kod boʻlagi: u qiymatlarni, bu yerda balandlik va gravitatsiyani, oladi va javobni qaytaradi (`return`).",
        "Fizika qoidasi: g gravitatsiyada h balandlikka koʻtarilish uchun itarish tezligining kvadrati 2·g·h ga teng boʻlishi kerak. Kodda kvadrat ildiz — `Math.sqrt(x)`, koʻpaytirish — `*`.",
        "Hozir funksiya qoidaning bir qismini unutgan, robot esa tokchaning faqat yarmigacha koʻtariladi. Tekshiruv funksiyaga Yer, Mars va Yupiterdagi yashirin holatlarni beradi, keyin robot 1, 2 va 3 metrli tokchalarga sakraydi.",
      ],
      success:
        "funksiya barcha yashirin holatlarda toʻgʻri, robot esa uning tezligi bilan 1, 2 va 3 metrli tokchalarga chiqadi.",
      learned:
        "Sakrash balandligi taxmin qilinmaydi: uning tezligi gravitatsiya va balandlikdan formula bilan hisoblanadi.",
      hints: [
        "Tezlikning kvadrati maʼlum boʻlsa, `Math` ning qaysi funksiyasi tezlikning oʻzini beradi?",
        "Robot balandlikning roppa-rosa yarmigacha koʻtariladi: ildiz ostidagi sonni necha baravar oshirish kerak?",
        "Funksiya 0 balandlik uchun qanday tezlik qaytarishi kerak va hozir shuni qaytaryaptimi?",
      ],
      checks: [
        "Funksiya barcha yashirin holatlarda verguldan keyin uch xonagacha toʻgʻri.",
        "Uning tezligidagi sakrash robotning oyoqlarini har bir tokcha tepasiga, undan koʻpi bilan 0,1 m pastgacha koʻtaradi.",
      ],
    },
    "workshop-loop-order": {
      title: "Sikl tartibi",
      goal: "Oʻyin siklining toʻrtta blokini shunday tartiblang: robot darhol javob bersin, polga botmasin va taxtadan oʻtib tushmasin.",
      beats: [
        "Oʻyin multfilmga oʻxshaydi: soniyasiga koʻp marta yangi kadr chiziladi. Kadrgacha boʻladigan hamma narsa tik deyiladi, tiklarning takrorlanishi esa oʻyin sikli. Ustaxonaning suv charxpalagi har tikda bitta chelakka buriladi.",
        "Tikda toʻrtta ish bor. Kiritish (input) tugmalarni oʻqiydi. Yangilash (update) robotni qoidalar boʻyicha siljitadi. Toʻqnashuv (collide) uni pol va devorlardan itarib chiqaradi. Chizish (render) kadrni ekranda koʻrsatadi.",
        "Tartib muhim. Tugmalarni harakatdan keyin oʻqisangiz, robot bir kadr kech javob beradi. Toʻqnashuvdan oldin chizsangiz, ekranda u tizzasigacha polga botib turadi. Toʻqnashuvni harakatdan oldin tekshirsangiz, tez robot yupqa taxtadan oʻtib ketadi.",
      ],
      success:
        "bosilgan tugma oʻsha kadrning oʻzida koʻrinadi, robot hech bir kadrda polga botmaydi va taxtadan oʻtib tushmaydi.",
      learned:
        "Oʻyin har kadrda avval tugmalarni oʻqiydi, dunyoni siljitadi, toʻqnashuvlarni tekshiradi va shundan keyingina chizadi.",
      hints: [
        "Hali hech kim oʻqimagan tugma bosilishini harakat hisobga ola oladimi?",
        "Kadr robot poldan itarib chiqarilishidan oldin chizilsa, oʻyinchi nimani koʻradi?",
        "Yangilash hozirgina qilgan tushishni qaysi blok ushlab qolishi kerak?",
      ],
      checks: [
        "Bosilgan tugma oʻsha kadrning oʻzida koʻrinadi.",
        "Robot hech bir kadrda pol ichida turmaydi.",
        "Tez tushayotgan robot yupqa taxtada toʻxtaydi.",
      ],
    },
    "workshop-delta": {
      title: "Delta vaqt",
      goal: "`move(body, dt)` ni shunday qayta yozing: robot soniyasiga 30, 60 va 144 kadrda bir xil sakrasin.",
      beats: [
        "Ekranlar har xil: biri soniyasiga 30 kadr koʻrsatadi, boshqasi 144. Robotni har kadrda bir xil qadamga siljitsangiz, tez ekranda u deyarli besh baravar tez yuguradi. Oʻyin nimada oʻynalishiga bogʻliq boʻlmasligi kerak.",
        "Delta vaqt, `dt`, — oldingi kadrdan beri necha soniya oʻtgani: 30 kadrda 1/30, 144 kadrda 1/144. Bosib oʻtilgan yoʻl — tezlikning vaqtga koʻpaytmasi: soatiga 60 km tezlikdagi mashina yarim soatda 30 km yuradi.",
        "`body` — robotning tanasi: `x` va `y` — uning metrdagi joyi, `vx` va `vy` — metr/soniyadagi tezliklari. Gravitatsiya ham tezlikni kadrga emas, vaqtga qarab oladi. Hozir `move` kadr doim 1/60 soniya davom etadi deb hisoblaydi.",
      ],
      success:
        "soniyasiga 30, 60 va 144 kadrdagi uchta robot tokchaga chiqadi va deyarli bir paytda qoʻnadi.",
      learned:
        "Tezlik kadr vaqtiga, yaʼni `dt` ga koʻpaytiriladi, shunda oʻyin tez va sekin kompyuterda bir xil ketadi.",
      hints: [
        "Soniyasiga 144 kadrda bitta kadr qancha davom etadi, kod esa qancha deb oʻylaydi?",
        "Tezlik metr/soniyada berilgan boʻlsa, shu kadrdagi metrlarni olish uchun uni nimaga koʻpaytirish kerak?",
        "Gravitatsiya ham tezlikni har soniyada oʻzgartiradi: kodda yana qayerda oltmishdan bir qolib ketgan?",
      ],
      checks: [
        "Robot har qanday kadrlar chastotasida tokchaga chiqadi.",
        "Barcha robotlar toʻgʻri paytdan koʻpi bilan 0,15 s farq bilan qoʻnadi.",
      ],
    },
    "workshop-fixed-step": {
      title: "Oʻzgarmas qadam",
      goal: "Oʻyin har qanday kadrlarda bir xil sonli qadam qilishi va qotib qolgandan keyin boʻgʻilib qolmasligi uchun jamgʻargichli `frame(state, elapsed)` ni yozing.",
      beats: [
        "Kadrlar notekis keladi: goh 14 ms dan, goh 20 ms dan keyin (ms — soniyaning mingdan biri). Fizikani notekis vaqtga siljitsangiz, har bir sakrash biroz boshqacha chiqadi. Shuning uchun fizika bir xil uzunlikdagi `STEP` qadamlar bilan, soniyaning 1/60 qismidan, metronomdek yuradi.",
        "Jamgʻargich, `state.acc`, — vaqt choʻntakchasi. Har kadrda unga oʻtgan vaqt, `elapsed`, solinadi va unda bir qadamga yetarli vaqt bor ekan, qadam qilinadi (`state.step()`) va uning uzunligi olinadi. Qoldiq keyingi kadrni kutadi.",
        "Oʻyin 2 soniya qotib qolsa, choʻntakcha birdaniga 120 qadam talab qiladi, bundan kadr yanada choʻziladi — bu “oʻlim spirali”. Shuning uchun bitta kadrda choʻntakchaga `MAX_FRAME` dan, chorak soniyadan, koʻp solinmaydi.",
      ],
      success:
        "kadrlarning uchta notekis yozuvi bir xil sonli qadam va robotning bir xil joyini beradi, 2 soniyalik qotish esa koʻpi bilan 15 qadamga tushadi.",
      learned:
        "Fizika teng qadamlar bilan hisoblanadi, ortgan vaqt esa yigʻib boriladi: shunda sakrash har qanday kadrda bir xil.",
      hints: [
        "Choʻntakchadan hech narsa olinmasa, qadamdan keyin unda nima qoladi?",
        "Choʻntakchada yana bitta qadamga vaqt yetguncha qaysi sikl qadamni takrorlaydi?",
        "Choʻntakchaga solinadigan vaqt cheklanmasa, 2 soniyalik kadr necha qadam qiladi?",
      ],
      checks: [
        "Kadrlarning uchta notekis yozuvi bir xil sonli qadam va bir xil joylarni beradi.",
        "2 soniyalik kadr koʻpi bilan 15 qadam qiladi.",
      ],
    },
    "workshop-engine-bug": {
      title: "Buzilgan dvigatel",
      goal: "Robot bayroqqa yetib borishi uchun birovning `update(body, input, dt)` funksiyasidagi uchta xatoni toping va tuzating.",
      beats: [
        "Bag — dasturdagi xato, debaglash esa baglarni qidirish. Bu dvigatelni boshqa birov yozgan va unda uchta bag bor. Debug rejimi yordam beradi: u xitbokslarni (dvigatel tegishlarni tekshiradigan koʻrinmas ramkalarni) va tezlik strelkasini chizadi.",
        "Kodni qatorma-qator oʻqing va koʻrganingiz bilan solishtiring. `input.jump` sakrash bosilgan kadrda rost, `body.onGround` esa robot yerda turganda. `&&` “ikkalasi ham”, `||` esa “hech boʻlmasa bittasi” degani.",
        "Oldingi missiyalarni eslang: gravitatsiya pastga tortadi, soniyasiga oʻzgaradigan hamma narsa esa `dt` ga koʻpaytiriladi. Xatolarni bittadan tuzating va qayta ishga tushiring: shunda har bir tuzatish nimani oʻzgartirgani koʻrinadi.",
      ],
      success: "robot jarlikdan sakrab oʻtadi, sekinlashadi va bayroq ostidagi chiziqda toʻxtaydi.",
      learned:
        "Xato xatti-harakatdan topiladi: yuqoriga uchsa — gravitatsiya ishorasiga, oʻzi sakrasa — sakrash shartiga qarang.",
      hints: [
        "Robot birinchi lahzadayoq qayoqqa uchib ketadi va gravitatsiya qayoqqa tortishini qaysi qator hal qiladi?",
        "Robot yerda turgan boʻlsa-yu, sakrashni hech kim bosmagan boʻlsa, u sakrashi kerakmi?",
        "Ishqalanish tezlikni kadrga qarab oladimi yoki soniyaga qarab, unda `dt` bilan nima qilish kerak?",
      ],
      checks: ["Robot bayroq ostidagi chiziqda toʻxtaydi."],
    },
    "workshop-feel": {
      title: "Oʻyin hissi",
      goal: "Koyot vaqti va sakrash buferini shunday tanlang: odamdek oʻynaydigan botlar tokchalardan oʻtsin, tuzoq-chuqurdan esa oʻtib boʻlmasin.",
      beats: [
        "Oʻyinchi sakrashni hech qachon ideal paytda bosmaydi: chetdan biroz keyin yoki qoʻnishdan biroz oldin. Oʻyin hissi (game feel) — oʻyin sizni tinglayotgandek tuygʻu. Uni ikkita kichik yon berish beradi, millisekundlarda (ms, soniyaning mingdan biri).",
        "Koyot vaqti — chetdan keyin yana qancha vaqt sakrash mumkinligi, xuddi pastga qaramaguncha havoda yuguradigan multfilmdagi koyot kabi. Sakrash buferi — oʻyin qoʻnishdan oldin qilingan bosishni qancha eslab qolishi.",
        "Odamlardek oʻynaydigan dasturlar — oʻnta bot 80 dan 140 ms gacha kechikib bosadi. Daraja oxirida oddiy sakrash bilan oʻtib boʻlmaydigan keng tuzoq-chuqur bor: koyot vaqti juda uzun boʻlsa, robot uning ustidan havoda yugurib oʻtadi.",
      ],
      success:
        "10 ta botdan kamida 8 tasi barcha tokchalardan oʻtadi, tuzoq-chuqurdan esa havoda oʻtib boʻlmaydi.",
      learned:
        "Yaxshi oʻyin biroz yordam beradi: koyot vaqti va sakrash buferi ozgina kech yoki erta bosishni kechiradi.",
      hints: [
        "Bufer nolga teng boʻlsa, qoʻnishdan bir lahza oldin qilingan bosish bilan nima boʻladi?",
        "Chetdan tushib boʻlgach sakrashni bosgan oʻyinchini qaysi slayder qutqaradi?",
        "Soniyasiga 4 m tezlikda yugurayotgan robot 100 ms koyot vaqtida havoda necha metr yuguradi?",
      ],
      checks: [
        "10 ta botdan kamida 8 tasi tokchalardan oʻtadi.",
        "Tuzoq-chuqurdan havoda oʻtib boʻlmaydi.",
      ],
    },
    "workshop-difficulty": {
      title: "Qiyinlik egri chizigʻi",
      goal: "Daraja toʻrt qismidagi jarliklar kengligini, dushmanlar tezligini va nazorat nuqtalarini qiyinlik bir tekis oshadigan qilib sozlang.",
      beats: [
        "Yaxshi daraja tepalikka oʻxshaydi: boshi oʻrgatadi, oxiri sinaydi. Bu qiyinlik egri chizigʻi. Boshidanoq qiyin boʻlsa, yangi oʻyinchi oʻyinni tashlaydi; hammasi oson boʻlsa, ustaga zerikarli. Jarlik slayderlari egri chiziqni ustunlar bilan chizadi.",
        "Darajani uch xil mahoratdagi qirqta bot oʻynaydi: yangilar, oʻyinchilar va ustalar. Har birining beshta joni bor. Qismlarda dushmanlar yuradi, ularga tegish bir jonga tushadi: ular qancha tez yursa, yonidan oʻtib ketish shuncha qiyin.",
        "Nazorat nuqtasi — bot halok boʻlgach qaytadan boshlaydigan joy. Tekshiruv toʻrt qismning har biridagi halokatlarni sanaydi. Ular qismdan qismga kamaymasligi kerak va hech bir qism barcha halokatlarning yarmidan koʻpini olmasligi kerak: bunday qism tepalik emas, devor.",
      ],
      success:
        "yangilar 100 dan kamida 60 holatda oxiriga yetadi, ustalar 95 holatda, yangilar oʻrtacha kamida bir marta halok boʻladi, halokatlar qismdan qismga oʻsadi va hech bir qism ularning yarmidan koʻpini olmaydi.",
      learned:
        "Qiyinlik oʻyinchilarda sinaladi: u asta-sekin oshishi kerak, yangi oʻyinchi yiqilsa ham, oxiriga yetib borsin.",
      hints: [
        "Hozir yangilarning koʻpchiligi qayerda halok boʻlyapti va u yerda nimani osonlashtirish mumkin?",
        "Oxirgi qismda halok boʻlgan yangi oʻyinchi uchun nazorat nuqtalari nimani oʻzgartiradi?",
        "Oxirgi qismda birinchisidan kamroq halok boʻlishsa, qaysi birini qiyinroq, qaysi birini osonroq qilish kerak?",
      ],
      checks: [
        "Yangilarning kamida 60 % i oxiriga yetadi.",
        "Ustalarning kamida 95 % i oxiriga yetadi.",
        "Yangilar oʻrtacha kamida bir marta halok boʻladi: daraja juda oson emas.",
        "Har bir qismda halokatlar oldingisidan kam emas.",
        "Hech bir qism barcha halokatlarning yarmidan koʻpini olmaydi.",
      ],
    },
    "workshop-rewards": {
      title: "Mukofotlar",
      goal: "Tangalarni shunday joylang: ular botni yashirin chiqishga olib borsin.",
      beats: [
        "Oʻyinchi qayerga chaqirishsa, oʻsha yoqqa boradi. Tangalar zanjiri ertakdagi non ushoqlariga oʻxshaydi: unga oʻylamay ergashishadi. Dizayner oʻyinchini shunday qilib bir ogʻiz soʻzsiz yetaklaydi. Hozir tangalar oʻngga, baland devor yonidagi boshi berk yoʻlga olib boradi.",
        "Yashirin chiqish chap tomonda tepada, tokchalar koʻtariladigan joyda. Tanga yigʻuvchi bot sakrab yeta oladigan eng yaqin tangaga, keyin navbatdagisiga boradi, yetadigan tanga qolmasa, oʻngga yuguradi.",
        "Har bir tangaga sakrab yetish mumkin boʻlishi kerak. Bot yoʻlidagi qoʻshni tangalar bir-biridan 2–4 katak narida yotadi: yaqinroq boʻlsa, uyum, uzoqroq boʻlsa, zanjir uziladi. Koʻpi bilan 12 ta tanga qoʻyish mumkin.",
      ],
      success:
        "barcha tangalarga yetish mumkin, bot ular boʻylab yashirin chiqishdan chiqadi, qoʻshni tangalar esa bir-biridan 2–4 katak narida yotadi.",
      learned:
        "Tangalar — yoʻl koʻrsatkichlari: oʻyinchi keyingi mukofot koʻringan tomonga boradi.",
      hints: [
        "Yetadigan joyda bitta ham tanga qolmasa, bot qayoqqa yuguradi?",
        "Chapdagi eng pastki tokchaga bitta tanga qoʻysangiz, startda bot uchun qaysi tanga eng yaqin boʻladi?",
        "Tokchalar bir-biridan necha metr baland koʻtariladi va bu necha katak?",
      ],
      checks: [
        "Har bir tangaga startdan yetish mumkin.",
        "Tangalarni yigʻuvchi bot yashirin chiqishdan chiqadi.",
        "Uning yoʻlidagi qoʻshni tangalar bir-biridan 2–4 katak narida yotadi.",
      ],
    },
    "workshop-camera": {
      title: "Kamera",
      goal: "Kameraning koʻrish burchagi, balandligi, masofasi va silliqligini shunday sozlang: robot va bayroq doim kadrda boʻlsin, tasvir esa silkinmasin.",
      beats: [
        "Oʻyindagi kamera kinodagi operatorga oʻxshaydi: oʻyinchi nimani koʻrishini u hal qiladi. Koʻrish burchagi (fov) — u qanchalik keng qarashi, gradusda. Balandlik va masofa — u robotga nisbatan qayerda turishi, metrda.",
        "Kamera robot yugurayotgan tomonga 3 m oldinga qaraydi, oʻyinchi yoʻlni koʻrsin deb. Silliqlik — kamera har tikda maqsadigacha boʻlgan yoʻlning qancha qismini bosishi: 1 — mahkam yopishadi, kichik qism — yumshoq quvib yetadi.",
        "Qattiq kamera robot orqaga burilganda silkinadi. Juda yaqin yoki tor kamera bayroqni yoʻqotadi. Juda uzoq yoki keng kamera robotni jajji qilib qoʻyadi. Uch qoida orasidagi muvozanatni qidiring.",
      ],
      success:
        "robot va bayroq har bir tikda kadrda, robot ekran boʻylab bir kadrda 15 % dan koʻp sakramaydi va ekran balandligining kamida 7 % ini egallaydi.",
      learned:
        "Kamera ham qahramonni, ham maqsadni koʻrsatadi; silliqlik silkinishni yoʻqotadi, lekin ortiqchasi orqada qoladi.",
      hints: [
        "Kamera robotga mahkam yopishgan boʻlsa, robot orqaga burilganda kamera qaraydigan nuqta bilan nima boʻladi?",
        "Bayroq kadrdan chiqib ketsa, nima yordam beradi: uzoqroqqa turishmi yoki burchakni toraytirishmi?",
        "Robot jajji boʻlib qolgan boʻlsa, qaysi slayderni juda uzoqqa surib yubordingiz?",
      ],
      checks: [
        "Robot va bayroq yugurishning har bir tikida kadrda.",
        "Robot ekran boʻylab bir kadrda koʻpi bilan 15 % siljiydi.",
        "Robot ekran balandligining kamida 7 % ini egallaydi.",
      ],
    },
    "workshop-shader": {
      title: "Sheyder",
      goal: "Portalda markazdan chetga yuguradigan halqalarni chizadigan `fragment(u, v, t)` ni yozing va robot palubada koʻrinib tursin deb yorugʻlikni sozlang.",
      beats: [
        "Sheyder — tasvirning har bir nuqtasi rangini hal qiladigan kichik dastur. `u` va `v` — nuqta qayerdaligi, eni va boʻyi boʻyicha 0 dan 1 gacha, `t` — soniyadagi vaqt. U `[r, g, b]` rangni qaytaradi: 0 dan 1 gacha uchta son, qizil, yashil va koʻk.",
        "Halqalarni sinus chizadi: `Math.sin` mayatnikdek −1 va 1 orasida tebranadi. `0.5 + 0.5 * Math.sin(x)` uni 0 dan 1 gacha ulushga aylantiradi, `mix(MARIGOLD, MADDER, ulush)` esa ikki rangni shu ulushda aralashtiradi: 0 — butunlay birinchisi, 1 — ikkinchisi.",
        "Burchak radianda oʻlchanadi: toʻliq aylana — taxminan 6,28 radian, `Math.sin` har aylanadan keyin takrorlanadi. `d` — markazdan masofaning ikki baravari. Maqsad — `d` ning birligiga 12 radian, soniyasiga 3 radian tezlikda tashqariga yuruvchi toʻlqin, shu uchun vaqt ayiriladi.",
        "Yorugʻlik oldindan, palubaga nisbatan slayder belgilagan burchak ostida tushadi. 45° da robot ham, paluba ham bir xil yoritiladi va qoʻshilib ketadi. Kontrast — biri ikkinchisidan necha baravar yorugʻligi, u kamida 3 ga 1 boʻlishi kerak.",
      ],
      success:
        "portal ranglari 0, 0,5 va 1 s paytlarida barcha nuqtalarda maqsadga mos keladi, yoritilgan robot esa palubadan kamida 3 ga 1 kontrast bilan ajralib turadi.",
      learned:
        "Sheyder har bir nuqtaning rangini uning joyi va vaqtdan hisoblaydi: formulaning oʻzi — rasm.",
      hints: [
        "`Math.sin` qanday qiymatlar beradi va `mix` uchun ulush qaysi chegaralarda boʻlishi kerak?",
        "Halqalar joyida turgan boʻlsa, sinus ichida qaysi oʻzgaruvchi yetishmayapti?",
        "Yorugʻlikning qaysi burchagida tik turgan robot yotgan palubadan koʻproq yorugʻlik oladi?",
      ],
      checks: [
        "Portal rangi maqsadga mos: oʻrtacha 0,02 dan, hech qayerda 0,1 dan uzoq emas.",
        "Bu yorugʻlikda robot paluba bilan kamida 3 ga 1 kontrast beradi.",
      ],
    },
    "workshop-colliders": {
      title: "Kollayderlar",
      goal: "Notoʻgʻri kollayderlarni oʻz modellariga moslang va robot bayroqqa yetishi uchun yetishmayotgan ikkita platformani qoʻying.",
      beats: [
        "Oʻyindagi har bir narsaning ikki shakli bor. Model (mesh) — koʻrinib turgan narsa. Kollayder — dvigatel tegishlarni tekshiradigan koʻrinmas quti. Odatda ular mos keladi, lekin boshqa birov yasagan bu darajada uchta kollayder notoʻgʻri.",
        "Debug rejimi kollayderlarni ramka qilib chizadi. Biri oʻz plitasidan kalta: robot uning uchidan tushib ketadi. Boshqasi lavhadan polgacha osilib turibdi: bu koʻrinmas devor. Uchinchisi yonga surilgan: robot boʻshliqqa urilyapti.",
        "Narsani tanlang va kollayderining chetlarini strelkalar bilan 0,25 m dan suring. Yana ikkita jarlikda platforma yetishmaydi: ularni palitradan qoʻying, ularning kollayderi allaqachon toʻgʻri.",
      ],
      success:
        "robot bayroqqa yetib boradi, har bir kollayder esa oʻz modeli ustida, uning chetlaridan koʻpi bilan 0,1 m narida yotadi.",
      learned:
        "Oʻyinda modellar emas, oddiy koʻrinmas qutilar toʻqnashadi va ular koʻringan narsaga mos kelishi kerak.",
      hints: [
        "Ostida plita chizilgan boʻlsa ham, robot qayerda tushib ketyapti va u yerda kollayder ramkasi nimani koʻrsatyapti?",
        "Yoʻlda hech narsa koʻrinmasa, lavha ostida robotni nima toʻxtatyapti?",
        "Qaysi jarliklar ustida robotning sakrashi boʻshliqda tugaydi va unga qaysi balandlikda tayanch kerak?",
      ],
      checks: [
        "Robot bayroq ostidagi chiziqda toʻxtaydi.",
        "Har bir kollayder oʻz modeliga mos, undan koʻpi bilan 0,1 m narida.",
      ],
    },
    "workshop-time-boss": {
      title: "Lag",
      goal: "Oʻz darajangizni portalga eʼlon qiling va uni Lagdan obyektlar puli va instanslash bilan himoya qiling.",
      beats: [
        "Palubada palitradan oʻz darajangizni yigʻing: u stansiyalar saqlagan sozlamalar boʻyicha oʻynaydi. Faqat oʻtib boʻladigan daraja eʼlon qilinadi: uni oʻzingiz oʻting yoki buni yechuvchi dastur isbotlasin. Oʻyin havolasi hech qanday serverga yuborilmaydi.",
        "Endi Lag keladi: har 20 soniyada u koʻproq snaryad, uchqun va tanga yuboradi. Har bir yangi obyekt xotira egallaydi, axlat yigʻuvchi, yaʼni xotira farroshi, esa vaqti-vaqti bilan oʻyinni toʻxtatadi. Kadrlar choʻziladi, bosishlar kechikadi.",
        "Obyektlar puli (pool) — tayyor obyektlar zaxirasi, u garderobdek ishlaydi: snaryad olinadi (`acquire`), keyin topshiriladi (`release`) va `make` bilan yangisini yasash oʻrniga yana beriladi. Shunda qizishdan keyin yangi obyektlar umuman yasalmaydi.",
        "Chizish chaqiruvi (draw call) — videokartaga bitta narsani chizish haqidagi bitta soʻrov. Instanslash bir xil narsalarning butun guruhini bitta soʻrov bilan chizadi. Shunday chiziladigan guruhlarni belgilang: chaqiruvlar 20 tadan oshmasin.",
      ],
      success:
        "darajadan oʻtish mumkin, qizishdan keyin 500 ta snaryadda bitta ham obyekt yasalmaydi, kadr koʻpi bilan 20 ta chaqiruvda chiziladi va darajadan hujumning eng qizgʻin paytida ham oʻtish mumkin.",
      learned:
        "Ortiqcha narsa yaratilmasa, oʻyin silliq ketadi: obyektlar puldan olinib, qaytariladi, bir xillari esa bitta buyruq bilan chiziladi.",
      hints: [
        "Topshirilgan snaryadlarni yana berish uchun qayerda saqlash mumkin?",
        "`acquire` baribir qachon `make` ni chaqirishi kerak?",
        "Palubadagi qaysi narsalar guruhi oʻnlab va yuzlab marta takrorlanadi?",
      ],
      checks: [
        "Darajadan oʻtish mumkin: yozib olingan yugurishingiz yoki yechuvchi dastur bayroqqa yetadi.",
        "Qizishdan keyin 500 ta snaryadda bitta ham obyekt yasalmaydi va hech bir snaryad ikki marta berilmaydi.",
        "Kadr koʻpi bilan 20 ta chizish chaqiruvida chiziladi.",
        "Lag hujumining eng qizgʻin paytida ham darajadan oʻtish mumkin.",
      ],
    },
  },
};

export default words;
