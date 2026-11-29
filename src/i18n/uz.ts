export interface UiMessages {
  brand: string;
  tagline: string;
  offlinePromise: string;
  promises: readonly string[];
  nav: {
    home: string;
    yol: string;
    games: string;
    projects: string;
    teacher: string;
    glossary: string;
    profile: string;
    search: string;
  };
  firstRun: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    startCta: string;
    placementCta: string;
    skipNote: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroTryTitle: string;
    heroCta: string;
    placementBtn: string;
    progressSummary: string;
    continueEyebrow: string;
    continueBtn: string;
    reviewTitle: string;
    reviewEmpty: string;
    reviewStart: string;
    roadmapTitle: string;
    roadmapLink: string;
    recommendedGames: string;
    allGamesLink: string;
  };
  yol: {
    title: string;
    subtitle: string;
    openStatus: string;
    mapReadyStatus: string;
    lessonsUnit: string;
    gamesUnit: string;
    doneLabel: string;
    backToMap: string;
    placementBtn: string;
    checkpointLabel: string;
    projectLabel: string;
    certLabel: string;
    certLocked: string;
    lockReason: string;
    outcomesHeading: string;
  };
  skills: {
    boshlanmagan: string;
    mashq: string;
    ozlashtirildi: string;
    ruleHint: string;
  };
  lesson: {
    exit: string;
    stepLabel: string;
    goalHeading: string;
    whyHeading: string;
    hintBtn: string;
    nextHintBtn: string;
    showSolutionBtn: string;
    checkBtn: string;
    runBtn: string;
    nextBtn: string;
    prevBtn: string;
    finishBtn: string;
    wrongGentle: string;
    okNotice: string;
    masteredTitle: string;
    masteredSub: string;
    stepTypes: {
      maqsad: string;
      hikoya: string;
      namuna: string;
      taxmin: string;
      tartibla: string;
      yoz: string;
      xato: string;
      xulosa: string;
    };
  };
  stepper: {
    title: string;
    stepBtn: string;
    backBtn: string;
    runBtn: string;
    pauseBtn: string;
    resetBtn: string;
    varsTitle: string;
    outTitle: string;
    emptyVars: string;
    emptyOut: string;
    halted: string;
  };
  game: {
    allStations: string;
    playBtn: string;
    puzzleUnit: string;
    worldLabel: string;
    undo: string;
    restart: string;
    hint: string;
    pause: string;
    resume: string;
    winTitle: string;
    nextLevel: string;
    replay: string;
    backToCatalog: string;
    tierLabels: {
      oson: string;
      orta: string;
      qiyin: string;
    };
  };
  projects: {
    title: string;
    subtitle: string;
    empty: string;
    downloadBtn: string;
    openStageBtn: string;
  };
  teacher: {
    title: string;
    subtitle: string;
    printBtn: string;
    certBtn: string;
    stageSelect: string;
  };
  profile: {
    title: string;
    badgesTitle: string;
    settingsTitle: string;
    themeLabel: string;
    themeSystem: string;
    themeLight: string;
    themeDark: string;
    langLabel: string;
    dyslexiaLabel: string;
    soundLabel: string;
    motionLabel: string;
    liteLabel: string;
    backupTitle: string;
    exportBtn: string;
    importBtn: string;
    resetBtn: string;
    resetConfirm: string;
    resetYes: string;
    resetNo: string;
    offlineTitle: string;
    offlineReady: string;
    offlineCacheBtn: string;
  };
  errors: {
    notFoundTitle: string;
    notFoundBody: string;
    backHome: string;
  };
}

export const UZ: UiMessages = {
  brand: 'Oʻyna va oʻrgan',
  tagline: 'Noldan IT ustasigacha: avval taxmin qil, keyin oʻyna va kod yoz',
  offlinePromise: 'Birinchi yuklashdan keyin internetsiz ishlaydi',
  promises: [
    'Roʻyxatdan oʻtishsiz va reklamasiz',
    'Ballarsiz — faqat haqiqiy koʻnikma',
    'Birinchi yuklashdan keyin internetsiz ishlaydi',
  ],
  nav: {
    home: 'Bosh sahifa',
    yol: 'Yoʻl',
    games: 'Oʻyinlar',
    projects: 'Loyihalarim',
    teacher: 'Oʻqituvchi uchun',
    glossary: 'Lugʻat',
    profile: 'Men',
    search: 'Qidirish',
  },
  firstRun: {
    title: 'Oʻyna va oʻrgan — noldan IT ustasigacha',
    subtitle:
      '10 yoshdan boshlab yangi boshlovchilar uchun: 10 ta Ipak yoʻli bosqichi, Robot labirinti va haqiqiy Python mashqlari.',
    nameLabel: 'Ismingiz (ixtiyoriy, sertifikat uchun)',
    namePlaceholder: 'Masalan, Jasur',
    startCta: 'Boshlash',
    placementCta: 'Boshlash nuqtasi (bilimingizni tekshiring)',
    skipNote: '10 soniyada birinchi oʻyin maydoniga kirasiz',
  },
  home: {
    heroEyebrow: '10 ta Ipak yoʻli bosqichi · Ballarsiz oʻrganish',
    heroTitle: 'Ilk buyrugʻingni hoziroq ishga tushir',
    heroSubtitle:
      'Hech qanday raqamli baho, jarima yoki taymersiz: robotni bayroqqacha yetkaz, keyin esa haqiqiy Python va veb-dasturlashga oʻt.',
    heroTryTitle: 'Robot labirinti — 1-dunyo, 1-topshiriq',
    heroCta: 'Barcha mashqlarni ochish',
    placementBtn: 'Boshlash nuqtasi',
    progressSummary: 'dars bajarildi',
    continueEyebrow: 'Davom etish',
    continueBtn: 'Boshlash',
    reviewTitle: 'Takrorlash',
    reviewEmpty: 'Bugun takrorlash navbati boʻsh — yangi bosqichga oʻtishingiz mumkin.',
    reviewStart: 'Takrorlashni boshlash',
    roadmapTitle: '10 ta bosqich xaritasi',
    roadmapLink: 'Toʻliq xarita',
    recommendedGames: 'Amaliy oʻyinlar',
    allGamesLink: 'Barcha oʻyinlar',
  },
  yol: {
    title: 'Ipak yoʻli — 10 ta bosqich',
    subtitle: 'Samarqanddan Toshkentgacha: ballar emas, amaliy koʻnikmalar sizni oldinga olib boradi.',
    openStatus: 'Toʻliq darslar',
    mapReadyStatus: 'Xarita + sinov darslari',
    lessonsUnit: 'ta dars',
    gamesUnit: 'ta oʻyin',
    doneLabel: 'Bajarildi',
    backToMap: 'Xaritaga qaytish',
    placementBtn: 'Boshlash nuqtasi',
    checkpointLabel: 'Bosqich tekshiruvi',
    projectLabel: 'Amaliy loyiha',
    certLabel: 'Sertifikatni chop etish / yuklab olish',
    certLocked: 'Sertifikat uchun ushbu bosqich darslarini tugating.',
    lockReason: 'Oldingi darsni yakunlang',
    outcomesHeading: 'Bu bosqichdan keyin siz … qila olasiz',
  },
  skills: {
    boshlanmagan: 'Boshlanmagan',
    mashq: 'Mashq qilinmoqda',
    ozlashtirildi: 'Oʻzlashtirildi',
    ruleHint: 'Oʻzlashtirildi holati uchun koʻnikma yordamsiz 2 ta vazifada koʻrsatiladi va ≥ 2 kundan soʻng Takrorlashda tasdiqlanadi.',
  },
  lesson: {
    exit: 'Chiqish',
    stepLabel: 'Qadam',
    goalHeading: 'Maqsad',
    whyHeading: 'Nima uchun?',
    hintBtn: 'Ishora',
    nextHintBtn: 'Keyingi ishora',
    showSolutionBtn: 'Yechimni koʻrish',
    checkBtn: 'Tekshirish',
    runBtn: 'Ishga tushirish',
    nextBtn: 'Keyingi qadam',
    prevBtn: 'Orqaga',
    finishBtn: 'Darsni yakunlash',
    wrongGentle: 'Nimadir mos kelmadi. Xato xabariga qarab qayta urinib koʻring.',
    okNotice: 'Toʻgʻri bajarildi!',
    masteredTitle: 'Dars yakunlandi!',
    masteredSub: 'Koʻnikma mashq roʻyxatiga yozildi va takrorlash jadvaliga qoʻshildi.',
    stepTypes: {
      maqsad: 'Maqsad',
      hikoya: 'Hikoya',
      namuna: 'Namuna',
      taxmin: 'Taxmin qil',
      tartibla: 'Tartibla',
      yoz: 'Yoz',
      xato: 'Xatoni top',
      xulosa: 'Xulosa',
    },
  },
  stepper: {
    title: 'Qadamlab bajar',
    stepBtn: 'Qadam',
    backBtn: 'Orqaga',
    runBtn: 'Ishga tushirish',
    pauseBtn: 'Toʻxtatish',
    resetBtn: 'Qayta',
    varsTitle: 'Xotira qutilari',
    outTitle: 'Natija (chiqish)',
    emptyVars: 'Hali oʻzgaruvchi yaratilmadi',
    emptyOut: 'Chiqish boʻsh',
    halted: 'Bajarilish tugadi',
  },
  game: {
    allStations: 'Barchasi',
    playBtn: 'Boshlash',
    puzzleUnit: 'topshiriq',
    worldLabel: 'Dunyo',
    undo: 'Bekor qilish',
    restart: 'Qayta boshlash',
    hint: 'Ishora',
    pause: 'Pauza',
    resume: 'Davom etish',
    winTitle: 'Topshiriq bajarildi!',
    nextLevel: 'Keyingi topshiriq',
    replay: 'Qayta oʻtish',
    backToCatalog: 'Oʻyinlarga qaytish',
    tierLabels: {
      oson: 'Boshlangʻich',
      orta: 'Asosiy',
      qiyin: 'Chuqurlashgan',
    },
  },
  projects: {
    title: 'Mening loyihalarim',
    subtitle: 'Bosqichlar davomida yozgan va yuklab olishingiz mumkin boʻlgan barcha amaliy loyihalaringiz.',
    empty: 'Hali saqlangan loyiha yoʻq. Birinchi bosqich darsini yakunlang yoki amaliy loyihani oching.',
    downloadBtn: 'Faylni yuklab olish',
    openStageBtn: 'Bosqichga oʻtish',
  },
  teacher: {
    title: 'Oʻqituvchi uchun rejim',
    subtitle: 'Dars rejasi, chop etish varaqalari va ballarsiz oʻquvchi sertifikati (@media print).',
    printBtn: 'Varaqni chop etish / PDF',
    certBtn: 'Sertifikatni chop etish',
    stageSelect: 'Bosqichni tanlang',
  },
  profile: {
    title: 'Profil va sozlamalar',
    badgesTitle: 'Koʻnikma nishonlari',
    settingsTitle: 'Sozlamalar',
    themeLabel: 'Mavzu (yorugʻ / tungi)',
    themeSystem: 'Tizim boʻyicha',
    themeLight: 'Yorugʻ (Sirli oq)',
    themeDark: 'Tungi (Siyoh)',
    langLabel: 'Interfeys tili',
    dyslexiaLabel: 'Disleksiya uchun qulay shrift va oraliq',
    soundLabel: 'Ovoz belgilari (sukut boʻyicha oʻchiq)',
    motionLabel: 'Animatsiyalarni kamaytirish',
    liteLabel: 'Yengil grafika rejimi',
    backupTitle: 'Taraqqiyotni saqlash va tiklash',
    exportBtn: 'JSON faylga yuklash',
    importBtn: 'JSON fayldan tiklash',
    resetBtn: 'Taraqqiyotni oʻchirish',
    resetConfirm: 'Barcha tugatilgan darslar, koʻnikma holatlari va saqlangan loyihalar oʻchiriladi. Tasdiqlaysizmi?',
    resetYes: 'Ha, oʻchirish',
    resetNo: 'Bekor qilish',
    offlineTitle: 'Oflayn tayyorlik',
    offlineReady: 'Oflayn rejim tayyor',
    offlineCacheBtn: 'Oflayn keshni yangilash',
  },
  errors: {
    notFoundTitle: 'Sahifa topilmadi',
    notFoundBody: 'Siz qidirgan manzil mavjud emas yoki koʻchirilgan.',
    backHome: 'Bosh sahifaga qaytish',
  },
};
