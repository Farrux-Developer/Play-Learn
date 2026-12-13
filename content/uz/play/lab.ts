import type { PlayWords } from "@/lib/play/module";

const lab: PlayWords = {
  title: "Dvigatel sinovi",
  lead: "3D oʻyinlar dvigateli sinaladigan ikki maydon: yurish, sakrash, kamera, qutilar fizikasi, sozlamalar va pauza.",
  levels: {
    platforms: {
      title: "Platformalar",
      goal: "Bayroqqa yetib boring: zinalardan, jarliklar ustidan va harakatlanuvchi platformada.",
      success:
        "Bayroqqa yetdingiz. Qahramon past zinalarga oʻzi chiqadi, tugmani qancha uzoq bosib tursangiz, shuncha baland sakraydi.",
      tutorial: {
        move: {
          keys: "Yuring: {move} tugmalari.",
          touch: "Yuring: ekranning chap tomonida barmoqni suring.",
        },
        look: {
          keys: "Atrofga qarang: sichqoncha tugmasini bosib torting yoki {look} tugmalarini bosing.",
          touch: "Atrofga qarang: ekranning oʻng tomonida barmoqni suring.",
        },
        jump: {
          keys: "Jarlik ustidan sakrang: probel. Uzoqroq bossangiz, balandroq sakraysiz.",
          touch: "Jarlik ustidan sakrang: oʻngdagi tugma. Uzoqroq bossangiz, balandroq sakraysiz.",
        },
        ride: {
          keys: "Platformani kuting va ustiga chiqing: u sizni olib oʻtadi.",
          touch: "Platformani kuting va ustiga chiqing: u sizni olib oʻtadi.",
        },
        goal: {
          keys: "Taxta boʻylab bayroqqa koʻtariling.",
          touch: "Taxta boʻylab bayroqqa koʻtariling.",
        },
      },
    },
    crates: {
      title: "Qutilar",
      goal: "Qutini plitaga suring: darvoza tushadi va bayroqqa yoʻl ochiladi.",
      success:
        "Quti plitani bosdi, darvoza ochildi. Tez qutilar devordan oʻtib ketmaydi, tinchiganlari esa uxlab, protsessorni band qilmaydi.",
      tutorial: {
        push: {
          keys: "Qutini strelka ostidagi plitaga suring: shunchaki unga qarab yuring.",
          touch: "Qutini strelka ostidagi plitaga suring: shunchaki unga qarab yuring.",
        },
        gate: {
          keys: "Darvoza ochiq. Bayroqqa boring.",
          touch: "Darvoza ochiq. Bayroqqa boring.",
        },
      },
    },
  },
};

export default lab;
