import { computed } from '@preact/signals';
import { progress, type Locale } from '@/engine/store';
import { EN } from './en';
import { RU } from './ru';
import { UZ, type UiMessages } from './uz';

export type { Locale, UiMessages };

const DICTS: Record<Locale, UiMessages> = {
  uz: UZ,
  ru: RU,
  en: EN,
};

export const currentMessages = computed<UiMessages>(() => DICTS[progress.value.settings.locale] ?? UZ);

let cyrillicLoaded = false;
let dyslexiaLoaded = false;

export async function ensureLocaleAssets(locale: Locale): Promise<void> {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
  }
  if (locale === 'ru' && !cyrillicLoaded) {
    cyrillicLoaded = true;
    await import('@fontsource-variable/onest/index.css').catch(() => {
      // Fallback safely to system Cyrillic sans if font chunk fails
    });
  }
}

export async function ensureDyslexiaFont(enabled: boolean): Promise<void> {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.dyslexia = enabled ? 'on' : 'off';
  }
  if (enabled && !dyslexiaLoaded) {
    dyslexiaLoaded = true;
    await import('@fontsource-variable/lexend/index.css').catch(() => {
      // Fallback cleanly
    });
  }
}

export const STAGE_TRANSLATIONS: Record<
  Locale,
  Record<string, { title: string; subtitle: string; outcomes: string[] }>
> = {
  uz: {},
  ru: {
    samarqand: {
      title: 'Мир компьютера и цифровая безопасность',
      subtitle: 'Устройство ПК, ОС и железо, файлы, клавиатура, интернет, пароли, фишинг и цифровая этика.',
      outcomes: [
        'Различать устройства ввода, обработки, памяти и вывода',
        'Наводить порядок в файлах, папках и путях',
        'Понимать, как данные кодируются битами 0 и 1',
        'Отличать фишинг и опасные ссылки',
        'Собирать надёжный уникальный пароль локально в браузере',
      ],
    },
    buxoro: {
      title: 'Алгоритмическое мышление',
      subtitle: 'Последовательность, циклы, ветвления, функции (без кода), декомпозиция и отладка как ремесло.',
      outcomes: [
        'Составлять точный пошаговый алгоритм без двусмысленности',
        'Заменять повторяющиеся шаги циклами',
        'Использовать условия и датчики для обхода препятствий',
        'Делить сложную задачу на понятные подпрограммы',
        'Находить и исправлять логические сбои на сетке',
      ],
    },
  },
  en: {
    samarqand: {
      title: 'Computers & Digital Safety',
      subtitle: 'Hardware vs software, files & paths, keyboard, internet basics, passwords, phishing, and digital ethics.',
      outcomes: [
        'Distinguish input, processing, memory, and output parts',
        'Organize files, folders, and relative/absolute paths',
        'Understand how binary 0s and 1s encode data',
        'Spot phishing attempts and unsafe links',
        'Build a strong local passphrase offline',
      ],
    },
    buxoro: {
      title: 'Algorithmic Thinking',
      subtitle: 'Sequences, loops, conditionals, visual functions, decomposition, patterns, and debugging.',
      outcomes: [
        'Write unambiguous step-by-step instructions',
        'Replace repetition with structured loops',
        'Use sensor conditions to navigate obstacles',
        'Decompose larger puzzles into reusable blocks',
        'Trace and fix bugs systematically',
      ],
    },
  },
};
