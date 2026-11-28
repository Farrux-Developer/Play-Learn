import type { LessonSummary } from './types';

export const LESSON_SUMMARIES: LessonSummary[] = [
  {
    "id": "samarqand-1",
    "track": "samarqand",
    "order": 1,
    "title": "Kompyuter nimalardan tashkil topgan?",
    "difficulty": "oson",
    "objectives": [
      "Kiritish, qayta ishlash, xotira va chiqarish qismlarini ajratish"
    ],
    "minutes": 4,
    "terms": [
      "protsessor",
      "kiritish-chiqarish"
    ],
    "stepCount": 5,
    "previewCode": "narx = 4000\nsoni = 3\njami = narx * soni\nchopEt(jami)"
  },
  {
    "id": "samarqand-2",
    "track": "samarqand",
    "order": 2,
    "title": "Protsessor (CPU): sekundiga milliard amal",
    "difficulty": "oson",
    "objectives": [
      "CPU sikli va takt chastotasining maʼnosini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "protsessor",
      "soket"
    ],
    "stepCount": 5,
    "previewCode": "qadam = 1\nqadam = qadam + 1\nqadam = qadam * 5\nchopEt(qadam)"
  },
  {
    "id": "samarqand-3",
    "track": "samarqand",
    "order": 3,
    "title": "RAM va SSD: ish stoli hamda ombor farqi",
    "difficulty": "oson",
    "objectives": [
      "Vaqtinchalik (RAM) va doimiy (SSD/HDD) xotirani ajratish"
    ],
    "minutes": 5,
    "terms": [
      "tezkor-xotira",
      "doimiy-xotira"
    ],
    "stepCount": 5
  },
  {
    "id": "samarqand-4",
    "track": "samarqand",
    "order": 4,
    "title": "Ona plata, soket va qismlar mosligi",
    "difficulty": "orta",
    "objectives": [
      "Soket va DDR avlodlari mosligini tekshirish"
    ],
    "minutes": 5,
    "terms": [
      "soket",
      "tezkor-xotira"
    ],
    "stepCount": 5
  },
  {
    "id": "samarqand-5",
    "track": "samarqand",
    "order": 5,
    "title": "Quvvat bloki (PSU) va elektr zaxirasi",
    "difficulty": "orta",
    "objectives": [
      "Vatt (W) sarfini hisoblash va zaxira tanlash"
    ],
    "minutes": 4,
    "terms": [
      "soket",
      "protsessor"
    ],
    "stepCount": 5
  },
  {
    "id": "samarqand-6",
    "track": "samarqand",
    "order": 6,
    "title": "Portlar, kabel va periferiya qurilmalari",
    "difficulty": "oson",
    "objectives": [
      "USB, HDMI, Ethernet va audio ulagichlarni farqlash"
    ],
    "minutes": 4,
    "terms": [
      "kiritish-chiqarish",
      "soket"
    ],
    "stepCount": 5,
    "previewCode": "ekran = \"HDMI\"\ninternet = \"Ethernet\"\nchopEt(ekran)\nchopEt(internet)"
  },
  {
    "id": "samarqand-7",
    "track": "samarqand",
    "order": 7,
    "title": "Kompyuter qanday yonadi? (BIOS va yuklanish)",
    "difficulty": "orta",
    "objectives": [
      "Yoqish tugmasidan operatsion tizimgacha boʻlgan zanjirni bilish"
    ],
    "minutes": 4,
    "terms": [
      "doimiy-xotira",
      "operatsion-tizim"
    ],
    "stepCount": 5,
    "previewCode": "bosqich = \"1. Quvvat\"\nbosqich = \"2. BIOS POST\"\nbosqich = \"3. SSD -> RAM\"\nchopEt(bosqich)"
  },
  {
    "id": "samarqand-8",
    "track": "samarqand",
    "order": 8,
    "title": "Nosoz kompyuterni tashxislash (Boss tayyorgarligi)",
    "difficulty": "qiyin",
    "objectives": [
      "Vazifaga va byudjetga mos apparat tanlash"
    ],
    "minutes": 5,
    "terms": [
      "protsessor",
      "tezkor-xotira",
      "doimiy-xotira"
    ],
    "stepCount": 5
  },
  {
    "id": "buxoro-1",
    "track": "buxoro",
    "order": 1,
    "title": "Operatsion tizim nima qiladi?",
    "difficulty": "oson",
    "objectives": [
      "Operatsion tizimning dasturlar va apparat orasidagi rolini bilish"
    ],
    "minutes": 4,
    "terms": [
      "operatsion-tizim",
      "protsessor"
    ],
    "stepCount": 5,
    "previewCode": "ramJami = 16\nbrauzer = 4\nmuharrir = 2\nqoldiq = ramJami - brauzer - muharrir\nchopEt(qoldiq)"
  },
  {
    "id": "buxoro-2",
    "track": "buxoro",
    "order": 2,
    "title": "Fayl va papka (katalog) daraxti",
    "difficulty": "oson",
    "objectives": [
      "Ildiz katalog, ichki papkalar va fayl kengaytmalarini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "katalog",
      "mutlaq-yol"
    ],
    "stepCount": 5
  },
  {
    "id": "buxoro-3",
    "track": "buxoro",
    "order": 3,
    "title": "Mutlaq yoʻl: ildizdan toʻliq manzil",
    "difficulty": "oson",
    "objectives": [
      "Mutlaq yoʻlni \"/\" dan boshlab xatosiz tuzish"
    ],
    "minutes": 4,
    "terms": [
      "mutlaq-yol",
      "katalog"
    ],
    "stepCount": 5
  },
  {
    "id": "buxoro-4",
    "track": "buxoro",
    "order": 4,
    "title": "Nisbiy yoʻl va \"..\" yuqori pogʻona",
    "difficulty": "orta",
    "objectives": [
      "\"..\" yordamida ota-papkaga chiqib, qoʻshni papkaga oʻtish"
    ],
    "minutes": 5,
    "terms": [
      "nisbiy-yol",
      "katalog"
    ],
    "stepCount": 5
  },
  {
    "id": "buxoro-5",
    "track": "buxoro",
    "order": 5,
    "title": "Fayl nomlash va tartibli loyiha tuzilmasi",
    "difficulty": "oson",
    "objectives": [
      "Boʻsh joy va belgilarsiz toza fayl nomlari qoʻyish"
    ],
    "minutes": 4,
    "terms": [
      "katalog"
    ],
    "stepCount": 5,
    "previewCode": "papka = \"loyiha-veb\"\nfayl = \"index.html\"\nchopEt(papka + \"/\" + fayl)"
  },
  {
    "id": "buxoro-6",
    "track": "buxoro",
    "order": 6,
    "title": "Fayllarni siqish (ZIP) va arxivlash",
    "difficulty": "oson",
    "objectives": [
      "Arxivlash hajmni kamaytirish va joʻnatishni osonlashtirishini bilish"
    ],
    "minutes": 4,
    "terms": [
      "doimiy-xotira",
      "katalog"
    ],
    "stepCount": 5
  },
  {
    "id": "buxoro-7",
    "track": "buxoro",
    "order": 7,
    "title": "Kundalik klaviatura tezkor tugmalari",
    "difficulty": "oson",
    "objectives": [
      "Ctrl+C, Ctrl+V, Ctrl+Z va Ctrl+S amallarini bilish"
    ],
    "minutes": 4,
    "terms": [
      "operatsion-tizim"
    ],
    "stepCount": 5,
    "previewCode": "matn = \"Buxoro\"\nbufer = matn\nyangi = bufer + \" — 2-bekat\"\nchopEt(yangi)"
  },
  {
    "id": "buxoro-8",
    "track": "buxoro",
    "order": 8,
    "title": "Tartibsiz ish stolini tartibga keltirish",
    "difficulty": "orta",
    "objectives": [
      "Chuqur papka daraxti boʻylab nisbiy va mutlaq yoʻllarni qoʻllash"
    ],
    "minutes": 5,
    "terms": [
      "mutlaq-yol",
      "nisbiy-yol",
      "katalog"
    ],
    "stepCount": 5
  },
  {
    "id": "xiva-1",
    "track": "xiva",
    "order": 1,
    "title": "Internet nima? Kabel va toʻlqinlar tarmogʻi",
    "difficulty": "oson",
    "objectives": [
      "Internetni tarmoqlar tarmogʻi sifatida tasavvur qilish"
    ],
    "minutes": 4,
    "terms": [
      "klient-server",
      "paket-tarmoq"
    ],
    "stepCount": 5,
    "previewCode": "qadam = 1\nsorov = \"Brauzer\"\nchopEt(sorov + \" -> Router -> Server\")"
  },
  {
    "id": "xiva-2",
    "track": "xiva",
    "order": 2,
    "title": "IP-manzil: qurilmaning raqamli pasporti",
    "difficulty": "oson",
    "objectives": [
      "IPv4 manzillar tuzilishi va noyobligini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "ip-manzil",
      "klient-server"
    ],
    "stepCount": 5,
    "previewCode": "oktet1 = 203\noktet2 = 0\nchopEt(oktet1)\nchopEt(oktet2)"
  },
  {
    "id": "xiva-3",
    "track": "xiva",
    "order": 3,
    "title": "DNS: domen nomidan IP-manzilga",
    "difficulty": "oson",
    "objectives": [
      "DNS qanday qilib nomni IP ga aylantirishini amalda bajarish"
    ],
    "minutes": 5,
    "terms": [
      "dns-tizimi",
      "ip-manzil"
    ],
    "stepCount": 5
  },
  {
    "id": "xiva-4",
    "track": "xiva",
    "order": 4,
    "title": "Paketlar va marshrutlash (Routing)",
    "difficulty": "orta",
    "objectives": [
      "Katta fayl paketlarga boʻlinib aylanma yoʻllardan oʻtishini bilish"
    ],
    "minutes": 5,
    "terms": [
      "paket-tarmoq",
      "ip-manzil"
    ],
    "stepCount": 5
  },
  {
    "id": "xiva-5",
    "track": "xiva",
    "order": 5,
    "title": "Klient va Server suhbati (HTTP/HTTPS)",
    "difficulty": "oson",
    "objectives": [
      "Soʻrov (request) va javob (response) siklini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "klient-server",
      "http-protokol"
    ],
    "stepCount": 5,
    "previewCode": "kod = 404\nagar (kod == 200) {\n  chopEt(\"OK\")\n} aks holda {\n  chopEt(\"Topilmadi\")\n}"
  },
  {
    "id": "xiva-6",
    "track": "xiva",
    "order": 6,
    "title": "Brauzer sahifani qanday chizadi?",
    "difficulty": "orta",
    "objectives": [
      "HTML, CSS va JS fayllarining brauzerdagi navbatini bilish"
    ],
    "minutes": 4,
    "terms": [
      "klient-server",
      "html-hujjat"
    ],
    "stepCount": 5,
    "previewCode": "bosqich = \"HTML oʻqildi\"\nbosqich = \"CSS qoʻllandi\"\nchopEt(bosqich)"
  },
  {
    "id": "xiva-7",
    "track": "xiva",
    "order": 7,
    "title": "Ping, kechikish va tarmoq kengligi",
    "difficulty": "orta",
    "objectives": [
      "Kechikish (ms) va oʻtkazuvchanlik (Mbps) farqini anglash"
    ],
    "minutes": 4,
    "terms": [
      "paket-tarmoq"
    ],
    "stepCount": 5
  },
  {
    "id": "xiva-8",
    "track": "xiva",
    "order": 8,
    "title": "Sahifa yuklash poygasi: toʻliq yoʻl",
    "difficulty": "qiyin",
    "objectives": [
      "DNS soʻrovidan tugungacha boʻlgan toʻliq tarmoq yoʻlini yigʻish"
    ],
    "minutes": 5,
    "terms": [
      "dns-tizimi",
      "paket-tarmoq",
      "klient-server"
    ],
    "stepCount": 5
  },
  {
    "id": "nukus-1",
    "track": "nukus",
    "order": 1,
    "title": "Mustahkam parol va soʻzlar frazasi",
    "difficulty": "oson",
    "objectives": [
      "Uzunlik va tasodifiylik nima uchun belgilardan muhimroq ekanini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "parol-fraza",
      "ikki-faktorli"
    ],
    "stepCount": 5
  },
  {
    "id": "nukus-2",
    "track": "nukus",
    "order": 2,
    "title": "Ikki bosqichli tasdiqlash (2FA) va parol menejeri",
    "difficulty": "oson",
    "objectives": [
      "2FA nimadan himoya qilishini va parol menejerining foydasini bilish"
    ],
    "minutes": 4,
    "terms": [
      "ikki-faktorli",
      "parol-fraza"
    ],
    "stepCount": 5,
    "previewCode": "parol = 1\nkod2FA = 0\nagar (parol == 1 va kod2FA == 1) {\n  chopEt(\"Ruxsat\")\n} aks holda {\n  chopEt(\"Bloklandi\")\n}"
  },
  {
    "id": "nukus-3",
    "track": "nukus",
    "order": 3,
    "title": "Fishing xatlari va soxta havolalarni aniqlash",
    "difficulty": "oson",
    "objectives": [
      "Shoshilinch tahdid, soxta domen va shubhali ilovalarni topish"
    ],
    "minutes": 5,
    "terms": [
      "fishing",
      "dns-tizimi"
    ],
    "stepCount": 5
  },
  {
    "id": "nukus-4",
    "track": "nukus",
    "order": 4,
    "title": "Yolgʻon ijobiy (False Positive) xatosidan saqlanish",
    "difficulty": "orta",
    "objectives": [
      "Haqiqiy rasmiy bildirishnomani fishingdan ajrata olish"
    ],
    "minutes": 4,
    "terms": [
      "fishing",
      "klient-server"
    ],
    "stepCount": 5
  },
  {
    "id": "nukus-5",
    "track": "nukus",
    "order": 5,
    "title": "Shaxsiy maʼlumotlar va raqamli iz",
    "difficulty": "oson",
    "objectives": [
      "Ommaviy internetga nimalarni joylamaslik kerakligini bilish"
    ],
    "minutes": 4,
    "terms": [
      "fishing",
      "ikki-faktorli"
    ],
    "stepCount": 5,
    "previewCode": "ochiq = \"Taxallus\"\nmaxfiy = \"Parol\"\nagar (maxfiy == \"Parol\") {\n  chopEt(\"Sir saqla\")\n}"
  },
  {
    "id": "nukus-6",
    "track": "nukus",
    "order": 6,
    "title": "Ochiq Wi-Fi va yangilanishlar gigiyenasi",
    "difficulty": "orta",
    "objectives": [
      "Ommaviy Wi-Fi da xavfsiz xulq va tizim yangilanishlarining ahamiyati"
    ],
    "minutes": 4,
    "terms": [
      "http-protokol",
      "operatsion-tizim"
    ],
    "stepCount": 5,
    "previewCode": "httpsBor = 1\nyangilangan = 1\nagar (httpsBor == 1 va yangilangan == 1) {\n  chopEt(\"Xavfsiz\")\n}"
  },
  {
    "id": "nukus-7",
    "track": "nukus",
    "order": 7,
    "title": "Zaxira nusxa (Backup) — 3-2-1 qoidasi",
    "difficulty": "oson",
    "objectives": [
      "Muhim loyihalarning zaxira nusxasini saqlash qoidasini bilish"
    ],
    "minutes": 4,
    "terms": [
      "doimiy-xotira",
      "katalog"
    ],
    "stepCount": 5,
    "previewCode": "asosiy = 1\nfleshka = 1\nbulut = 1\nchopEt(asosiy + fleshka + bulut)"
  },
  {
    "id": "nukus-8",
    "track": "nukus",
    "order": 8,
    "title": "Hujumni toʻxtat: Nukus xavfsizlik sinovi",
    "difficulty": "qiyin",
    "objectives": [
      "Parol kuchi va fishing belgilarini birgalikda amalda tekshirish"
    ],
    "minutes": 5,
    "terms": [
      "parol-fraza",
      "fishing",
      "ikki-faktorli"
    ],
    "stepCount": 5
  },
  {
    "id": "navoiy-1",
    "track": "navoiy",
    "order": 1,
    "title": "Bit va Bayt: 0 va 1 tili",
    "difficulty": "oson",
    "objectives": [
      "Kompyuter nega faqat ikkita holat (0/1) bilan ishlashini bilish"
    ],
    "minutes": 4,
    "terms": [
      "bit-bayt"
    ],
    "stepCount": 5
  },
  {
    "id": "navoiy-2",
    "track": "navoiy",
    "order": 2,
    "title": "Oʻnlikdan ikkilikka oʻtkazish",
    "difficulty": "orta",
    "objectives": [
      "Istalgan 0..255 sonini 8-bit lampalar bilan hosil qilish"
    ],
    "minutes": 5,
    "terms": [
      "bit-bayt"
    ],
    "stepCount": 5
  },
  {
    "id": "navoiy-3",
    "track": "navoiy",
    "order": 3,
    "title": "Matn qanday saqlanadi? ASCII va Unicode",
    "difficulty": "oson",
    "objectives": [
      "Harflar raqamli kodlar orqali baytlarda saqlanishini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "bit-bayt"
    ],
    "stepCount": 5
  },
  {
    "id": "navoiy-4",
    "track": "navoiy",
    "order": 4,
    "title": "Oʻn oltilik sanoq (HEX) va qisqa kodlash",
    "difficulty": "orta",
    "objectives": [
      "0..9 va A..F belgilarining 4-bitli guruhlar bilan bogʻliqligini bilish"
    ],
    "minutes": 5,
    "terms": [
      "bit-bayt",
      "rgb-rang"
    ],
    "stepCount": 5
  },
  {
    "id": "navoiy-5",
    "track": "navoiy",
    "order": 5,
    "title": "Piksellar va raqamli tasvir",
    "difficulty": "oson",
    "objectives": [
      "Rasmlar katakli piksellar panjarasidan tuzilishini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "rgb-rang",
      "bit-bayt"
    ],
    "stepCount": 5
  },
  {
    "id": "navoiy-6",
    "track": "navoiy",
    "order": 6,
    "title": "RGB va HEX rang modellari",
    "difficulty": "orta",
    "objectives": [
      "Qizil, Yashil, Koʻk nurlari orqali millionlab rang olishni tushunish"
    ],
    "minutes": 4,
    "terms": [
      "rgb-rang",
      "bit-bayt"
    ],
    "stepCount": 5,
    "previewCode": "r = 11\ng = 110\nb = 79\nchopEt(\"Zumrad RGB tayyor\")"
  },
  {
    "id": "navoiy-7",
    "track": "navoiy",
    "order": 7,
    "title": "RLE: rasmlarni qisqa kodlab siqish",
    "difficulty": "orta",
    "objectives": [
      "Run-Length Encoding bilan bir xil piksellarni qisqartirish"
    ],
    "minutes": 5,
    "terms": [
      "rle-siqish",
      "rgb-rang"
    ],
    "stepCount": 5
  },
  {
    "id": "navoiy-8",
    "track": "navoiy",
    "order": 8,
    "title": "Sezar shifri va maxfiy xabarlar",
    "difficulty": "orta",
    "objectives": [
      "Kalit bilan harflarni siljitish va ochish tamoyilini egallash"
    ],
    "minutes": 5,
    "terms": [
      "sezar-shifri",
      "algoritm"
    ],
    "stepCount": 5
  },
  {
    "id": "navoiy-9",
    "track": "navoiy",
    "order": 9,
    "title": "Harf chastotasi bilan shifr ochish",
    "difficulty": "qiyin",
    "objectives": [
      "Kalit nomaʼlum boʻlganda chastota tahlili orqali xabarni ochish"
    ],
    "minutes": 5,
    "terms": [
      "sezar-shifri",
      "bit-bayt"
    ],
    "stepCount": 5
  },
  {
    "id": "qarshi-1",
    "track": "qarshi",
    "order": 1,
    "title": "Algoritm: aniq qadamlar tartibi",
    "difficulty": "oson",
    "objectives": [
      "Algoritmda buyruqlar tartibi natijani oʻzgartirishini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "algoritm",
      "ketma-ketlik"
    ],
    "stepCount": 5,
    "previewCode": "holat = \"boʻsh\"\nholat = \"suvli\"\nholat = \"qaynadi\"\nchopEt(holat)"
  },
  {
    "id": "qarshi-2",
    "track": "qarshi",
    "order": 2,
    "title": "Blok-sxema: algoritm chizmasi",
    "difficulty": "oson",
    "objectives": [
      "Boshlash, amal va shart bloklarini ajratish"
    ],
    "minutes": 4,
    "terms": [
      "blok-sxema",
      "algoritm"
    ],
    "stepCount": 5,
    "previewCode": "harorat = 38\nagar (harorat > 37) {\n  chopEt(\"Dam ol\")\n} aks holda {\n  chopEt(\"Ochiq\")\n}"
  },
  {
    "id": "qarshi-3",
    "track": "qarshi",
    "order": 3,
    "title": "Rost va yolgʻon: ha/yoʻq qiymatlari",
    "difficulty": "oson",
    "objectives": [
      "Taqqoslash natijasi mantiqiy qiymat berishini aniqlash"
    ],
    "minutes": 4,
    "terms": [
      "mantiqiy-qiymat"
    ],
    "stepCount": 5,
    "previewCode": "yosh = 12\nkatta = yosh > 12\nteng = yosh >= 12\nchopEt(katta)\nchopEt(teng)"
  },
  {
    "id": "qarshi-4",
    "track": "qarshi",
    "order": 4,
    "title": "Mantiqiy amallar: VA, YOKI, EMAS",
    "difficulty": "orta",
    "objectives": [
      "Murakkab shartlarni VA, YOKI va EMAS bilan birlashtirish"
    ],
    "minutes": 5,
    "terms": [
      "mantiqiy-va",
      "mantiqiy-yoki",
      "mantiqiy-emas"
    ],
    "stepCount": 5,
    "previewCode": "parol = rost\nkod = yolgon\nkirish = parol va kod\noshkor = emas(kod)\nchopEt(kirish)\nchopEt(oshkor)"
  },
  {
    "id": "qarshi-5",
    "track": "qarshi",
    "order": 5,
    "title": "Mantiqiy sxemalar: darvozalar birlashganda",
    "difficulty": "orta",
    "objectives": [
      "Bir nechta mantiqiy darvozani ketma-ket ulab natijani topish"
    ],
    "minutes": 5,
    "terms": [
      "mantiqiy-va",
      "mantiqiy-yoki",
      "mantiqiy-emas"
    ],
    "stepCount": 5,
    "previewCode": "a = rost\nb = yolgon\noraliq = a yoki b\nyakun = oraliq va (emas(b))\nchopEt(yakun)"
  },
  {
    "id": "qarshi-6",
    "track": "qarshi",
    "order": 6,
    "title": "Chiziqli va ikkilik qidirish",
    "difficulty": "orta",
    "objectives": [
      "Chiziqli va ikkilik qidirish tezligini taqqoslash"
    ],
    "minutes": 5,
    "terms": [
      "chiziqli-qidirish",
      "ikkilik-qidirish"
    ],
    "stepCount": 5,
    "previewCode": "past = 1\nyuqori = 100\norta = (past + yuqori) / 2\npast = orta + 1\nyangiOrta = (past + yuqori) / 2\nchopEt(yangiOrta)"
  },
  {
    "id": "qarshi-7",
    "track": "qarshi",
    "order": 7,
    "title": "Tartiblash: maʼlumotni safga tizish",
    "difficulty": "orta",
    "objectives": [
      "Qoʻshni elementlarni solishtirib oʻrin almashtirish mantiqini tushunish"
    ],
    "minutes": 5,
    "terms": [
      "tartiblash",
      "algoritm"
    ],
    "stepCount": 5,
    "previewCode": "a = 18\nb = 9\nvaqt = a\na = b\nb = vaqt\nchopEt(a)"
  },
  {
    "id": "qarshi-8",
    "track": "qarshi",
    "order": 8,
    "title": "Bekat sinovi: algoritm tezligi va aniqligi",
    "difficulty": "qiyin",
    "objectives": [
      "Turli algoritmlar orasidan kam qadamli yechimni tanlash"
    ],
    "minutes": 5,
    "terms": [
      "algoritm",
      "chiziqli-qidirish",
      "ikkilik-qidirish",
      "tartiblash"
    ],
    "stepCount": 5,
    "previewCode": "element = 64\nqadam = 0\ntoki (element > 1) {\n  element = element / 2\n  qadam = qadam + 1\n}\nchopEt(qadam)"
  },
  {
    "id": "termiz-1",
    "track": "termiz",
    "order": 1,
    "title": "Buyruqlar ketma-ketligi: robotga yoʻl koʻrsat",
    "difficulty": "oson",
    "objectives": [
      "Ketma-ket buyruqlar bilan robot harakatini boshqarish"
    ],
    "minutes": 4,
    "terms": [
      "ketma-ketlik",
      "algoritm"
    ],
    "stepCount": 5,
    "previewCode": "qadam = 0\nqadam = qadam + 1\nqadam = qadam + 1\nchopEt(qadam)"
  },
  {
    "id": "termiz-2",
    "track": "termiz",
    "order": 2,
    "title": "Oʻzgaruvchi: nomli xotira qutisi",
    "difficulty": "oson",
    "objectives": [
      "Oʻzgaruvchi yaratish va qiymatini yangilashni kuzatish"
    ],
    "minutes": 4,
    "terms": [
      "ozgaruvchi"
    ],
    "stepCount": 5,
    "previewCode": "ball = 5\nball = ball + 3\nchopEt(ball)"
  },
  {
    "id": "termiz-3",
    "track": "termiz",
    "order": 3,
    "title": "Maʼlumot turlari: son, matn va mantiq",
    "difficulty": "oson",
    "objectives": [
      "Son va matn qiymatlari orasidagi farqni ajratish"
    ],
    "minutes": 4,
    "terms": [
      "malumot-turi",
      "ozgaruvchi"
    ],
    "stepCount": 5,
    "previewCode": "sonYigindi = 10 + 5\nmatnYozuv = \"Salom \" + \"Termiz\"\nchopEt(sonYigindi)\nchopEt(matnYozuv)"
  },
  {
    "id": "termiz-4",
    "track": "termiz",
    "order": 4,
    "title": "Hisoblash va arifmetik ifodalar",
    "difficulty": "oson",
    "objectives": [
      "Amallar ustuvorligi va chegirma formulalarini yozish"
    ],
    "minutes": 5,
    "terms": [
      "ifoda",
      "ozgaruvchi"
    ],
    "stepCount": 5,
    "previewCode": "narx = 12000\nchegirma = 2000\ntolov = (narx - chegirma) * 2\nchopEt(tolov)"
  },
  {
    "id": "termiz-5",
    "track": "termiz",
    "order": 5,
    "title": "Kiritish va chiqarish: foydalanuvchi bilan muloqot",
    "difficulty": "oson",
    "objectives": [
      "Natijani aniq formatlab ekranga chiqarish"
    ],
    "minutes": 4,
    "terms": [
      "kiritish-chiqarish",
      "ozgaruvchi"
    ],
    "stepCount": 5,
    "previewCode": "soni = 4\nbirDona = 2500\njami = soni * birDona\nchopEt(\"Jami: \" + jami + \" soʻm\")"
  },
  {
    "id": "termiz-6",
    "track": "termiz",
    "order": 6,
    "title": "Shart operatori: agar va aks holda",
    "difficulty": "orta",
    "objectives": [
      "agar / aks holda bilan dastur oqimini ikki yoʻlga ajratish"
    ],
    "minutes": 5,
    "terms": [
      "shart-operatori",
      "mantiqiy-qiymat"
    ],
    "stepCount": 5,
    "previewCode": "balans = 8000\nyolkira = 2000\nagar (balans >= yolkira) {\n  balans = balans - yolkira\n  chopEt(\"Oʻtildi\")\n} aks holda {\n  chopEt(\"Mablagʻ kam\")\n}"
  },
  {
    "id": "termiz-7",
    "track": "termiz",
    "order": 7,
    "title": "Mantiqiy ifodalar: murakkab shartlar",
    "difficulty": "orta",
    "objectives": [
      "va / yoki amallarini agar shartlari ichida qoʻllash"
    ],
    "minutes": 5,
    "terms": [
      "shart-operatori",
      "mantiqiy-va",
      "mantiqiy-yoki"
    ],
    "stepCount": 5,
    "previewCode": "ogirlik = 12\ntezkor = rost\nagar (ogirlik > 10 yoki tezkor) {\n  chopEt(\"Maxsus qator\")\n} aks holda {\n  chopEt(\"Oddiy qator\")\n}"
  },
  {
    "id": "termiz-8",
    "track": "termiz",
    "order": 8,
    "title": "Sikl: takrorlanish va sikl konveyeri",
    "difficulty": "orta",
    "objectives": [
      "Takroriy buyruqlarni qisqa siklga almashtirish"
    ],
    "minutes": 5,
    "terms": [
      "sikl",
      "cheksiz-sikl"
    ],
    "stepCount": 5,
    "previewCode": "detal = 0\ntakrorla(4) {\n  detal = detal + 1\n}\nchopEt(detal)"
  },
  {
    "id": "termiz-9",
    "track": "termiz",
    "order": 9,
    "title": "Ichma-ich sikllar va ombor roboti sinovi",
    "difficulty": "qiyin",
    "objectives": [
      "Tashqi va ichki sikl qadamlari sonini koʻpaytirib hisoblash"
    ],
    "minutes": 6,
    "terms": [
      "ichma-ich-sikl",
      "sikl",
      "shart-operatori"
    ],
    "stepCount": 5,
    "previewCode": "jami = 0\nuchun qator = 1 dan 2 gacha {\n  uchun ustun = 1 dan 3 gacha {\n    jami = jami + 1\n  }\n}\nchopEt(jami)"
  },
  {
    "id": "jizzax-1",
    "track": "jizzax",
    "order": 1,
    "title": "Funksiya: qayta ishlatiladigan mashina",
    "difficulty": "oson",
    "objectives": [
      "Kirish, qayta ishlash va natija qaytarish gʻoyasini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "funksiya",
      "ifoda"
    ],
    "stepCount": 5
  },
  {
    "id": "jizzax-2",
    "track": "jizzax",
    "order": 2,
    "title": "Funksiyalar zanjiri (Kompozitsiya)",
    "difficulty": "orta",
    "objectives": [
      "f(g(x)) tartibi g(f(x)) dan farq qilishini anglash"
    ],
    "minutes": 5,
    "terms": [
      "funksiya",
      "ketma-ketlik"
    ],
    "stepCount": 5
  },
  {
    "id": "jizzax-3",
    "track": "jizzax",
    "order": 3,
    "title": "Roʻyxatlar (Massivlar) va 0 dan indekslash",
    "difficulty": "oson",
    "objectives": [
      "Massiv elementlariga 0-indeksdan murojaat qilishni oʻrganish"
    ],
    "minutes": 5,
    "terms": [
      "royxat-massiv",
      "ozgaruvchi"
    ],
    "stepCount": 5,
    "previewCode": "sonlar = [10, 20, 30]\nchopEt(sonlar[0])\nchopEt(uzunlik(sonlar))"
  },
  {
    "id": "jizzax-4",
    "track": "jizzax",
    "order": 4,
    "title": "Roʻyxat boʻylab sikl bilan aylanish",
    "difficulty": "orta",
    "objectives": [
      "Indeks oʻzgaruvchisi bilan barcha elementlarni qayta ishlash"
    ],
    "minutes": 5,
    "terms": [
      "royxat-massiv",
      "sikl"
    ],
    "stepCount": 5,
    "previewCode": "narx = [10, 25, 15]\njami = 0\nuchun i = 0 dan 2 gacha {\n  jami = jami + narx[i]\n}\nchopEt(jami)"
  },
  {
    "id": "jizzax-5",
    "track": "jizzax",
    "order": 5,
    "title": "Kalit–Qiymat juftliklari (Lugʻat / Obyekt)",
    "difficulty": "orta",
    "objectives": [
      "Raqamli indeks oʻrniga nomlangan kalitdan foydalanish"
    ],
    "minutes": 4,
    "terms": [
      "lugat-obyekt",
      "ozgaruvchi"
    ],
    "stepCount": 5,
    "previewCode": "kitobNomi = \"Algoritmlar\"\nsahifa = 120\nchopEt(kitobNomi)\nchopEt(sahifa)"
  },
  {
    "id": "jizzax-6",
    "track": "jizzax",
    "order": 6,
    "title": "Matnlar (String) ustida amallar",
    "difficulty": "oson",
    "objectives": [
      "Matn uzunligi, harf indeksi va birlashtirishni qoʻllash"
    ],
    "minutes": 4,
    "terms": [
      "malumot-turi",
      "royxat-massiv"
    ],
    "stepCount": 5,
    "previewCode": "parol = \"jizzax-2026\"\nagar (uzunlik(parol) >= 8) {\n  chopEt(\"Uzun\")\n}"
  },
  {
    "id": "jizzax-7",
    "track": "jizzax",
    "order": 7,
    "title": "Bag (xato) turlari: sintaksis vs mantiqiy xato",
    "difficulty": "orta",
    "objectives": [
      "Dastur umuman yurmaydigan va notoʻgʻri natija beradigan xatolarni ajratish"
    ],
    "minutes": 5,
    "terms": [
      "debag-test",
      "shart-operatori"
    ],
    "stepCount": 5
  },
  {
    "id": "jizzax-8",
    "track": "jizzax",
    "order": 8,
    "title": "Avtotest yozish va chekka holatlar (Edge cases)",
    "difficulty": "orta",
    "objectives": [
      "Bir nechta test misollari bilan funksiya ishonchliligini tekshirish"
    ],
    "minutes": 5,
    "terms": [
      "debag-test",
      "funksiya"
    ],
    "stepCount": 5
  },
  {
    "id": "jizzax-9",
    "track": "jizzax",
    "order": 9,
    "title": "Nosoz kodni tiklash: Jizzax yakuniy sinovi",
    "difficulty": "qiyin",
    "objectives": [
      "Cheksiz sikl va roʻyxat chegarasi xatolarini tuzatish"
    ],
    "minutes": 5,
    "terms": [
      "debag-test",
      "royxat-massiv",
      "funksiya"
    ],
    "stepCount": 5
  },
  {
    "id": "guliston-1",
    "track": "guliston",
    "order": 1,
    "title": "HTML nima? Teglar va sahifa skeleti",
    "difficulty": "oson",
    "objectives": [
      "HTML sarlavha, xatboshi va tugma teglarini oʻqish va yozish"
    ],
    "minutes": 4,
    "terms": [
      "html-hujjat",
      "klient-server"
    ],
    "stepCount": 5
  },
  {
    "id": "guliston-2",
    "track": "guliston",
    "order": 2,
    "title": "Roʻyxatlar, havolalar va rasmlar",
    "difficulty": "oson",
    "objectives": [
      "<ul>, <li>, <a href> va <img alt> atributlarini toʻgʻri qoʻllash"
    ],
    "minutes": 4,
    "terms": [
      "html-hujjat"
    ],
    "stepCount": 5
  },
  {
    "id": "guliston-3",
    "track": "guliston",
    "order": 3,
    "title": "CSS asoslari: rang, shrift va oraliqlar",
    "difficulty": "oson",
    "objectives": [
      "CSS selektorlari va asosiy xususiyatlarini (color, background, padding) qoʻllash"
    ],
    "minutes": 5,
    "terms": [
      "css-uslub",
      "rgb-rang"
    ],
    "stepCount": 5
  },
  {
    "id": "guliston-4",
    "track": "guliston",
    "order": 4,
    "title": "Flexbox bilan qator va ustun joylashuvi",
    "difficulty": "orta",
    "objectives": [
      "display: flex va gap yordamida zamonaviy tartibli kartalar tuzish"
    ],
    "minutes": 5,
    "terms": [
      "css-uslub",
      "html-hujjat"
    ],
    "stepCount": 5
  },
  {
    "id": "guliston-5",
    "track": "guliston",
    "order": 5,
    "title": "Kontrast va hammaga qulay veb (Accessibility)",
    "difficulty": "oson",
    "objectives": [
      "Rang kontrasti, katta tugma (48px) va semantik teglar ahamiyatini bilish"
    ],
    "minutes": 4,
    "terms": [
      "html-hujjat",
      "css-uslub"
    ],
    "stepCount": 5,
    "previewCode": "tugmaBoyi = 48\nagar (tugmaBoyi >= 44) {\n  chopEt(\"Qulay tugma\")\n}"
  },
  {
    "id": "guliston-6",
    "track": "guliston",
    "order": 6,
    "title": "DOM daraxti va JavaScript hodisalari",
    "difficulty": "orta",
    "objectives": [
      "Brauzer HTML ni DOM daraxtiga aylantirishi va klik hodisalariga javob berishini tushunish"
    ],
    "minutes": 5,
    "terms": [
      "html-hujjat",
      "funksiya"
    ],
    "stepCount": 5,
    "previewCode": "bosish = 0\ntakrorla(3) {\n  bosish = bosish + 1\n}\nchopEt(bosish)"
  },
  {
    "id": "guliston-7",
    "track": "guliston",
    "order": 7,
    "title": "Sandbox xavfsizligi: begona kodni izolyatsiya qilish",
    "difficulty": "orta",
    "objectives": [
      "Nomaʼlum HTML ni <iframe sandbox=\"\"> bilan xavfsiz koʻrsatish sababini bilish"
    ],
    "minutes": 4,
    "terms": [
      "sandbox-izolyatsiya",
      "fishing"
    ],
    "stepCount": 5
  },
  {
    "id": "guliston-8",
    "track": "guliston",
    "order": 8,
    "title": "Class va ID selektorlari bilan tartibli CSS",
    "difficulty": "orta",
    "objectives": [
      ".class va #id selektorlari orasidagi farqni qoʻllash"
    ],
    "minutes": 4,
    "terms": [
      "css-uslub",
      "html-hujjat"
    ],
    "stepCount": 5
  },
  {
    "id": "guliston-9",
    "track": "guliston",
    "order": 9,
    "title": "Shaxsiy .html sahifa yaratish va yuklab olish",
    "difficulty": "qiyin",
    "objectives": [
      "Toʻliq mustaqil ishlaydigan shaxsiy veb-sahifa tuzilishini yigʻish"
    ],
    "minutes": 5,
    "terms": [
      "html-hujjat",
      "css-uslub",
      "sandbox-izolyatsiya"
    ],
    "stepCount": 5
  },
  {
    "id": "andijon-1",
    "track": "andijon",
    "order": 1,
    "title": "Jadval, qator va ustun tuzilishi",
    "difficulty": "oson",
    "objectives": [
      "Maʼlumotlarni tartibli jadval (qator/ustun) shaklida oʻqish"
    ],
    "minutes": 4,
    "terms": [
      "jadval-ustun"
    ],
    "stepCount": 5,
    "previewCode": "qator1 = 120\nqator2 = 80\njami = qator1 + qator2\nchopEt(jami)"
  },
  {
    "id": "andijon-2",
    "track": "andijon",
    "order": 2,
    "title": "Formulalar: yigʻindi, oʻrtacha va median",
    "difficulty": "orta",
    "objectives": [
      "Oʻrtacha qiymat va mediananing katta chetlanishlarga sezgirligini bilish"
    ],
    "minutes": 5,
    "terms": [
      "jadval-ustun",
      "ifoda"
    ],
    "stepCount": 5,
    "previewCode": "a = 12\nb = 18\nc = 30\nortacha = (a + b + c) / 3\nchopEt(ortacha)"
  },
  {
    "id": "andijon-3",
    "track": "andijon",
    "order": 3,
    "title": "Maʼlumotlarni saralash va filtrlash",
    "difficulty": "oson",
    "objectives": [
      "Shart boʻyicha jadval qatorlarini ajratish va tartiblash"
    ],
    "minutes": 4,
    "terms": [
      "jadval-ustun",
      "tartiblash"
    ],
    "stepCount": 5
  },
  {
    "id": "andijon-4",
    "track": "andijon",
    "order": 4,
    "title": "Diagrammalar va yolgʻon shkalani fosh etish",
    "difficulty": "orta",
    "objectives": [
      "0 dan boshlanmagan Y-oʻqi maʼlumotni qanday buzib koʻrsatishini aniqlash"
    ],
    "minutes": 5,
    "terms": [
      "diagramma-shkala",
      "jadval-ustun"
    ],
    "stepCount": 5,
    "previewCode": "eski = 98\nyangi = 100\nfarq = yangi - eski\nchopEt(farq)"
  },
  {
    "id": "andijon-5",
    "track": "andijon",
    "order": 5,
    "title": "SQL bilan tanishuv: SELECT va FROM",
    "difficulty": "oson",
    "objectives": [
      "SQL soʻrovida kerakli ustunlar va jadval nomini yozish"
    ],
    "minutes": 4,
    "terms": [
      "sql-sorov",
      "jadval-ustun"
    ],
    "stepCount": 5
  },
  {
    "id": "andijon-6",
    "track": "andijon",
    "order": 6,
    "title": "WHERE va AND bilan aniq shart qoʻyish",
    "difficulty": "orta",
    "objectives": [
      "WHERE shartida taqqoslash va AND mantiqiy operatorini qoʻllash"
    ],
    "minutes": 5,
    "terms": [
      "sql-sorov",
      "mantiqiy-va"
    ],
    "stepCount": 5
  },
  {
    "id": "andijon-7",
    "track": "andijon",
    "order": 7,
    "title": "ORDER BY: natijani tartiblash",
    "difficulty": "orta",
    "objectives": [
      "ASC va DESC tartiblash yoʻnalishlarini toʻgʻri qoʻllash"
    ],
    "minutes": 4,
    "terms": [
      "sql-sorov",
      "tartiblash"
    ],
    "stepCount": 5
  },
  {
    "id": "andijon-8",
    "track": "andijon",
    "order": 8,
    "title": "Andijon maʼlumotlar tergovi (Yakuniy sinov)",
    "difficulty": "qiyin",
    "objectives": [
      "SQL soʻrovlar va halol tahlil asosida hisobot xulosasi chiqarish"
    ],
    "minutes": 5,
    "terms": [
      "sql-sorov",
      "diagramma-shkala",
      "jadval-ustun"
    ],
    "stepCount": 5
  },
  {
    "id": "fargona-1",
    "track": "fargona",
    "order": 1,
    "title": "Oddiy dastur va Machine Learning farqi",
    "difficulty": "oson",
    "objectives": [
      "Qatʼiy qoida yozish bilan namunalardan oʻrganish farqini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "knn-usul",
      "algoritm"
    ],
    "stepCount": 5,
    "previewCode": "namunaA = 5\nnamunaB = 5\njami = namunaA + namunaB\nchopEt(jami)"
  },
  {
    "id": "fargona-2",
    "track": "fargona",
    "order": 2,
    "title": "k-NN tasniflovchisi: qoʻshnilarga qara!",
    "difficulty": "orta",
    "objectives": [
      "k ta eng yaqin nuqta ovoziga qarab sinf aniqlash algoritmini tushunish"
    ],
    "minutes": 5,
    "terms": [
      "knn-usul",
      "jadval-ustun"
    ],
    "stepCount": 5
  },
  {
    "id": "fargona-3",
    "track": "fargona",
    "order": 3,
    "title": "Oʻqitish (Train) va Sinash (Test) toʻplami",
    "difficulty": "orta",
    "objectives": [
      "Modelni yodlab olishdan saqlash uchun sinov toʻplamini alohida ajratish"
    ],
    "minutes": 4,
    "terms": [
      "knn-usul",
      "debag-test"
    ],
    "stepCount": 5
  },
  {
    "id": "fargona-4",
    "track": "fargona",
    "order": 4,
    "title": "Maʼlumot ogʻishi (Data Bias) va adolat",
    "difficulty": "orta",
    "objectives": [
      "Muvozanatsiz oʻquv toʻplami qanday adolatsiz model yaratishini aniqlash"
    ],
    "minutes": 5,
    "terms": [
      "malumot-ogishi",
      "knn-usul"
    ],
    "stepCount": 5
  },
  {
    "id": "fargona-5",
    "track": "fargona",
    "order": 5,
    "title": "Til modellari qanday ishlaydi? Keyingi soʻz bashorati",
    "difficulty": "oson",
    "objectives": [
      "Katta til modellari matnni maʼno bilan emas, keyingi token ehtimoli bilan tuzishini bilish"
    ],
    "minutes": 4,
    "terms": [
      "fakt-tekshirish",
      "algoritm"
    ],
    "stepCount": 5
  },
  {
    "id": "fargona-6",
    "track": "fargona",
    "order": 6,
    "title": "Aniq prompt yozish va kontekst berish",
    "difficulty": "oson",
    "objectives": [
      "Vazifa, auditoriya va formatni aniq koʻrsatgan prompt tuzish"
    ],
    "minutes": 4,
    "terms": [
      "fakt-tekshirish",
      "klient-server"
    ],
    "stepCount": 5
  },
  {
    "id": "fargona-7",
    "track": "fargona",
    "order": 7,
    "title": "Faktlarni tekshirish va tanqidiy fikrlash",
    "difficulty": "orta",
    "objectives": [
      "Shablon andoza, jonli dalil va tekshiriladigan manbani farqlash"
    ],
    "minutes": 4,
    "terms": [
      "fakt-tekshirish",
      "malumot-ogishi"
    ],
    "stepCount": 5
  },
  {
    "id": "fargona-8",
    "track": "fargona",
    "order": 8,
    "title": "Adolatli model sinovi (Fargʻona yakuni)",
    "difficulty": "qiyin",
    "objectives": [
      "k-NN modeli, bias nazorati va fakt tekshirishni yaxlit qoʻllash"
    ],
    "minutes": 5,
    "terms": [
      "knn-usul",
      "malumot-ogishi",
      "fakt-tekshirish"
    ],
    "stepCount": 5
  },
  {
    "id": "toshkent-1",
    "track": "toshkent",
    "order": 1,
    "title": "Terminal (CLI) bilan tanishuv: pwd, ls, cd",
    "difficulty": "oson",
    "objectives": [
      "Buyruqlar satrida papkalarni koʻrish va koʻchish"
    ],
    "minutes": 4,
    "terms": [
      "terminal-cli",
      "katalog"
    ],
    "stepCount": 5
  },
  {
    "id": "toshkent-2",
    "track": "toshkent",
    "order": 2,
    "title": "Papka va fayl yaratish: mkdir, touch, cat",
    "difficulty": "oson",
    "objectives": [
      "Terminalda katalog va matn fayllari yaratib oʻqish"
    ],
    "minutes": 5,
    "terms": [
      "terminal-cli",
      "nisbiy-yol"
    ],
    "stepCount": 5
  },
  {
    "id": "toshkent-3",
    "track": "toshkent",
    "order": 3,
    "title": "Nusxalash (cp) va ehtiyotkor oʻchirish (rm)",
    "difficulty": "orta",
    "objectives": [
      "cp bilan zaxira nusxa olish va rm dan ehtiyotkor foydalanish"
    ],
    "minutes": 4,
    "terms": [
      "terminal-cli",
      "katalog"
    ],
    "stepCount": 5
  },
  {
    "id": "toshkent-4",
    "track": "toshkent",
    "order": 4,
    "title": "Versiya nazorati va Git commit nima?",
    "difficulty": "oson",
    "objectives": [
      "\"final_2_oxirgi.zip\" tartibsizligi oʻrniga Git commit tarixini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "git-commit",
      "git-shox"
    ],
    "stepCount": 5
  },
  {
    "id": "toshkent-5",
    "track": "toshkent",
    "order": 5,
    "title": "Git shoxlari (Branch) va xavfsiz tajriba",
    "difficulty": "orta",
    "objectives": [
      "main shoxini toza saqlagan holda yangi branch da ishlash"
    ],
    "minutes": 5,
    "terms": [
      "git-shox",
      "git-commit"
    ],
    "stepCount": 5
  },
  {
    "id": "toshkent-6",
    "track": "toshkent",
    "order": 6,
    "title": "Shoxlarni birlashtirish (Merge) va Review",
    "difficulty": "orta",
    "objectives": [
      "Xususiyat shoxini main shoxiga birlashtirish va kod koʻrigi madaniyatini bilish"
    ],
    "minutes": 5,
    "terms": [
      "git-shox",
      "debag-test"
    ],
    "stepCount": 5
  },
  {
    "id": "toshkent-7",
    "track": "toshkent",
    "order": 7,
    "title": "IT kasblari va yoʻnalishlar xaritasi",
    "difficulty": "oson",
    "objectives": [
      "Frontend, Backend, Maʼlumotlar, Xavfsizlik va AI yoʻnalishlarini solishtirish"
    ],
    "minutes": 4,
    "terms": [
      "klient-server",
      "sql-sorov",
      "html-hujjat"
    ],
    "stepCount": 5
  },
  {
    "id": "toshkent-8",
    "track": "toshkent",
    "order": 8,
    "title": "Portfolio va ochiq loyiha madaniyati",
    "difficulty": "oson",
    "objectives": [
      "Haqiqiy kichik loyihalar va README hujjatining qiymatini tushunish"
    ],
    "minutes": 4,
    "terms": [
      "git-commit",
      "html-hujjat"
    ],
    "stepCount": 5
  },
  {
    "id": "toshkent-9",
    "track": "toshkent",
    "order": 9,
    "title": "Katta reliz: Akademiya yakuniy loyihasi",
    "difficulty": "qiyin",
    "objectives": [
      "Terminal, Git va veb-bilimlarni yagona yakuniy relizda birlashtirish"
    ],
    "minutes": 5,
    "terms": [
      "git-shox",
      "terminal-cli",
      "git-commit"
    ],
    "stepCount": 5
  }
];
