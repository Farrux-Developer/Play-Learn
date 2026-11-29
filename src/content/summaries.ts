import type { LessonSummary } from './types';

export const LESSON_SUMMARIES: LessonSummary[] = [
  {
    "id": "samarqand-1",
    "track": "samarqand",
    "order": 1,
    "title": "Kompyuter va dastur: apparat va dasturiy taʼminot",
    "difficulty": "oson",
    "skillId": "hardware-basics",
    "objectives": [
      "Apparat (qoʻl bilan ushlash mumkin boʻlgan qism) va dasturni farqlash",
      "Kiritish, qayta ishlash va chiqarish qurilmalarini ajratish"
    ],
    "minutes": 8,
    "terms": [
      "protsessor",
      "operatsion-tizim"
    ],
    "stepCount": 8,
    "previewCode": "kiritish = \"klaviatura\"\nprotsessor = \"hisoblaydi\"\nchiqarish = \"monitor\"\nchopEt(kiritish + \" -> \" + chiqarish)"
  },
  {
    "id": "samarqand-2",
    "track": "samarqand",
    "order": 2,
    "title": "Protsessor (CPU), tezkor xotira (RAM) va SSD",
    "difficulty": "oson",
    "skillId": "cpu-ram-ssd",
    "objectives": [
      "CPU, RAM va SSD ning vazifasini ajratish",
      "Tok oʻchganda RAM va SSD da nima sodir boʻlishini tushunish"
    ],
    "minutes": 8,
    "terms": [
      "protsessor",
      "tezkor-xotira",
      "doimiy-xotira"
    ],
    "stepCount": 8,
    "previewCode": "ramGb = 16\nssdGb = 512\nchopEt(\"RAM: \" + ramGb)\nchopEt(\"SSD: \" + ssdGb)"
  },
  {
    "id": "samarqand-3",
    "track": "samarqand",
    "order": 3,
    "title": "Operatsion tizim, fayllar va papka yoʻllari",
    "difficulty": "oson",
    "skillId": "files-paths",
    "objectives": [
      "Fayl kengaytmasi (.txt, .py, .html, .png) ni tanish",
      "Mutlaq (/uy/kod) va nisbiy (../rasmlar) yoʻllarni yozish"
    ],
    "minutes": 9,
    "terms": [
      "operatsion-tizim",
      "katalog",
      "mutlaq-yol",
      "nisbiy-yol"
    ],
    "stepCount": 8,
    "previewCode": "pwd\nls\ncd loyihalar\ncat reja.txt"
  },
  {
    "id": "samarqand-4",
    "track": "samarqand",
    "order": 4,
    "title": "Klaviatura va tezkor tugmalar",
    "difficulty": "oson",
    "skillId": "keyboard-shortcuts",
    "objectives": [
      "Nusxalash, joylash, bekor qilish va saqlash tugmalarini qoʻllash",
      "Oʻzbekcha harflar (oʻ, gʻ) va kod belgilarini ({}, [], =) tez yozish"
    ],
    "minutes": 7,
    "terms": [
      "operatsion-tizim"
    ],
    "stepCount": 8,
    "previewCode": "nusxa = \"Ctrl+C\"\njoylash = \"Ctrl+V\"\nbekor = \"Ctrl+Z\"\nsaqlash = \"Ctrl+S\"\nchopEt(bekor)"
  },
  {
    "id": "samarqand-5",
    "track": "samarqand",
    "order": 5,
    "title": "Internet qanday ishlaydi: URL, DNS va HTTPS",
    "difficulty": "oson",
    "skillId": "internet-basics",
    "objectives": [
      "DNS, IP-manzil va klient-server almashinuvini tushunish",
      "HTTP va shifrlangan HTTPS oʻrtasidagi farqni koʻrish"
    ],
    "minutes": 9,
    "terms": [
      "ip-manzil",
      "dns-tizimi",
      "paket-tarmoq",
      "klient-server",
      "http-protokol"
    ],
    "stepCount": 8,
    "previewCode": "protokol = \"https\"\ndomen = \"oyna.uz\"\nyol = \"/yol\"\nchopEt(protokol + \"://\" + domen + yol)"
  },
  {
    "id": "samarqand-6",
    "track": "samarqand",
    "order": 6,
    "title": "Bit, bayt, Unicode va RGB ranglar",
    "difficulty": "oson",
    "skillId": "binary-data",
    "objectives": [
      "Bit (0/1) va 1 bayt = 8 bit bogʻlanishini bilish",
      "Harflar (Unicode) va ranglar (RGB) qanday son bilan saqlanishini tushunish"
    ],
    "minutes": 9,
    "terms": [
      "bit-bayt",
      "rgb-rang"
    ],
    "stepCount": 8,
    "previewCode": "bayt = 3\nbitlar = bayt * 8\nchopEt(bitlar)"
  },
  {
    "id": "samarqand-7",
    "track": "samarqand",
    "order": 7,
    "title": "Kuchli parol va parol frazalari",
    "difficulty": "oson",
    "skillId": "password-safety",
    "objectives": [
      "Zaif parolni (123456, tugʻilgan yil) kuchli parol frazasidan ajratish",
      "Har bir sayt uchun alohida parol ishlatish sababini bilish"
    ],
    "minutes": 8,
    "terms": [
      "parol-fraza"
    ],
    "stepCount": 8,
    "previewCode": "uzunlik = 18\nharXil = rost\nkuchli = (uzunlik >= 12) va harXil\nchopEt(kuchli)"
  },
  {
    "id": "samarqand-8",
    "track": "samarqand",
    "order": 8,
    "title": "Fishing va soxta havolalarni ajratish",
    "difficulty": "oson",
    "skillId": "phishing-defense",
    "objectives": [
      "Soxta domen va shoshilinch qoʻrqituvchi xabarlarni aniqlash",
      "Havolani bosishdan oldin manzilni tekshirish odatini shakllantirish"
    ],
    "minutes": 8,
    "terms": [
      "fishing",
      "http-protokol"
    ],
    "stepCount": 8,
    "previewCode": "shoshilinch = rost\nnotanishDomen = rost\nfishing = shoshilinch yoki notanishDomen\nchopEt(fishing)"
  },
  {
    "id": "samarqand-9",
    "track": "samarqand",
    "order": 9,
    "title": "Ikki bosqichli himoya (2FA) va zaxira nusxa",
    "difficulty": "oson",
    "skillId": "cyber-hygiene",
    "objectives": [
      "2FA qanday qilib parol oʻgʻirlanganda ham himoya qilishini tushunish",
      "3-2-1 zaxira nusxa qoidasini bilish"
    ],
    "minutes": 8,
    "terms": [
      "ikki-faktorli"
    ],
    "stepCount": 8,
    "previewCode": "parolTogri = rost\nkodTogri = rost\nkirishRuxsati = parolTogri va kodTogri\nchopEt(kirishRuxsati)"
  },
  {
    "id": "samarqand-10",
    "track": "samarqand",
    "order": 10,
    "title": "Raqamli etika va mualliflik huquqi",
    "difficulty": "oson",
    "skillId": "digital-ethics",
    "objectives": [
      "Internetdagi ruxsatsiz koʻchirish (plagiat) va ochiq litsenziyalarni farqlash",
      "Tarmoqda hurmatli muloqot va shaxsiy chegaralarni saqlash"
    ],
    "minutes": 7,
    "terms": [
      "operatsion-tizim"
    ],
    "stepCount": 8,
    "previewCode": "ochiqLitsenziya = rost\nmanbaKorsatildi = rost\nhalolFoydalanish = ochiqLitsenziya va manbaKorsatildi\nchopEt(halolFoydalanish)"
  },
  {
    "id": "samarqand-11",
    "track": "samarqand",
    "order": 11,
    "title": "Kompyuter qismlari mosligi va tashxis",
    "difficulty": "orta",
    "skillId": "hardware-diag",
    "objectives": [
      "Ona plata, soket va RAM avlodini (DDR4 vs DDR5) moslashtirish",
      "Quvvat bloki (PSU) zaxirasini hisoblash"
    ],
    "minutes": 9,
    "terms": [
      "soket",
      "protsessor",
      "tezkor-xotira"
    ],
    "stepCount": 8,
    "previewCode": "cpuVt = 95\ngpuVt = 180\nboshqaVt = 65\njamiVt = cpuVt + gpuVt + boshqaVt\nchopEt(jamiVt)"
  },
  {
    "id": "samarqand-12",
    "track": "samarqand",
    "order": 12,
    "title": "Bosqich loyihasi: Xavfsiz parol va kompyuter tekshiruvi",
    "difficulty": "orta",
    "skillId": "samarqand-project",
    "objectives": [
      "1-bosqichdagi apparat, tarmoq va kiberxavfsizlik bilimlarini birlashtirish",
      "Kichik avtomatik xavfsizlik tekshiruv dasturini yozish"
    ],
    "minutes": 10,
    "terms": [
      "protsessor",
      "parol-fraza",
      "ikki-faktorli",
      "http-protokol"
    ],
    "stepCount": 8,
    "previewCode": "parolUzun = rost\nikkiBosqich = rost\nzaxiraBor = rost\ntayyor = parolUzun va ikkiBosqich va zaxiraBor\nchopEt(tayyor)"
  },
  {
    "id": "buxoro-1",
    "track": "buxoro",
    "order": 1,
    "title": "Algoritm nima? Aniq koʻrsatma va retsept",
    "difficulty": "oson",
    "skillId": "algo-basics",
    "objectives": [
      "Aniq va noaniq koʻrsatmalarni farqlash",
      "Oddiy hayotiy vazifani qadamlar ketma-ketligiga aylantirish"
    ],
    "minutes": 8,
    "terms": [
      "algoritm",
      "ketma-ketlik"
    ],
    "stepCount": 8,
    "previewCode": "yur()\nyur()\nyur()\nchopEt(\"Bayroqqa yetdim!\")"
  },
  {
    "id": "buxoro-2",
    "track": "buxoro",
    "order": 2,
    "title": "Ketma-ketlik va buyruqlar tartibi",
    "difficulty": "oson",
    "skillId": "algo-sequence",
    "objectives": [
      "Buyruqlar tartibi natijani butunlay oʻzgartirishini koʻrish",
      "Burilishdan oldin va keyin yurish farqini tushunish"
    ],
    "minutes": 8,
    "terms": [
      "ketma-ketlik",
      "blok-sxema"
    ],
    "stepCount": 8,
    "previewCode": "x = 2\nx = x + 3\nx = x * 2\nchopEt(x)"
  },
  {
    "id": "buxoro-3",
    "track": "buxoro",
    "order": 3,
    "title": "Tartib va 1 ta qadam xatosi (Off-by-one)",
    "difficulty": "oson",
    "skillId": "algo-offbyone",
    "objectives": [
      "1 ta ortiqcha yoki 1 ta kam qadam xatosini (off-by-one) aniqlash",
      "Kataklar sonini va qadamlar sonini toʻgʻri sanash"
    ],
    "minutes": 8,
    "terms": [
      "algoritm",
      "debag-test"
    ],
    "stepCount": 8,
    "previewCode": "bosh = 1\nmarra = 5\nqadamlar = marra - bosh\nchopEt(qadamlar)"
  },
  {
    "id": "buxoro-4",
    "track": "buxoro",
    "order": 4,
    "title": "Takrorlanish (takrorla sikli)",
    "difficulty": "oson",
    "skillId": "algo-loops",
    "objectives": [
      "Bir xil buyruqlar takrorini `takrorla(N)` blokiga yigʻish",
      "Kodni qisqartirish va oʻqishga qulay qilish"
    ],
    "minutes": 9,
    "terms": [
      "sikl"
    ],
    "stepCount": 8,
    "previewCode": "jami = 0\ntakrorla(4) {\n  jami = jami + 2\n}\nchopEt(jami)"
  },
  {
    "id": "buxoro-5",
    "track": "buxoro",
    "order": 5,
    "title": "Ichma-ich sikl: naqsh va panjara",
    "difficulty": "orta",
    "skillId": "algo-nested-loops",
    "objectives": [
      "Tashqi va ichki sikl munosabatini tushunish",
      "Jami bajarilishlar sonini (M × N) oldindan hisoblash"
    ],
    "minutes": 9,
    "terms": [
      "ichma-ich-sikl",
      "sikl"
    ],
    "stepCount": 8,
    "previewCode": "jami = 0\ntakrorla(3) {\n  takrorla(4) {\n    jami = jami + 1\n  }\n}\nchopEt(jami)"
  },
  {
    "id": "buxoro-6",
    "track": "buxoro",
    "order": 6,
    "title": "Shart operatori: agar va aks holda",
    "difficulty": "oson",
    "skillId": "algo-conditionals",
    "objectives": [
      "`agar (shart) { ... } aks holda { ... }` tarmoqlanishini qoʻllash",
      "Robot sensoriga koʻra qaror qabul qilish"
    ],
    "minutes": 9,
    "terms": [
      "shart-operatori",
      "mantiqiy-qiymat"
    ],
    "stepCount": 8,
    "previewCode": "harorat = 32\nagar (harorat > 25) {\n  chopEt(\"Issiq\")\n} aks holda {\n  chopEt(\"Salqin\")\n}"
  },
  {
    "id": "buxoro-7",
    "track": "buxoro",
    "order": 7,
    "title": "Murakkab shartlar: VA, YOKI, EMAS",
    "difficulty": "orta",
    "skillId": "algo-logic-ops",
    "objectives": [
      "`va`, `yoki`, `emas` mantiqiy operatorlari jadvalini qoʻllash",
      "Ikki shartni bitta `agar` ichida birlashtirish"
    ],
    "minutes": 9,
    "terms": [
      "mantiqiy-va",
      "mantiqiy-yoki",
      "mantiqiy-emas"
    ],
    "stepCount": 8,
    "previewCode": "kalitBor = rost\neshikYopiq = rost\nochish = kalitBor va eshikYopiq\nchopEt(ochish)"
  },
  {
    "id": "buxoro-8",
    "track": "buxoro",
    "order": 8,
    "title": "Shartli sikl: toki (while) va cheksiz sikldan qochish",
    "difficulty": "orta",
    "skillId": "algo-while",
    "objectives": [
      "Qadam soni oldindan nomaʼlum boʻlganda `toki (shart)` siklidan foydalanish",
      "Cheksiz sikl sababini tushunish va uni toʻxtatish"
    ],
    "minutes": 9,
    "terms": [
      "sikl",
      "cheksiz-sikl"
    ],
    "stepCount": 8,
    "previewCode": "masofa = 3\ntoki (masofa > 0) {\n  chopEt(masofa)\n  masofa = masofa - 1\n}\nchopEt(\"Yetdik!\")"
  },
  {
    "id": "buxoro-9",
    "track": "buxoro",
    "order": 9,
    "title": "Dekompozitsiya: katta vazifani boʻlaklash",
    "difficulty": "orta",
    "skillId": "algo-decomposition",
    "objectives": [
      "Katta labirintni kichik qaytariladigan boʻlaklarga (naqshlarga) ajratish",
      "Takrorlanuvchi blokni nomlash (funksiya gʻoyasi, kodsiz)"
    ],
    "minutes": 9,
    "terms": [
      "algoritm",
      "funksiya"
    ],
    "stepCount": 8,
    "previewCode": "takrorla(4) {\n  yur()\n  chap()\n  yur()\n  ong()\n}"
  },
  {
    "id": "buxoro-10",
    "track": "buxoro",
    "order": 10,
    "title": "Qadam-baqadam izlash va vizual debag",
    "difficulty": "orta",
    "skillId": "algo-debug",
    "objectives": [
      "Xatoni taxminan emas, qadamlab kuzatish orqali topish",
      "Kutilgan natija va haqiqiy natijani solishtirish"
    ],
    "minutes": 8,
    "terms": [
      "debag-test"
    ],
    "stepCount": 8,
    "previewCode": "jami = 10\nchegirma = 2\nyakun = jami - chegirma\nchopEt(yakun)"
  },
  {
    "id": "buxoro-11",
    "track": "buxoro",
    "order": 11,
    "title": "Robot dunyosi 1–4 umumiy mashq",
    "difficulty": "orta",
    "skillId": "algo-robot-review",
    "objectives": [
      "Ketma-ketlik, sikl, ichma-ich sikl va `toki` sensorini bitta yoʻlda qoʻllash",
      "Qadamlar sonini par (optimal chegara) ichida ushlash"
    ],
    "minutes": 10,
    "terms": [
      "algoritm",
      "sikl",
      "shart-operatori"
    ],
    "stepCount": 8,
    "previewCode": "qadam = 0\ntakrorla(3) {\n  yur()\n  qadam = qadam + 1\n}\nchopEt(qadam)"
  },
  {
    "id": "buxoro-12",
    "track": "buxoro",
    "order": 12,
    "title": "Bosqich loyihasi: Avtomatik ombor roboti",
    "difficulty": "orta",
    "skillId": "buxoro-project",
    "objectives": [
      "Konveyer qutilari va robot harakati mantiqini birlashtirish",
      "Avtomatik saralash va yakuniy hisobot algoritmini yozish"
    ],
    "minutes": 10,
    "terms": [
      "algoritm",
      "sikl",
      "shart-operatori",
      "ichma-ich-sikl"
    ],
    "stepCount": 8,
    "previewCode": "quti = 0\nogir = 0\nuchun i = 1 dan 4 gacha {\n  quti = quti + 1\n  agar (i >= 3) {\n    ogir = ogir + 1\n  }\n}\nchopEt(ogir)"
  },
  {
    "id": "xiva-1",
    "track": "xiva",
    "order": 1,
    "title": "Salom, Python! print() va birinchi buyruq",
    "difficulty": "oson",
    "skillId": "py-print",
    "objectives": [
      "Python tilida `print()` funksiyasi bilan ekranga matn chiqarish",
      "Qoʻshtirnoq (`\"...\"`) va qavslar (`(...)`) qoidasiga rioya qilish"
    ],
    "minutes": 8,
    "terms": [
      "kiritish-chiqarish"
    ],
    "stepCount": 8,
    "previewCode": "print(\"Salom, Xiva!\")\nprint(2026)"
  },
  {
    "id": "xiva-2",
    "track": "xiva",
    "order": 2,
    "title": "Matnlar (str) va f-string formatlash",
    "difficulty": "oson",
    "skillId": "py-strings",
    "objectives": [
      "Matnlarni `+` bilan birlashtirish",
      "`f\"Salom, {ism}!\"` koʻrinishidagi f-string bilan ishlash"
    ],
    "minutes": 8,
    "terms": [
      "malumot-turi",
      "ozgaruvchi"
    ],
    "stepCount": 8,
    "previewCode": "shahar = \"Xiva\"\nprint(f\"Manzil: {shahar}\")"
  },
  {
    "id": "xiva-3",
    "track": "xiva",
    "order": 3,
    "title": "Oʻzgaruvchilar va maʼlumot turlari (int, float, str, bool)",
    "difficulty": "oson",
    "skillId": "py-vars-types",
    "objectives": [
      "Butun son (`int`), kasr (`float`), matn (`str`) va mantiqiy (`bool`) turlarni farqlash",
      "`int()`, `str()` bilan turlarni aylantirish va TypeError dan qochish"
    ],
    "minutes": 8,
    "terms": [
      "ozgaruvchi",
      "malumot-turi"
    ],
    "stepCount": 8,
    "previewCode": "matn_son = \"25\"\nson = int(matn_son)\nprint(son + 5)"
  },
  {
    "id": "xiva-4",
    "track": "xiva",
    "order": 4,
    "title": "Arifmetika: +, -, *, /, //, % va **",
    "difficulty": "oson",
    "skillId": "py-arithmetic",
    "objectives": [
      "Oddiy boʻlish (`/`) va butun boʻlish (`//`) farqini bilish",
      "Qoldiq (`%`) va daraja (`**`) amallarini qoʻllash"
    ],
    "minutes": 8,
    "terms": [
      "ifoda"
    ],
    "stepCount": 8,
    "previewCode": "jami = 17\nprint(jami // 5)\nprint(jami % 5)\nprint(2 ** 3)"
  },
  {
    "id": "xiva-5",
    "track": "xiva",
    "order": 5,
    "title": "Kiritish (input) va oddiy kalkulyator",
    "difficulty": "oson",
    "skillId": "py-input",
    "objectives": [
      "`input()` funksiyasidan olingan qiymat har doim matn (`str`) boʻlishini bilish",
      "Kiritilgan matnni `int()` bilan songa aylantirib hisoblash"
    ],
    "minutes": 8,
    "terms": [
      "kiritish-chiqarish",
      "malumot-turi"
    ],
    "stepCount": 8,
    "previewCode": "ism = input()\nprint(f\"Xush kelibsiz, {ism}!\")"
  },
  {
    "id": "xiva-6",
    "track": "xiva",
    "order": 6,
    "title": "Shart operatori: if, elif, else",
    "difficulty": "oson",
    "skillId": "py-if",
    "objectives": [
      "Python da `:` va 4 ta boʻsh joy (indentation) qoidasini qoʻllash",
      "Koʻp variantli tekshiruvda `if / elif / else` tuzish"
    ],
    "minutes": 9,
    "terms": [
      "shart-operatori"
    ],
    "stepCount": 8,
    "previewCode": "harorat = 22\nif harorat < 10:\n    print(\"Sovuq\")\nelif harorat < 25:\n    print(\"Iliq\")\nelse:\n    print(\"Issiq\")"
  },
  {
    "id": "xiva-7",
    "track": "xiva",
    "order": 7,
    "title": "while sikli va break/continue",
    "difficulty": "orta",
    "skillId": "py-while",
    "objectives": [
      "Python da `while shart:` siklini yozish",
      "`break` (darhol chiqish) va `continue` (qadamni tashlab oʻtish) farqini koʻrish"
    ],
    "minutes": 9,
    "terms": [
      "sikl",
      "cheksiz-sikl"
    ],
    "stepCount": 8,
    "previewCode": "i = 1\nwhile i <= 3:\n    print(i)\n    i += 1"
  },
  {
    "id": "xiva-8",
    "track": "xiva",
    "order": 8,
    "title": "for sikli va range()",
    "difficulty": "oson",
    "skillId": "py-for",
    "objectives": [
      "`range(n)` 0 dan `n - 1` gacha sonlar berishini bilish",
      "`range(start, stop, step)` bilan istalgan oraliqda aylanish"
    ],
    "minutes": 9,
    "terms": [
      "sikl"
    ],
    "stepCount": 8,
    "previewCode": "for i in range(1, 4):\n    print(i)"
  },
  {
    "id": "xiva-9",
    "track": "xiva",
    "order": 9,
    "title": "Matn metodlari: .lower(), .strip(), .split(), .replace()",
    "difficulty": "orta",
    "skillId": "py-string-methods",
    "objectives": [
      "Kiruvchi matndagi ortiqcha boʻsh joy va katta harflarni tozalash",
      "`.split()` bilan gapni soʻzlarga boʻlish"
    ],
    "minutes": 9,
    "terms": [
      "malumot-turi",
      "ifoda"
    ],
    "stepCount": 8,
    "previewCode": "xom = \"  Salom Xiva  \"\ntoza = xom.strip().lower()\nprint(toza)\nprint(len(toza.split()))"
  },
  {
    "id": "xiva-10",
    "track": "xiva",
    "order": 10,
    "title": "Robot labirinti: Python rejimi (5–6 dunyolar)",
    "difficulty": "orta",
    "skillId": "py-robot-code",
    "objectives": [
      "Plitkali buyruqlardan haqiqiy Python sikl va shartlariga oʻtish",
      "`yur()`, `ong()`, `chap()`, `for` yordamida robot marshrutini yozish"
    ],
    "minutes": 10,
    "terms": [
      "sikl",
      "algoritm"
    ],
    "stepCount": 8,
    "previewCode": "qadam = 0\nfor i in range(4):\n    qadam += 1\nprint(f\"Robot {qadam} katak yurdi\")"
  },
  {
    "id": "xiva-11",
    "track": "xiva",
    "order": 11,
    "title": "Python xatolarini oʻqish va tuzatish (9 ta xato)",
    "difficulty": "orta",
    "skillId": "py-errors",
    "objectives": [
      "SyntaxError, IndentationError, NameError, TypeError, ZeroDivisionError, ValueError, IndexError larni tanish",
      "Xato qator raqamiga qarab muammoni tez tuzatish"
    ],
    "minutes": 9,
    "terms": [
      "debag-test"
    ],
    "stepCount": 8,
    "previewCode": "narx = 100\nsoni = 4\nprint(narx // soni)"
  },
  {
    "id": "xiva-12",
    "track": "xiva",
    "order": 12,
    "title": "Bosqich loyihasi: \"Sonni top\" muloqotli oʻyini",
    "difficulty": "orta",
    "skillId": "xiva-project",
    "objectives": [
      "`while`, `input()`, `int()`, `if/elif/else` va `break` ni bitta Python dasturida birlashtirish",
      "Foydalanuvchiga \"Kattaroq\", \"Kichikroq\", \"Topding!\" javoblarini berish"
    ],
    "minutes": 10,
    "terms": [
      "sikl",
      "shart-operatori",
      "kiritish-chiqarish"
    ],
    "stepCount": 8,
    "previewCode": "sir = 7\nurunish = 0\nwhile urunish < 3:\n    urunish += 1\nprint(f\"Sirli son tayyor: {sir}\")"
  },
  {
    "id": "shahrisabz-1",
    "track": "shahrisabz",
    "order": 1,
    "title": "Roʻyxatlar (list), indekslash va kesish (slicing)",
    "difficulty": "oson",
    "skillId": "py-lists",
    "objectives": [
      "Roʻyxat yaratish, `.append()` bilan qoʻshish va `len()` bilan sanash",
      "0-indeks, manfiy indeks (`[-1]`) va kesish (`[1:3]`) ni ishlatish"
    ],
    "minutes": 9,
    "terms": [
      "royxat-massiv"
    ],
    "stepCount": 8,
    "previewCode": "shaharlar = [\"Samarqand\", \"Buxoro\", \"Xiva\", \"Termiz\"]\nprint(shaharlar[0])\nprint(shaharlar[-1])\nprint(shaharlar[1:3])"
  },
  {
    "id": "shahrisabz-2",
    "track": "shahrisabz",
    "order": 2,
    "title": "Kortej (tuple) va oʻzgarmas maʼlumotlar",
    "difficulty": "oson",
    "skillId": "py-tuples",
    "objectives": [
      "Kortej (`(x, y)`) va roʻyxat (`[x, y]`) farqini tushunish",
      "Koordinata yoki rang RGB kabi oʻzgarmas juftliklar uchun kortej ishlatish"
    ],
    "minutes": 7,
    "terms": [
      "royxat-massiv",
      "rgb-rang"
    ],
    "stepCount": 8,
    "previewCode": "nuqta = (4, 7)\nprint(nuqta[0])\nprint(nuqta[1])"
  },
  {
    "id": "shahrisabz-3",
    "track": "shahrisabz",
    "order": 3,
    "title": "Lugʻatlar (dict): kalit va qiymat",
    "difficulty": "orta",
    "skillId": "py-dicts",
    "objectives": [
      "`{ \"kalit\": qiymat }` lugʻatini yaratish va oʻqish",
      "Xavfsiz `.get()` metodi bilan KeyError dan qochish"
    ],
    "minutes": 9,
    "terms": [
      "lugat-obyekt"
    ],
    "stepCount": 8,
    "previewCode": "talaba = {\"ism\": \"Jasur\", \"shahar\": \"Shahrisabz\"}\ntalaba[\"kurs\"] = 4\nprint(talaba.get(\"ism\"))\nprint(talaba.get(\"telefon\", \"kiritilmagan\"))"
  },
  {
    "id": "shahrisabz-4",
    "track": "shahrisabz",
    "order": 4,
    "title": "Toʻplamlar (set) va takrorlarni tozalash",
    "difficulty": "orta",
    "skillId": "py-sets",
    "objectives": [
      "`set()` funksiyasi bilan takrorlanuvchi elementlarni olib tashlash",
      "Noyob qiymatlar sonini `len(set(arr))` orqali aniqlash"
    ],
    "minutes": 8,
    "terms": [
      "royxat-massiv"
    ],
    "stepCount": 8,
    "previewCode": "teglar = [\"python\", \"algoritm\", \"python\", \"sql\", \"algoritm\"]\nnoyob = set(teglar)\nprint(len(noyob))"
  },
  {
    "id": "shahrisabz-5",
    "track": "shahrisabz",
    "order": 5,
    "title": "Funksiyalar (def), return va koʻrish doirasi (scope)",
    "difficulty": "orta",
    "skillId": "py-functions",
    "objectives": [
      "`def nom(param):` funksiyasini yozish va `return` bilan natija qaytarish",
      "`print` (ekranga chiqarish) va `return` (qiymat qaytarish) farqini tushunish"
    ],
    "minutes": 10,
    "terms": [
      "funksiya",
      "ozgaruvchi"
    ],
    "stepCount": 8,
    "previewCode": "def kvadrat(n):\n    return n * n\n\nnatija = kvadrat(5)\nprint(natija + 1)"
  },
  {
    "id": "shahrisabz-6",
    "track": "shahrisabz",
    "order": 6,
    "title": "Xatolarni ushlash (try/except), assert va bosqich loyihasi",
    "difficulty": "orta",
    "skillId": "shahrisabz-project",
    "objectives": [
      "`try / except` bilan dastur qulashining oldini olish",
      "`assert` testlari bilan \"Oʻquvchi daftari\" loyihasini tekshirish"
    ],
    "minutes": 10,
    "terms": [
      "debag-test",
      "funksiya",
      "lugat-obyekt"
    ],
    "stepCount": 8,
    "previewCode": "def xavfsiz_son(matn):\n    try:\n        return int(matn)\n    except:\n        return 0\n\nassert xavfsiz_son(\"15\") == 15\nassert xavfsiz_son(\"abc\") == 0\nprint(xavfsiz_son(\"20\"))"
  },
  {
    "id": "termiz-1",
    "track": "termiz",
    "order": 1,
    "title": "Chiziqli va ikkilik qidirish (Binary Search)",
    "difficulty": "oson",
    "skillId": "algo-search",
    "objectives": [
      "Tartiblanmagan roʻyxatda chiziqli qidirish (`for` bilan bittalab)",
      "Tartiblangan roʻyxatda har qadamda oraliqni yarmiga boʻladigan ikkilik qidirish"
    ],
    "minutes": 9,
    "terms": [
      "chiziqli-qidirish",
      "ikkilik-qidirish"
    ],
    "stepCount": 8,
    "previewCode": "def qidir(arr, maqsad):\n    past = 0\n    yuqori = len(arr) - 1\n    while past <= yuqori:\n        orta = (past + yuqori) // 2\n        if arr[orta] == maqsad:\n            return orta\n        elif arr[orta] < maqsad:\n            past = orta + 1\n        else:\n            yuqori = orta - 1\n    return -1\n\nprint(qidir([10, 20, 30, 40, 50], 40))"
  },
  {
    "id": "termiz-2",
    "track": "termiz",
    "order": 2,
    "title": "Tartiblash: pufakchali va tanlab saralash",
    "difficulty": "orta",
    "skillId": "algo-sort",
    "objectives": [
      "Ikki element oʻrnini Python da `a, b = b, a` bilan almashtirish",
      "Pufakchali saralash (`Bubble Sort`) va tanlab saralashni (`Selection Sort`) yozish"
    ],
    "minutes": 10,
    "terms": [
      "tartiblash",
      "ichma-ich-sikl"
    ],
    "stepCount": 8,
    "previewCode": "def sarala(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n - 1 - i):\n            if arr[j] > arr[j + 1]:\n                arr[j], arr[j + 1] = arr[j + 1], arr[j]\n    return arr\n\nprint(sarala([9, 3, 7, 1]))"
  },
  {
    "id": "termiz-3",
    "track": "termiz",
    "order": 3,
    "title": "Rekursiya va toʻxtash sharti (Base case)",
    "difficulty": "orta",
    "skillId": "algo-recursion",
    "objectives": [
      "Oʻz-oʻzini chaqiradigan funksiyalar (`rekursiya`) qanday ishlashini tushunish",
      "Cheksiz `RecursionError` dan saqlanish uchun toʻxtash sharti (`base case`) yozish"
    ],
    "minutes": 9,
    "terms": [
      "rekursiya",
      "funksiya"
    ],
    "stepCount": 8,
    "previewCode": "def faktorial(n):\n    if n <= 1:\n        return 1\n    return n * faktorial(n - 1)\n\nprint(faktorial(5))"
  },
  {
    "id": "termiz-4",
    "track": "termiz",
    "order": 4,
    "title": "Algoritm tezligi (Big-O sezgisi)",
    "difficulty": "orta",
    "skillId": "algo-complexity",
    "objectives": [
      "`O(1)`, `O(log N)`, `O(N)` va `O(N²)` qadamlar oʻsishini farqlash",
      "Ichma-ich sikldan qochib sekin kodni tezlashtirish"
    ],
    "minutes": 8,
    "terms": [
      "murakkablik",
      "ichma-ich-sikl"
    ],
    "stepCount": 8,
    "previewCode": "n = 100\nqadam_o_n = n\nqadam_o_n2 = n * n\nprint(qadam_o_n)\nprint(qadam_o_n2)"
  },
  {
    "id": "termiz-5",
    "track": "termiz",
    "order": 5,
    "title": "Stek (LIFO), navbat (FIFO) va lugʻat tezligi",
    "difficulty": "orta",
    "skillId": "algo-structures",
    "objectives": [
      "Stek (`LIFO` — oxirgi kirgan birinchi chiqadi) bilan `.append()` / `.pop()`",
      "Navbat (`FIFO` — birinchi kirgan birinchi chiqadi) bilan `.append()` / `.pop(0)`"
    ],
    "minutes": 9,
    "terms": [
      "royxat-massiv",
      "lugat-obyekt"
    ],
    "stepCount": 8,
    "previewCode": "stek = []\nstek.append(\"A\")\nstek.append(\"B\")\nprint(stek.pop())\n\nnavbat = []\nnavbat.append(\"1-mijoz\")\nnavbat.append(\"2-mijoz\")\nprint(navbat.pop(0))"
  },
  {
    "id": "termiz-6",
    "track": "termiz",
    "order": 6,
    "title": "Grafda yoʻl topish (BFS) va bosqich loyihasi",
    "difficulty": "qiyin",
    "skillId": "termiz-project",
    "objectives": [
      "Xaritani lugʻat (qoʻshnilar roʻyxati) koʻrinishida ifodalash",
      "Kenglik boʻylab qidirish (`BFS` + navbat) bilan eng qisqa yoʻlni topish"
    ],
    "minutes": 11,
    "terms": [
      "algoritm",
      "lugat-obyekt",
      "murakkablik"
    ],
    "stepCount": 8,
    "previewCode": "xarita = {\"A\": [\"B\", \"C\"], \"B\": [\"D\"], \"C\": [], \"D\": []}\nnavbat = [(\"A\", 0)]\nkorilgan = [\"A\"]\nwhile len(navbat) > 0:\n    item = navbat.pop(0)\n    shahar = item[0]\n    masofa = item[1]\n    if shahar == \"D\":\n        print(masofa)\n        break\n    for qoshni in xarita[shahar]:\n        if qoshni not in korilgan:\n            korilgan.append(qoshni)\n            navbat.append((qoshni, masofa + 1))"
  },
  {
    "id": "andijon-1",
    "track": "andijon",
    "order": 1,
    "title": "Semantik HTML va hamma uchun qulaylik (A11y)",
    "difficulty": "oson",
    "skillId": "web-html",
    "objectives": [
      "`<header>`, `<main>`, `<article>`, `<label>` kabi semantik teglardan foydalanish",
      "`alt` matni va tugmalar bilan ekranni oʻquvchi dasturlarga qulay sahifa tuzish"
    ],
    "minutes": 8,
    "terms": [
      "html-hujjat",
      "sandbox-izolyatsiya"
    ],
    "stepCount": 8,
    "previewCode": "<main>\n  <h1>Andijon ustaxonasi</h1>\n  <p>Semantik sahifa barcha qurilmalarda aniq oʻqiladi.</p>\n  <button type=\"button\">Boshlash</button>\n</main>"
  },
  {
    "id": "andijon-2",
    "track": "andijon",
    "order": 2,
    "title": "CSS Flexbox, Grid va mobil moslashuvchanlik",
    "difficulty": "orta",
    "skillId": "web-css",
    "objectives": [
      "`display: flex` va `gap` bilan kartochkalarni tartibli joylashtirish",
      "Rang kontrasti va kichik ekranlarda (`320px`) siqilmaydigan oʻlchamlar berish"
    ],
    "minutes": 9,
    "terms": [
      "css-uslub",
      "rgb-rang"
    ],
    "stepCount": 8,
    "previewCode": "<style>\n  .qator { display: flex; gap: 12px; flex-wrap: wrap; }\n  .karta { padding: 14px; border: 2px solid #0B6E4F; border-radius: 10px; background: #fff; }\n</style>\n<div class=\"qator\">\n  <div class=\"karta\">HTML</div>\n  <div class=\"karta\">CSS</div>\n</div>"
  },
  {
    "id": "namangan-1",
    "track": "namangan",
    "order": 1,
    "title": "Terminal (CLI): pwd, ls, cd, mkdir va cat",
    "difficulty": "oson",
    "skillId": "tools-cli",
    "objectives": [
      "Kompyuter papkalarini sichqonchasiz terminal buyruqlari bilan boshqarish",
      "`pwd`, `ls`, `mkdir`, `cd` va `cat` buyruqlarini xavfsiz ketma-ketlikda yozish"
    ],
    "minutes": 8,
    "terms": [
      "terminal-cli",
      "katalog"
    ],
    "stepCount": 8,
    "previewCode": "pwd\nmkdir loyiha\ncd loyiha\nls"
  },
  {
    "id": "namangan-2",
    "track": "namangan",
    "order": 2,
    "title": "Git versiyalar nazorati: branch, commit va merge",
    "difficulty": "orta",
    "skillId": "tools-git",
    "objectives": [
      "`git commit` yordamida kod tarixini xavfsiz nuqtalarga muhrlash",
      "`git switch -c` bilan alohida shox ochish va `git merge` bilan birlashtirish"
    ],
    "minutes": 9,
    "terms": [
      "git-commit",
      "git-shox"
    ],
    "stepCount": 8,
    "previewCode": "git switch -c yangi-tugma\ngit add index.html\ngit commit -m \"Tugma qoʻshildi\"\ngit switch main\ngit merge yangi-tugma"
  },
  {
    "id": "fargona-1",
    "track": "fargona",
    "order": 1,
    "title": "SQL asoslari: SELECT, WHERE va ORDER BY",
    "difficulty": "oson",
    "skillId": "data-sql",
    "objectives": [
      "`SELECT` va `FROM` bilan jadvaldan kerakli ustunlarni ajratib olish",
      "`WHERE` filtri va `ORDER BY ... DESC` bilan maʼlumotlarni saralash"
    ],
    "minutes": 9,
    "terms": [
      "sql-sorov",
      "jadval-ustun"
    ],
    "stepCount": 8,
    "previewCode": "SELECT nom, aholi FROM shaharlar WHERE tuman = \"Vodiy\" ORDER BY aholi DESC"
  },
  {
    "id": "fargona-2",
    "track": "fargona",
    "order": 2,
    "title": "HTTP, API va JSON formati",
    "difficulty": "orta",
    "skillId": "net-http-json",
    "objectives": [
      "HTTP holat kodlari (`200`, `404`, `500`) maʼnosini farqlash",
      "API dan kelgan JSON (lugʻat/roʻyxat) javobini Python da oʻqish"
    ],
    "minutes": 8,
    "terms": [
      "api-json",
      "http-protokol",
      "klient-server"
    ],
    "stepCount": 8,
    "previewCode": "javob = {\"status\": 200, \"data\": {\"shahar\": \"Fargʻona\", \"harorat\": 22}}\nif javob[\"status\"] == 200:\n    print(javob[\"data\"][\"shahar\"])"
  },
  {
    "id": "nukus-1",
    "track": "nukus",
    "order": 1,
    "title": "Parol xeshlash va kirish maʼlumotlarini tozalash (OWASP)",
    "difficulty": "orta",
    "skillId": "eng-security",
    "objectives": [
      "Nima uchun parollar ochiq matnda emas, xesh (`hash`) koʻrinishida saqlanishini bilish",
      "Foydalanuvchi kiritgan xavfli `<` / `>` teglarini zararsizlantirish (`sanitizing`)"
    ],
    "minutes": 9,
    "terms": [
      "xeshlash",
      "sandbox-izolyatsiya"
    ],
    "stepCount": 8,
    "previewCode": "def toza_matn(s):\n    return s.replace(\"<\", \"&lt;\").replace(\">\", \"&gt;\")\n\nprint(toza_matn(\"<script>salom</script>\"))"
  },
  {
    "id": "nukus-2",
    "track": "nukus",
    "order": 2,
    "title": "Modulli arxitektura va birlik testlari (Unit testing)",
    "difficulty": "qiyin",
    "skillId": "eng-testing",
    "objectives": [
      "Sof hisoblash mantiqini UI dan ajratib modullarga boʻlish",
      "`assert` bilan chekka holatlarni (0, boʻsh roʻyxat, manfiy son) testlash"
    ],
    "minutes": 9,
    "terms": [
      "debag-test",
      "funksiya"
    ],
    "stepCount": 8,
    "previewCode": "def ortacha(sonlar):\n    if len(sonlar) == 0:\n        return 0\n    return sum(sonlar) / len(sonlar)\n\nassert ortacha([10, 20]) == 15\nassert ortacha([]) == 0\nprint(\"Testlar otdi\")"
  },
  {
    "id": "toshkent-1",
    "track": "toshkent",
    "order": 1,
    "title": "Keshlash, tezlik va oflayn PWA arxitekturasi",
    "difficulty": "orta",
    "skillId": "arch-cache",
    "objectives": [
      "Kesh (`Cache`) qanday qilib takroriy hisob va tarmoq soʻrovlarini tezlatishini tushunish",
      "Service Worker va PWA yordamida internetsiz ishlash tamoyilini anglash"
    ],
    "minutes": 9,
    "terms": [
      "kesh-cdn",
      "klient-server"
    ],
    "stepCount": 8,
    "previewCode": "kesh = {}\ndef kvadrat_kesh(n):\n    if n in kesh:\n        return kesh[n]\n    javob = n * n\n    kesh[n] = javob\n    return javob\n\nprint(kvadrat_kesh(12))\nprint(len(kesh))"
  },
  {
    "id": "toshkent-2",
    "track": "toshkent",
    "order": 2,
    "title": "Yakuniy portfel loyihasi va muhandislik relizi",
    "difficulty": "qiyin",
    "skillId": "toshkent-project",
    "objectives": [
      "10 ta bosqich bilimlarini yagona mustaqil oflayn HTML portfelda birlashtirish",
      "Kodni relizdan oldin semantika, xavfsizlik va kontrast boʻyicha tekshirish"
    ],
    "minutes": 10,
    "terms": [
      "html-hujjat",
      "git-commit",
      "debag-test"
    ],
    "stepCount": 8,
    "previewCode": "<main>\n  <h1>Mening IT Portfelim</h1>\n  <p>10 ta Ipak yoʻli bosqichi loyihasi</p>\n  <ul>\n    <li>Python va algoritmlar</li>\n    <li>Semantik HTML va CSS</li>\n  </ul>\n</main>"
  }
];
