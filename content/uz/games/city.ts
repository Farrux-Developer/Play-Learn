import type { CityWords } from "@/content/city-schema";

const words: CityWords = {
  "city-foundations": {
    title: "Poydevor",
    goal: "`<header>` ostiga `<main>`, uning ostiga esa `<footer>` qoʻying.",
    beats: [
      "Shahar kulrang va boʻm-boʻsh: bitta ham bino qolmagan. Bu yerda har bir HTML teg — yer uchastkasi. Tepadan uning toʻrtburchagi koʻrinadi va unda nimadir oʻsib chiqadi.",
      "Sahifa yuqoridan pastga quriladi: `<header>` — shaharga kirish, `<main>` — odamlar yashaydigan markaz, `<footer>` — orol chetidagi port.",
      "Teg ochiladi va yopiladi: `<main></main>`. Ularning orasidagi hamma narsa uning ichida boʻladi.",
    ],
    success: "shaharda uchta uchastka bor: header, main va footer, aynan shu tartibda.",
    learned:
      "Sahifa teglardan yigʻiladi: `<header>` — tepasi, `<main>` — asosiy qismi, `<footer>` — pasti, koddagi tartib esa sahifadagi tartib boʻladi.",
    hints: [
      "Hozir orolda nechta uchastka bor va qaysi ikkitasi yetishmayapti?",
      "`main`ni ochadigan va yopadigan teglar jufti qanday koʻrinadi?",
      "Footer eng pastda boʻlishi uchun teglar kodda qaysi tartibda kelishi kerak?",
    ],
    checks: [
      "Yuqori darajada bitta `<main>` bor.",
      "Yuqori darajada bitta `<footer>` bor.",
      "Tartib: `header`, keyin `main`, keyin `footer`.",
    ],
  },
  "city-streets": {
    title: "Koʻchalar va mahallalar",
    goal: "`<header>` ichida uchta havoladan iborat `<nav>` yoʻl yotqizing, `<main>` ichiga esa har birida bittadan uy turgan ikkita `<section>` qoʻying.",
    beats: [
      "Teglarni bir-birining ichiga joylash mumkin, xuddi tumandagi mahallalar kabi. Ichki teg oʻzi joylashgan tegning yerida turadi.",
      '`<nav>` — yoʻl. Undagi har bir havola `<a href="#park"></a>` — yoʻl chetidagi chiroq, `href` esa yoʻl qayerga olib borishini aytadi.',
      '`<section>` — mahalla. Shahardagi uy — `<div class="house"></div>`: `house` klassi qanday bino qurishni aytadi.',
    ],
    success:
      "headerda uchta chiroqli yoʻl bor, markazda esa ikkita mahalla, har birida uy turibdi.",
    learned:
      "Teglar bir-birining ichiga joylanadi: havolalar `<nav>` ichida, `<section>` boʻlimlari esa `<main>` ichida turadi.",
    hints: [
      "`nav` yoʻli qaysi teg ichida boʻlishi kerak?",
      "Havola biror joyga olib borishi uchun unga qaysi atribut kerak?",
      "Uy oʻsib chiqishi uchun har bir `section` ichiga nima qoʻyish kerak?",
    ],
    checks: [
      "`<header>` ichida `<nav>` bor.",
      "`<nav>` ichida `href`li kamida uchta havola bor.",
      "`<main>` ichida kamida ikkita `<section>` bor.",
      "Har bir `<section>` ichida `.house` uy turibdi.",
    ],
  },
  "city-ruins-bug": {
    title: "Bag-inspektor: qulagan mahalla",
    goal: "Begona HTML’dagi ikki xatoni toping: ular tufayli header yoʻqolgan, bir mahalla esa boshqasining ichiga tushib ketgan.",
    beats: [
      "Siz bag-inspektorsiz. Bu kodni sizdan oldin kimdir yozgan va mahalla qulab tushgan. Avval shaharga qarang: nima notoʻgʻri koʻrinyapti?",
      "Brauzer HTML xatolari haqida hech qachon ogohlantirmaydi. Notanish tegni u boʻsh quti deb hisoblaydi, yopilmagan teg esa undan keyin kelgan hamma narsani ichiga tortib oladi.",
    ],
    success:
      "header oʻz joyiga qaytdi, ikki mahalla esa bir-birining ichida emas, yonma-yon turibdi.",
    learned:
      "Teg nomidagi xato yoki unutilgan yopuvchi teg sahifani buzadi, ularni yuqoridan pastga, qatorma-qator oʻqib topiladi.",
    hints: [
      "Header tegi qanday yoziladi va kodda nima yozilgan?",
      "Nechta `<section>`ning yopuvchi tegi bor?",
      "Ikkinchi mahalla yonida turishi uchun birinchisi qayerda yopilishi kerak?",
    ],
    checks: [
      "Roppa-rosa bitta `<header>` bor.",
      "`<main>` ichida ikkita `<section>` mahalla bor.",
      "Hech bir `<section>` boshqasining ichida emas.",
    ],
  },
  "city-paint": {
    title: "Boʻyoq va tomlar",
    goal: "Uylar va minorani turli ranglarga boʻyang, uylarning tomlarini esa yumaloqlang.",
    beats: [
      "Boʻyoqlar mahallasiga xush kelibsiz. HTML shaharni quradi, CSS esa u qanday koʻrinishini hal qiladi. CSS qoidasi — selektor va xossalar: `.house { background: tomato; }`.",
      "`.house` selektori `house` klassli barcha elementlarni tanlaydi. `background` devorlarni boʻyaydi, `border-radius` burchaklarni yumaloqlaydi, shaharda esa tomlar yumaloqlanadi.",
    ],
    success:
      "uylar va minoraning rangi bor, ranglar har xil, uylarning yumaloqligi esa kamida 8px.",
    learned:
      "CSS qoidasi nimani va qanday oʻzgartirishni aytadi: `.house { background: … }` hamma uyni birdan boʻyaydi.",
    hints: [
      "Element fonini qaysi xossa boʻyaydi?",
      "Qaysi selektor minorani, qaysi biri uylarni tanlaydi?",
      "Burchaklarni qaysi xossa yumaloqlaydi va unga necha piksel kerak?",
    ],
    checks: [
      "`.house` uylarning fon rangi bor.",
      "`.tower` minoraning fon rangi bor.",
      "Minoraning rangi uylarnikidan farq qiladi.",
      "Uylarning `border-radius` qiymati kamida 8px.",
    ],
  },
  "city-turn": {
    title: "Burilish va silliqlik",
    goal: "Minorani buring, uylarning derazalarini yoqing va uylar silliq oʻzgaradigan qiling.",
    beats: [
      "`transform: rotate(15deg)` elementni buradi. Shaharda bino oʻz oʻqi atrofida buriladi.",
      "`color` — matn rangi. Bizning shaharda u derazalarni yoqadi: `color: gold` qilib koʻring.",
      "`transition: background 0.5s` brauzerga xossani birdaniga emas, yarim soniya davomida oʻzgartirishni aytadi. Keyin uy rangini almashtiring va bino qanday qayta boʻyalishini koʻring.",
    ],
    success:
      "minora kamida 5 gradusga burilgan, uylarda `transition` bor va derazalar yonib turibdi.",
    learned:
      "`transform` elementni buradi va siljitadi, `transition` esa oʻzgarishni silliq qiladi.",
    hints: [
      "Elementni qaysi xossa va qaysi funksiya buradi?",
      "Burilish burchagi qanday birliklarda yoziladi?",
      "Oʻzgarish qancha davom etishini qaysi xossa belgilaydi va derazalarni qaysi rang yoqadi?",
    ],
    checks: [
      "Minora kamida 5° burilgan.",
      "Uylarda 0.1 soniyadan uzun `transition` bor.",
      "Uylarda `color` berilgan va derazalar yonib turibdi.",
    ],
  },
  "city-cascade": {
    title: "Kaskad",
    goal: "Yoritilgan `.lit` uylarni oltin rangga kiriting, qolganlarini kulrang qoldiring.",
    beats: [
      "Ikki qoida bitta xossa uchun bahslashganda aniqroq selektor yutadi. Klass tegdan ogʻirroq, ikki klass esa bittasidan ogʻirroq.",
      "Ogʻirligi teng boʻlsa, pastroqda turgan qoida yutadi. Bu kaskad deyiladi — CSS nomidagi C harfi shundan.",
      "Bu yerda ikki klassli `.town .house` bir klassli `.lit`ni bosib ketadi, shuning uchun oltin rang koʻrinmaydi.",
    ],
    success: "`.lit` uylar oltin rangda (`gold`), qolgan uylar esa kulrang (`slategray`).",
    learned: "Ikki qoida bahslashsa, aniqrogʻi yutadi: `.town .lit` oddiy `.lit` dan kuchliroq.",
    hints: [
      "`.town .house` selektorida nechta klass bor, `.lit`da-chi?",
      "Yoritilgan uylarni `.town .house`dan kam boʻlmagan ogʻirlikda qaysi selektor bilan tanlash mumkin?",
      "Selektorlarning ogʻirligi teng chiqsa, qoidangiz qayerda turishi kerak?",
    ],
    checks: ["`.lit` uylar oltin rangda.", "Qolgan uylar kulrang."],
  },
  "city-paint-bug": {
    title: "Bag-inspektor: koʻchgan boʻyoq",
    goal: "Begona CSS’dagi uchta xatoni toping: uylar pomidor rangida va yumaloq, minora esa moviy-yashil boʻlishi kerak.",
    beats: [
      "Brauzer xossani yoki selektorni tushunmasa, qoidani indamay oʻtkazib yuboradi. Shuning uchun bitta xato harf butun bir rangni oʻchirib yuborishi mumkin.",
      "Tartib bilan tekshiring: selektor toʻgʻri yozilganmi, xossa toʻgʻri nomlanganmi, xossa bilan qiymat orasida ikki nuqta bormi?",
    ],
    success:
      "uylar pomidor rangida (`tomato`) va kamida 8px yumaloq, minora esa moviy-yashil (`teal`).",
    learned:
      "Brauzer xatoli CSS qatorini indamay tashlab ketadi, shuning uchun xossa nomi, qiymat va nuqtali vergulni koʻz bilan tekshiriladi.",
    hints: [
      "Fon xossasi qanday toʻgʻri yoziladi?",
      "Har bir qatorda xossa nomi bilan qiymati orasida nima turadi?",
      "Minora selektori uning HTML’dagi klassiga mos keladimi?",
    ],
    checks: [
      "Uylar pomidor rangida.",
      "Uy tomlari kamida 8px yumaloqlangan.",
      "Minora moviy-yashil.",
    ],
  },
  "city-street": {
    title: "Koʻcha",
    goal: "Uylarni oralari ochiq bitta koʻchaga tizing.",
    beats: [
      "Moslashuvchan shahar `display: flex`dan boshlanadi. Xossa konteynerga beriladi va uning barcha bolalari qatorga turadi.",
      "`gap: 12px` ular orasida yoʻlak qoldiradi. `gap` boʻlmasa, uylar devorma-devor turadi.",
    ],
    success: "toʻrtta uy koʻcha ichida qatorga turibdi, oralari kamida 8px.",
    learned: "`display: flex` elementlarni qatorga tizadi, `gap` esa ular orasida joy qoldiradi.",
    hints: [
      "`display` qaysi elementga kerak: koʻchagami yoki uylargami?",
      "`display`ning qaysi qiymati bolalarni qatorga turgʻizadi?",
      "Konteyner bolalari orasida qaysi xossa masofa qoldiradi?",
    ],
    checks: [
      "Uylar bitta qatorda turibdi.",
      "Uylar orasi kamida 8px.",
      "Uylar koʻchadan chiqib ketmagan.",
    ],
  },
  "city-block": {
    title: "Toʻr-mahalla",
    goal: "Oltita uyni toʻr shaklida joylang: uchta ustun va ikkita qator.",
    beats: [
      "`display: grid` konteynerni xaritadagi mahallalar kabi toʻrga aylantiradi.",
      "`grid-template-columns: repeat(3, 56px)` 56px’lik uchta ustun yaratadi. Ustunlar toʻlgach, uylar oʻzlari yangi qatorga oʻtadi.",
    ],
    success: "oltita uy uchga ikki toʻrda turibdi, bir-biriga tegmaydi va uchastkadan chiqmaydi.",
    learned:
      "`display: grid` toʻr quradi, `grid-template-columns` esa unda nechta ustun borligini va ularning kengligini belgilaydi.",
    hints: [
      "`display`ning qaysi qiymati mahallani toʻrga aylantiradi?",
      "Ustunlar soni va kengligini qaysi xossa belgilaydi?",
      "`repeat` funksiyasi bitta kenglikni uch marta yozmaslikka qanday yordam beradi?",
    ],
    checks: [
      "Uchta ustun va ikkita qator.",
      "Uylar orasi kamida 8px.",
      "Hamma uylar uchastkada turibdi.",
    ],
  },
  "city-adaptive": {
    title: "Adaptiv",
    goal: "Keng uchastkada uylar qatorga, tor uchastkada (300px) esa ustunga tursin.",
    beats: [
      "Adaptiv maket ekran kengligiga moslashadi. Kenglik slayderini suring va shahar qanday oʻzgarishini koʻring.",
      "`@media (max-width: 360px) { … }` ichidagi qoidalarni faqat 360px’dan keng boʻlmagan ekranda yoqadi.",
      "`flex-direction: column` flex-konteyner bolalarini qatorga emas, birining ostiga boshqasini qoʻyadi.",
    ],
    success: "480px’da uylar qatorga turadi, 300px’da esa ustunga turadi va uchastkadan chiqmaydi.",
    learned:
      "`@media` qoidalarni faqat tor ekranda yoqadi: bitta sayt kompyuterda ham, telefonda ham shunday qulay boʻladi.",
    hints: [
      "Qaysi qoida CSS’ni faqat tor ekranda yoqadi?",
      "Flex-konteynerning qaysi xossasi qator yoʻnalishini oʻzgartiradi?",
      "Koʻchani oʻzgartirish uchun `@media` ichida qaysi selektorni takrorlash kerak?",
    ],
    checks: [
      "480px’da uylar qatorda turibdi.",
      "300px’da uylar ustunda turibdi.",
      "300px’da hamma uylar uchastkada.",
    ],
  },
  "city-flex-bug": {
    title: "Bag-inspektor: tarqalib ketgan koʻcha",
    goal: "Uylarning bitta koʻchaga tizilishiga xalaqit berayotgan ikki xatoni toping.",
    beats: [
      "Koʻcha yana buzildi. Balki xossa qiymati brauzer bilmaydigan tarzda yozilgandir, unda qoida ishlamaydi.",
      "Yoki uylar shunchaki juda keng: `flex-wrap: wrap` sigʻmagan narsani yangi qatorga oʻtkazadi.",
    ],
    success: "toʻrtta uy koʻcha ichida bitta qatorda turibdi, oralari kamida 8px.",
    learned:
      "Joylashuvni tuzatishdan oldin ota-elementga qaraladi: qator, koʻchish va oraliqlarni uylar emas, u belgilaydi.",
    hints: [
      "`display` qanday qiymatlarga ega boʻladi va kodda yozilgani ular orasida bormi?",
      "Shu kenglikdagi toʻrtta uy oraliqlar bilan birga qancha joy egallaydi?",
      "Butun qator 480px’ga sigʻishi uchun uylar qanday kenglikda boʻlishi mumkin?",
    ],
    checks: [
      "Uylar bitta qatorda turibdi.",
      "Uylar koʻchadan chiqib ketmagan.",
      "Uylar orasi kamida 8px.",
    ],
  },
  "city-lamps": {
    title: "Chiroqlar",
    goal: "JavaScript yordamida beshala chiroqni yoqing.",
    beats: [
      "Jonli shahar kod bilan harakatlanadi. JavaScript sahifa elementlarini topadi va oʻzgartiradi — bu DOM deyiladi.",
      '`document.querySelectorAll(".lamp")` hamma chiroqlarni topadi. Roʻyxatda `forEach` bor: u amalni har biri uchun takrorlaydi.',
      '`lamp.classList.add("on")` `on` klassini qoʻshadi va chiroq yonadi. Kod “Ishga tushirish” yoki “Tekshirish” bilan ishlaydi.',
    ],
    success: "beshala chiroqda ham `on` klassi bor.",
    learned:
      "JavaScript sahifadagi elementlarni topib, ularning sinflarini oʻzgartiradi, `forEach` esa buni har biri bilan navbatma-navbat bajaradi.",
    hints: [
      "`lamps` oʻzgaruvchisida hozir nima bor?",
      "Roʻyxatning qaysi metodi amalni har bir chiroq uchun takrorlaydi?",
      "`classList`ning qaysi metodi klass qoʻshadi?",
    ],
    checks: ["Hamma chiroqlar yonib turibdi.", "Chiroqlar hamon beshta."],
  },
  "city-traffic-light": {
    title: "Svetofor",
    goal: "Svetoforni bosish uni qizildan yashilga va aksincha almashtirsin.",
    beats: [
      'Hodisa — sahifada yuz bergan narsa: bosish, tugmani bosish. `addEventListener("click", funksiya)` har bir bosishda funksiyani chaqirishni soʻraydi.',
      '`classList.toggle("red")` klass boʻlsa — olib tashlaydi, boʻlmasa — qoʻshadi.',
      "“Ishga tushirish”dan keyin shahardagi svetoforni yoki uning ostidagi tugmani bosing.",
    ],
    success:
      "svetofor qizildan boshlanadi, bosilgandan keyin yashil, ikkinchi bosishdan keyin yana qizil.",
    learned:
      "`addEventListener` bosishni kutadi va funksiyangizni ishga tushiradi: sahifa odamning harakatiga shunday javob beradi.",
    hints: [
      "Element bosilganda qaysi hodisa yuz beradi?",
      "`classList`ning qaysi metodi klassni qoʻshish yoki olib tashlashni oʻzi hal qiladi?",
      "Har bir bosishda qaysi ikki klassni almashtirish kerak?",
    ],
    checks: [
      "Avvaliga svetofor qizil.",
      "Bosilgandan keyin u yashil.",
      "Ikkinchi bosishdan keyin u yana qizil.",
    ],
    targets: ["Svetoforni bosish"],
  },
  "city-fountains": {
    title: "Favvoralar",
    goal: "Bosilganda yonadigan favvora React-komponentini yarating va uchta favvora qoʻying.",
    beats: [
      'React sahifani komponentlardan yigʻadi. Komponent — JSX belgilashini qaytaradigan funksiya: `<div className="fountain" />`.',
      "`const [on, setOn] = useState(false)` komponentga xotira beradi. `setOn` uni oʻzgartiradi va React favvorani oʻzi qayta chizadi.",
      "Yonma-yon bir nechta komponent `<>…</>` ichiga oʻraladi. Har bir favvora oʻzinikini eslab qoladi.",
    ],
    success: "shaharda uchta favvora bor va bosish har birini yoqadi va oʻchiradi.",
    learned:
      "React komponenti bir marta yoziladi va koʻp marta qoʻyiladi, har birining `useState` dagi oʻz holati bor.",
    hints: [
      "Qaysi React hooki komponentga xotira beradi?",
      "Favvora klassi `on`ga qanday bogʻliq boʻlishi mumkin?",
      "`render` bitta narsa qabul qilsa, uchta komponentni yonma-yon qanday chizish mumkin?",
    ],
    checks: [
      "`#root` ichida uchta favvora bor.",
      "Favvora avval oʻchiq, bosish uni yoqadi.",
      "Ikkinchi bosish favvorani oʻchiradi.",
    ],
    targets: [
      "Birinchi favvorani bosish",
      "Ikkinchi favvorani bosish",
      "Uchinchi favvorani bosish",
    ],
  },
  "city-lift-bug": {
    title: "Bag-inspektor: tiqilib qolgan lift",
    goal: "Lift darhol tepaga chiqib ketishi va bosishlarga boʻysunmasligiga sabab boʻlgan xatoni toping.",
    beats: [
      "Minoradagi lift bosilganda yuqoriga va pastga yurishi kerak. Lekin u boshidanoq tepada va boshqa qimirlamaydi.",
      "Funksiyani uzatish ham, chaqirish ham mumkin. `move` — funksiyaning oʻzi, `move()` esa uni shu zahoti chaqiradi va chaqiruv natijasini beradi.",
    ],
    success:
      "lift pastda turadi, bosilgandan keyin tepaga chiqadi, ikkinchi bosishdan keyin tushadi.",
    learned: "Funksiya qavssiz uzatiladi: qavs bilan u bosilganda emas, darhol bajariladi.",
    hints: [
      "Oxirgi qatordagi `move` qachon chaqiriladi: bosilgandami yoki darhol?",
      "`move()` deb yozilsa, `addEventListener` ikkinchi argument sifatida nima oladi?",
      "Funksiyani chaqirmasdan qanday uzatish mumkin?",
    ],
    checks: [
      "Avvaliga lift pastda.",
      "Bosilgandan keyin lift tepada.",
      "Ikkinchi bosishdan keyin lift pastda.",
    ],
    targets: ["Liftni bosish"],
  },
  "city-chaos-troll": {
    title: "Xaos-Troll",
    goal: "Xaos-Trollning toʻrtala hujumiga bardosh beradigan koʻcha CSS’ini yozing.",
    beats: [
      "Xaos-Troll har 20 soniyada maketni buzadi: uchastkani toraytiradi, yangi uylar olib keladi, devorlarni qalinlashtiradi va bir uyni gigantga aylantiradi. Sigʻmagan narsa oroldan yiqilib tushadi.",
      "Bardoshli CSS aniq oʻlchamlarga tayanmaydi: `flex-wrap: wrap` uylarni koʻchiradi, `box-sizing: border-box` devorlarni kenglik ichida hisoblaydi, `max-width: 100%` uyni koʻchadan kengaytirmaydi.",
    ],
    success:
      "hamma hujumlar bir vaqtda boʻlganda ham har bir uy uchastkada, koʻcha ichida turadi va boshqalarga tegmaydi.",
    learned:
      "Mustahkam joylashuv aniq oʻlchamlarga bogʻliq emas: elementlar keyingi qatorga oʻtadi, qisqaradi va ota-element ichida qoladi.",
    hints: [
      "Flex-konteyner bitta qatorga sigʻmagan uylar bilan nima qiladi?",
      "Uyning ramkasi va ichki chekinishi sukut boʻyicha kengligiga kiradimi va buni qanday oʻzgartirish mumkin?",
      "Qaysi xossa gigantning koʻchadan kengayib ketishiga yoʻl qoʻymaydi?",
    ],
    checks: [
      "Uchastka torayishiga bardosh beradi.",
      "Yana uchta uyga bardosh beradi.",
      "Qalin devorlarga bardosh beradi.",
      "Gigantga bardosh beradi.",
    ],
  },
};

export default words;
