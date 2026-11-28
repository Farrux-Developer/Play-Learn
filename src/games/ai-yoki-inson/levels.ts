import { getDailySeed } from '../rng';
import { generateSeededAiHumanLevel, type AiHumanLevel } from './engine';

export const HANDCRAFTED_AI_HUMAN_LEVELS: AiHumanLevel[] = [
  {
    id: '1', order: 1, title: 'Choy damlash haqida', tier: 'oson', topic: 'Kundalik odat',
    excerpt: 'Choy damlash bugungi kunda nafaqat foydali, balki muhim jarayon hisoblanadi. Keling, uning uchta asosiy afzalligini koʻrib chiqamiz.',
    source: 'ai',
    cues: [
      { id: 'c1', label: 'Shablon kirish ("bugungi kunda nafaqat...")', matches: true },
      { id: 'c2', label: 'Shaxsiy xato yoki taʼm tafsiloti', matches: false },
    ],
    explanation: 'Oddiy choy damlashga darslik uslubida umumiy kirish yozilgan.',
    parMistakes: 0,
    hints: ['"bugungi kunda nafaqat..." iborasiga qarang.', 'Choy haqida jonli tafsilot yoʻq.', 'Andoza belgisini tanlab, AI andozasi deng.'],
  },
  {
    id: '2', order: 2, title: 'Darsdan keyingi yoʻl', tier: 'oson', topic: 'Kundalik voqea',
    excerpt: 'Avtobus bekatiga yugurib chiqsam ham, eshik shundoqqina burnim tagida yopildi; keyingi avtobusgacha yarim soat kutib qoldim.',
    source: 'human',
    cues: [
      { id: 'c1', label: 'Shablon xulosa ("Xulosa qilib aytganda")', matches: false },
      { id: 'c2', label: 'Kutilmagan hayotiy holat va his-tuygʻu', matches: true },
    ],
    explanation: 'Kichik noqulaylik va jonli ibora inson hikoyasiga xos.',
    parMistakes: 0,
    hints: ['"burnim tagida yopildi" kabi jonli tasvirga qarang.', 'Bu aniq kundalik tajriba.', 'Belgi + Inson yozuvi.'],
  },
  {
    id: '3', order: 3, title: 'Fakt xatoligi (Gallyutsinatsiya)', tier: 'oson', topic: 'Tarix',
    excerpt: 'Al-Xorazmiy 1995-yilda Toshkentda birinchi grafik veb-brauzerni ishga tushirib, algoritm atamasini ommalashtirgan.',
    source: 'ai',
    cues: [
      { id: 'c1', label: 'Ishonch bilan yozilgan qoʻpol tarixiy xato', matches: true },
      { id: 'c2', label: 'Tekshirilgan manba havolasi', matches: false },
    ],
    explanation: 'Model baʼzan notoʻgʻri asr va faktni juda ishonchli ohangda aralashtirib yuboradi!',
    parMistakes: 0,
    hints: ['Al-Xorazmiy IX asrda yashagan, 1995-yilda emas!', 'Ishonchli ohangdagi uydirma fakt — AI xatosi.', 'Xato belgisini tanlab AI deng.'],
  },
  {
    id: '4', order: 4, title: 'Birinchi dastur quvonchi', tier: 'oson', topic: 'Kod yozish',
    excerpt: 'Ikki soat nuqta-vergulni izlab topolmadim, oxiri ukam ekranga qarab "mana shu qator-ku" deb kuldi.',
    source: 'human',
    cues: [
      { id: 'c1', label: 'Simmetrik roʻyxat ("1..., 2..., 3...")', matches: false },
      { id: 'c2', label: 'Oila aʼzosi bilan bogʻliq kulgili voqea', matches: true },
    ],
    explanation: 'Aniq dialog va dasturchi kundalik xatosi.',
    parMistakes: 0,
    hints: ['Uka va ekranga qarash tafsiloti bor.', 'Tabiiy suhbat ohangi.', 'Inson yozuvi.'],
  },
  {
    id: '5', order: 5, title: 'Boʻsh maqtov', tier: 'orta', topic: 'Kitob taqrizi',
    excerpt: 'Ushbu asar oʻquvchilarda chuqur taassurot qoldirib, ularning dunyoqarashini boyitishga xizmat qiluvchi muhim manbadir.',
    source: 'ai',
    cues: [
      { id: 'c1', label: 'Kitob nomi va voqeasi yoʻq umumiy maqtov', matches: true },
      { id: 'c2', label: 'Muayyan bob yoki qahramon muhokamasi', matches: false },
    ],
    explanation: 'Bu gapni istalgan kitobga qoʻyib qoʻyish mumkin — hech qanday aniq mazmun yoʻq.',
    parMistakes: 0,
    hints: ['Matnda birorta qahramon yoki voqea tilga olinganmi?', 'Hamma narsaga mos tushadigan umumiy maqtov — andoza.', 'AI andozasi.'],
  },
  {
    id: '6', order: 6, title: 'Velosiped taʼmiri', tier: 'orta', topic: 'Ustaxona',
    excerpt: 'Zanjir tishli gʻildirakka qisilib qolganida, barmoqlarim qora moy boʻlib ketdi — lekin oxiri oʻzim toʻgʻriladim.',
    source: 'human',
    cues: [
      { id: 'c1', label: 'Umumiy shior ("Har doim harakat qiling!")', matches: false },
      { id: 'c2', label: 'Aniq jismoniy tafsilot (qora moy, zanjir)', matches: true },
    ],
    explanation: 'Qoʻlga tekkan moy va mexanik muammo aniq tasvirlangan.',
    parMistakes: 0,
    hints: ['Aniq mexanik tafsilot bor.', 'Umumiy shior emas.', 'Inson yozuvi.'],
  },
  {
    id: '7', order: 7, title: 'Takrorlanuvchi qolip', tier: 'orta', topic: 'Internet',
    excerpt: 'Internetning asosiy afzalligi tezlikda. Shuningdek, internet bilim olishda yordam beradi. Bundan tashqari, internet muloqotni osonlashtiradi.',
    source: 'ai',
    cues: [
      { id: 'c1', label: 'Bir xil bogʻlovchilar zanjiri ("Shuningdek... Bundan tashqari...")', matches: true },
      { id: 'c2', label: 'Shaxsiy tajriba yoki misol', matches: false },
    ],
    explanation: 'Har bir gap bir xil sintaktik qolipda tuzilgan.',
    parMistakes: 0,
    hints: ['Gap boshlaridagi "Shuningdek", "Bundan tashqari" qolipiga qarang.', 'Uch gap ham bir xil uzunlik va tuzilishda.', 'AI andozasi.'],
  },
  {
    id: '8', order: 8, title: 'Oʻzbekcha ibora va ohang', tier: 'orta', topic: 'Qishloq tongi',
    excerpt: 'Tongda ariq boʻyidagi tol tagida sovuq suv ichib turganimizda, qoʻshnimizning xoʻrozi yana hammamizni uygʻotib yubordi.',
    source: 'human',
    cues: [
      { id: 'c1', label: 'Rasmiy hisobot tili', matches: false },
      { id: 'c2', label: 'Mahalliy muhit va tabiiy ritm', matches: true },
    ],
    explanation: 'Jonli tasvir va mahalliy muhit tafsilotlari.',
    parMistakes: 0,
    hints: ['Ariq boʻyi va tol tagi aniq tasvirlangan.', 'Tabiiy ohang.', 'Inson yozuvi.'],
  },
  {
    id: '9', order: 9, title: 'Sunʼiy muvozanat', tier: 'qiyin', topic: 'Oʻyinlar',
    excerpt: 'Bir tomondan video oʻyinlar diqqatni jamlashga yordam beradi. Boshqa tomondan esa koʻp vaqt sarflash zarar boʻlishi mumkin. Har narsada meʼyor muhim.',
    source: 'ai',
    cues: [
      { id: 'c1', label: '"Bir tomondan / Boshqa tomondan" muvozanat qolipi', matches: true },
      { id: 'c2', label: 'Aniq bir oʻyin nomi va tahlili', matches: false },
    ],
    explanation: 'Neytral ensiklopedik muvozanat va umumiy yakun — til modelining odatiy uslubi.',
    parMistakes: 0,
    hints: ['"Bir tomondan... Boshqa tomondan... meʼyor muhim" qolipini koʻring.', 'Birorta aniq oʻyin misoli yoʻq.', 'AI andozasi.'],
  },
  {
    id: '10', order: 10, title: 'Loyiha himoyasi oldidan', tier: 'qiyin', topic: 'Taqdimot',
    excerpt: 'Sahnaga chiqishimdan besh daqiqa oldin slayddagi jadval kesilib qolganini koʻrdim va shoshib shriftni 14 ga tushirdim.',
    source: 'human',
    cues: [
      { id: 'c1', label: 'Umumiy maslahatlar roʻyxati', matches: false },
      { id: 'c2', label: 'Aniq son (5 daqiqa, 14 shrift) va muammo yechimi', matches: true },
    ],
    explanation: 'Real muammo va tezkor qaror aniq raqamlar bilan berilgan.',
    parMistakes: 0,
    hints: ['Aniq vaziyat: jadval kesilishi va 14 shrift.', 'Insonning real tajribasi.', 'Inson yozuvi.'],
  },
];

export function getAiHumanLevels(isoDate: string): AiHumanLevel[] {
  return [
    ...HANDCRAFTED_AI_HUMAN_LEVELS,
    generateSeededAiHumanLevel('aihuman-proc-11', 11),
    generateSeededAiHumanLevel(`${getDailySeed(isoDate)}-aihuman`, 12),
  ];
}
