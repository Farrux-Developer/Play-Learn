export interface BadgeDefinition {
  id: string;
  title: string;
  desc: string;
  tier: 'bronza' | 'kumush' | 'oltin';
}

export const BADGES: BadgeDefinition[] = [
  { id: 'birinchi-qadam', title: 'Birinchi qadam', desc: 'Ilk marta ustaxonaga kirdingiz.', tier: 'bronza' },
  { id: 'ilk-yulduz', title: 'Ilk yulduz', desc: 'Oʻyinda birinchi darajani yakunladingiz.', tier: 'bronza' },
  { id: 'uch-yulduz', title: 'Aniq muhandis', desc: 'Biror oʻyin darajasidan 3 yulduz oldingiz.', tier: 'bronza' },
  { id: 'ilk-dars', title: 'Ilk dars', desc: 'Birinchi darsni 80%+ natija bilan tugatdingiz.', tier: 'bronza' },
  { id: 'taxmin-ustasi', title: 'Zukko taxminchi', desc: '3 ta darsda dastlabki taxminni toʻgʻri topdingiz.', tier: 'bronza' },
  { id: 'qadam-izlovchi', title: 'Qadam izlovchi', desc: 'Qadamlab bajar vidjetida 20 marta qadam bosdingiz.', tier: 'bronza' },
  { id: 'seriya-3', title: 'Uch kunlik uchqun', desc: '3 kun ketma-ket oʻrganishni davom ettirdingiz.', tier: 'bronza' },
  { id: 'seriya-7', title: 'Haftalik intizom', desc: '7 kunlik oʻrganish seriyasiga yetdingiz.', tier: 'oltin' },
  { id: 'kunlik-sinov-1', title: 'Kun sinovchisi', desc: 'Ilk Kunlik sinovni muvaffaqiyatli bajardingiz.', tier: 'bronza' },
  { id: 'kunlik-sinov-5', title: 'Doimiy izlanuvchi', desc: '5 marta Kunlik sinovni yechdingiz.', tier: 'kumush' },
  { id: 'qarshi-start', title: 'Qarshi mehmoni', desc: 'Qarshi bekatining birinchi darsini tugatdingiz.', tier: 'bronza' },
  { id: 'qarshi-usta', title: 'Qarshi ustasi', desc: 'Qarshi bekatidagi barcha darslarni yakunladingiz.', tier: 'oltin' },
  { id: 'termiz-start', title: 'Termiz mehmoni', desc: 'Termiz bekatining birinchi darsini tugatdingiz.', tier: 'bronza' },
  { id: 'termiz-usta', title: 'Termiz ustasi', desc: 'Termiz bekatidagi barcha darslarni yakunladingiz.', tier: 'oltin' },
  { id: 'robot-5', title: 'Robot yoʻlboshchisi', desc: 'Robot labirint oʻyinida 5 ta darajadan oʻtdingiz.', tier: 'kumush' },
  { id: 'robot-12', title: 'Labirint meʼmori', desc: 'Robot labirintda 12 ta darajani zabt etdingiz.', tier: 'oltin' },
  { id: 'sikl-5', title: 'Konveyer operatori', desc: 'Sikl konveyeri oʻyinida 5 ta darajadan oʻtdingiz.', tier: 'kumush' },
  { id: 'sikl-12', title: 'Sikl ustasi', desc: 'Sikl konveyerida 12 ta darajani yakunladingiz.', tier: 'oltin' },
  { id: 'xp-100', title: '100 XP chegarasi', desc: 'Jami 100 XP jamgʻardingiz.', tier: 'bronza' },
  { id: 'xp-300', title: '300 XP gʻayrat', desc: 'Jami 300 XP jamgʻardingiz.', tier: 'kumush' },
  { id: 'xp-600', title: '600 XP mahorat', desc: 'Jami 600 XP jamgʻardingiz.', tier: 'oltin' },
  { id: 'daraja-3', title: '3-darajali usta', desc: 'Ustaxonada 3-darajaga koʻtarildingiz.', tier: 'kumush' },
  { id: 'yulduz-15', title: '15 yulduzli osmon', desc: 'Oʻyinlardan jami 15 ta yulduz toʻpladingiz.', tier: 'kumush' },
  { id: 'yulduz-30', title: '30 yulduzli ustaxona', desc: 'Oʻyinlardan jami 30 ta yulduz toʻpladingiz.', tier: 'oltin' },
  { id: 'takrorlash-1', title: 'Xotira mustahkam', desc: 'Takrorlash navbatidan birinchi vazifani bajardingiz.', tier: 'bronza' },
  { id: 'zaxira-saqlandi', title: 'Ehtiyotkor dasturchi', desc: 'Natijangizni JSON faylga eksport qildingiz.', tier: 'bronza' },
  { id: 'oyin-8', title: 'Keng ustaxona', desc: '8 ta turli oʻyindan kamida 1 tadan daraja yechdingiz.', tier: 'kumush' },
  { id: 'oyin-16', title: 'Usta oʻyinchi', desc: '16 ta turli oʻyindan kamida 1 tadan daraja yechdingiz.', tier: 'oltin' },
  { id: 'boss-ustasi', title: 'Boss sinovi gʻolibi', desc: 'Bekat Boss sinovidan muvaffaqiyatli oʻtdingiz.', tier: 'kumush' },
  { id: 'bekat-4', title: 'Karvon yoʻlida', desc: '4 ta bekatning barcha darslarini yakunladingiz.', tier: 'kumush' },
  { id: 'bekat-8', title: 'Ipak yoʻli sayohatchisi', desc: '8 ta bekatning barcha darslarini yakunladingiz.', tier: 'oltin' },
  { id: 'barcha-bekatlar', title: 'Toshkent marra chizigʻi', desc: 'Barcha 12 bekat va 101 darsni yakunladingiz.', tier: 'oltin' },
];
