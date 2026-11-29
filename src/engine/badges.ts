export interface BadgeDefinition {
  id: string;
  title: string;
  desc: string;
  tier: 'bronza' | 'kumush' | 'oltin';
}

export const BADGES: BadgeDefinition[] = [
  { id: 'birinchi-qadam', title: 'Birinchi qadam', desc: 'Ustaxonada ilk mashqni boshladingiz.', tier: 'bronza' },
  { id: 'ilk-dars', title: 'Ilk dars', desc: 'Birinchi darsni toʻliq yakunladingiz.', tier: 'bronza' },
  { id: 'mustaqil-yechim', title: 'Mustaqil yechim', desc: 'Ishora ochmasdan vazifani mustaqil bajardingiz.', tier: 'bronza' },
  { id: 'taxmin-ustasi', title: 'Aniq taxminchi', desc: '3 ta darsda kod ishga tushmasdan natijani toʻgʻri topdingiz.', tier: 'bronza' },
  { id: 'qadam-izlovchi', title: 'Qadam izlovchi', desc: 'Qadamlab bajar vidjetida 20 marta qadam kuzatdingiz.', tier: 'bronza' },
  { id: 'takrorlash-tasdiq', title: 'Mustahkam xotira', desc: 'Kamida 2 kundan keyingi Takrorlashda koʻnikmani tasdiqladingiz.', tier: 'kumush' },
  { id: 'loyiha-muallifi', title: 'Loyiha muallifi', desc: 'Birinchi amaliy loyihangizni saqladingiz.', tier: 'kumush' },
  { id: 'robot-dunyo-1', title: 'Birinchi labirint', desc: 'Robot labirinti oʻyinida 5 ta topshiriqni bajardingiz.', tier: 'bronza' },
  { id: 'robot-usta', title: 'Labirint meʼmori', desc: 'Robot labirinti oʻyinida 18 ta topshiriqni yechdingiz.', tier: 'oltin' },
  { id: 'oyin-5', title: 'Keng ustaxona', desc: '5 ta turli oʻyindan kamida 1 tadan topshiriq yechdingiz.', tier: 'kumush' },
  { id: 'tekshiruv-ustasi', title: 'Bosqich tekshiruvi', desc: 'Kamida bitta bosqich tekshiruvini muvaffaqiyatli oʻtdingiz.', tier: 'kumush' },
  { id: 'bosqich-1', title: 'Samarqand bosqichi', desc: '1-bosqichning barcha darslarini yakunladingiz.', tier: 'bronza' },
  { id: 'bosqich-2', title: 'Buxoro bosqichi', desc: '2-bosqichning barcha darslarini yakunladingiz.', tier: 'kumush' },
  { id: 'bosqich-3', title: 'Xiva bosqichi', desc: '3-bosqichning barcha darslarini yakunladingiz.', tier: 'oltin' },
  { id: 'bosqich-5', title: 'Yarim yoʻl: Termiz', desc: '5 ta bosqich boʻylab asosiy darslarni yakunladingiz.', tier: 'oltin' },
  { id: 'barcha-bosqichlar', title: 'Toshkent marra chizigʻi', desc: '10 ta Ipak yoʻli bosqichining barchasidan oʻtdingiz.', tier: 'oltin' },
  { id: 'zaxira-saqlandi', title: 'Ehtiyotkor dasturchi', desc: 'Taraqqiyotingizni JSON faylga saqladingiz.', tier: 'bronza' },
];
