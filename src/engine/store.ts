import { computed, signal } from '@preact/signals';

export const STORAGE_KEY_V2 = 'ol.v2';
export const XP_PER_LEVEL = 120;

export interface LessonProgress {
  completed: boolean;
  masteryScore: number;
  attempts: number;
  lastPracticedDate: string;
}

export interface GameLevelRecord {
  stars: 1 | 2 | 3;
  bestSteps: number;
  bestMs: number;
}

export interface ReviewItem {
  lessonId: string;
  dueDate: string;
  intervalDays: number;
}

export interface ProgressV2 {
  version: 2;
  onboarded: boolean;
  profile: {
    name: string;
  };
  xp: number;
  streak: {
    count: number;
    lastActiveDate: string;
    freezeUsedWeek: string;
  };
  daily: {
    date: string;
    lessonsDone: number;
    dailyChallengeDate: string;
    dailyChallengesSolved: number;
  };
  stats: {
    stepperSteps: number;
    correctPredicts: number;
    reviewsDone: number;
  };
  lessons: Record<string, LessonProgress>;
  games: Record<string, Record<string, GameLevelRecord>>;
  bosses?: Record<string, boolean>;
  badges: string[];
  reviewQueue: ReviewItem[];
  settings: {
    sound: boolean;
    reduceMotion: boolean;
    liteMode: boolean;
  };
}

export function getIsoDate(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function getIsoWeek(d = new Date()): string {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function addDays(isoDate: string, days: number): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(`${fromIso}T00:00:00Z`);
  const b = Date.parse(`${toIso}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 999;
  return Math.round((b - a) / 86400000);
}

export function createInitialProgress(today = getIsoDate()): ProgressV2 {
  return {
    version: 2,
    onboarded: false,
    profile: { name: '' },
    xp: 0,
    streak: {
      count: 0,
      lastActiveDate: '',
      freezeUsedWeek: '',
    },
    daily: {
      date: today,
      lessonsDone: 0,
      dailyChallengeDate: '',
      dailyChallengesSolved: 0,
    },
    stats: {
      stepperSteps: 0,
      correctPredicts: 0,
      reviewsDone: 0,
    },
    lessons: {},
    games: {},
    bosses: {},
    badges: [],
    reviewQueue: [],
    settings: {
      sound: false,
      reduceMotion: false,
      liteMode: false,
    },
  };
}

export function computeLevel(xp: number): { level: number; currentXp: number; nextTarget: number; pct: number } {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const currentXp = safeXp % XP_PER_LEVEL;
  const pct = Math.min(100, Math.round((currentXp / XP_PER_LEVEL) * 100));
  return { level, currentXp, nextTarget: XP_PER_LEVEL, pct };
}

export function evaluateBadges(state: ProgressV2): string[] {
  const earned = new Set(state.badges);
  const completedLessons = Object.entries(state.lessons).filter(([, l]) => l.completed).map(([id]) => id);
  const robotSolved = Object.keys(state.games['robot-labirint'] ?? {}).length;
  const siklSolved = Object.keys(state.games['sikl-konveyeri'] ?? {}).length;
  let totalStars = 0;
  let hasThreeStars = false;
  for (const g of Object.values(state.games)) {
    for (const lvl of Object.values(g)) {
      totalStars += lvl.stars;
      if (lvl.stars === 3) hasThreeStars = true;
    }
  }
  const { level } = computeLevel(state.xp);

  if (state.onboarded) earned.add('birinchi-qadam');
  if (totalStars >= 1) earned.add('ilk-yulduz');
  if (hasThreeStars) earned.add('uch-yulduz');
  if (completedLessons.length >= 1) earned.add('ilk-dars');
  if (state.stats.correctPredicts >= 3) earned.add('taxmin-ustasi');
  if (state.stats.stepperSteps >= 20) earned.add('qadam-izlovchi');
  if (state.streak.count >= 3) earned.add('seriya-3');
  if (state.streak.count >= 7) earned.add('seriya-7');
  if (state.daily.dailyChallengesSolved >= 1) earned.add('kunlik-sinov-1');
  if (state.daily.dailyChallengesSolved >= 5) earned.add('kunlik-sinov-5');
  if (completedLessons.some((id) => id.startsWith('qarshi-'))) earned.add('qarshi-start');
  if (completedLessons.filter((id) => id.startsWith('qarshi-')).length >= 8) earned.add('qarshi-usta');
  if (completedLessons.some((id) => id.startsWith('termiz-'))) earned.add('termiz-start');
  if (completedLessons.filter((id) => id.startsWith('termiz-')).length >= 9) earned.add('termiz-usta');
  if (robotSolved >= 5) earned.add('robot-5');
  if (robotSolved >= 12) earned.add('robot-12');
  if (siklSolved >= 5) earned.add('sikl-5');
  if (siklSolved >= 12) earned.add('sikl-12');
  if (state.xp >= 100) earned.add('xp-100');
  if (state.xp >= 300) earned.add('xp-300');
  if (state.xp >= 600) earned.add('xp-600');
  if (level >= 3) earned.add('daraja-3');
  if (totalStars >= 15) earned.add('yulduz-15');
  if (totalStars >= 30) earned.add('yulduz-30');
  if (state.stats.reviewsDone >= 1) earned.add('takrorlash-1');

  const playedGameCount = Object.values(state.games).filter((g) => Object.keys(g).length > 0).length;
  if (playedGameCount >= 8) earned.add('oyin-8');
  if (playedGameCount >= 16) earned.add('oyin-16');

  if (Object.values(state.bosses ?? {}).some(Boolean)) earned.add('boss-ustasi');

  const stationTargets: Array<[string, number]> = [
    ['samarqand', 8],
    ['buxoro', 8],
    ['xiva', 8],
    ['nukus', 8],
    ['navoiy', 9],
    ['qarshi', 8],
    ['termiz', 9],
    ['jizzax', 9],
    ['guliston', 9],
    ['andijon', 8],
    ['fargona', 8],
    ['toshkent', 9],
  ];
  const completedStations = stationTargets.filter(
    ([tid, target]) => completedLessons.filter((id) => id.startsWith(`${tid}-`)).length >= target
  ).length;
  if (completedStations >= 4) earned.add('bekat-4');
  if (completedStations >= 8) earned.add('bekat-8');
  if (completedStations >= 12) earned.add('barcha-bekatlar');

  return Array.from(earned);
}

export function migrateProgress(raw: unknown, today = getIsoDate()): ProgressV2 {
  const base = createInitialProgress(today);
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Record<string, unknown>;

  // Migrate legacy v1 or malformed payloads cleanly without keeping obsolete fields
  const merged: ProgressV2 = {
    version: 2,
    onboarded: typeof obj.onboarded === 'boolean' ? obj.onboarded : Number(obj.xp ?? 0) > 0,
    profile: {
      name:
        obj.profile && typeof obj.profile === 'object' && typeof (obj.profile as Record<string, unknown>).name === 'string'
          ? String((obj.profile as Record<string, unknown>).name).slice(0, 40)
          : '',
    },
    xp: typeof obj.xp === 'number' && Number.isFinite(obj.xp) && obj.xp >= 0 ? Math.floor(obj.xp) : 0,
    streak: {
      count:
        obj.streak && typeof obj.streak === 'object' && typeof (obj.streak as Record<string, unknown>).count === 'number'
          ? Math.max(0, Math.floor(Number((obj.streak as Record<string, unknown>).count)))
          : 0,
      lastActiveDate:
        obj.streak && typeof obj.streak === 'object' && typeof (obj.streak as Record<string, unknown>).lastActiveDate === 'string'
          ? String((obj.streak as Record<string, unknown>).lastActiveDate)
          : '',
      freezeUsedWeek:
        obj.streak && typeof obj.streak === 'object' && typeof (obj.streak as Record<string, unknown>).freezeUsedWeek === 'string'
          ? String((obj.streak as Record<string, unknown>).freezeUsedWeek)
          : '',
    },
    daily:
      obj.daily && typeof obj.daily === 'object'
        ? {
            date:
              typeof (obj.daily as Record<string, unknown>).date === 'string'
                ? String((obj.daily as Record<string, unknown>).date)
                : today,
            lessonsDone: Number((obj.daily as Record<string, unknown>).lessonsDone ?? 0) || 0,
            dailyChallengeDate:
              typeof (obj.daily as Record<string, unknown>).dailyChallengeDate === 'string'
                ? String((obj.daily as Record<string, unknown>).dailyChallengeDate)
                : '',
            dailyChallengesSolved: Number((obj.daily as Record<string, unknown>).dailyChallengesSolved ?? 0) || 0,
          }
        : base.daily,
    stats:
      obj.stats && typeof obj.stats === 'object'
        ? {
            stepperSteps: Number((obj.stats as Record<string, unknown>).stepperSteps ?? 0) || 0,
            correctPredicts: Number((obj.stats as Record<string, unknown>).correctPredicts ?? 0) || 0,
            reviewsDone: Number((obj.stats as Record<string, unknown>).reviewsDone ?? 0) || 0,
          }
        : base.stats,
    lessons:
      obj.lessons && typeof obj.lessons === 'object' && !Array.isArray(obj.lessons)
        ? (obj.lessons as Record<string, LessonProgress>)
        : {},
    games:
      obj.games && typeof obj.games === 'object' && !Array.isArray(obj.games)
        ? (obj.games as Record<string, Record<string, GameLevelRecord>>)
        : {},
    bosses:
      obj.bosses && typeof obj.bosses === 'object' && !Array.isArray(obj.bosses)
        ? (obj.bosses as Record<string, boolean>)
        : {},
    badges: Array.isArray(obj.badges) ? obj.badges.filter((b): b is string => typeof b === 'string') : [],
    reviewQueue: Array.isArray(obj.reviewQueue) ? (obj.reviewQueue as ReviewItem[]) : [],
    settings:
      obj.settings && typeof obj.settings === 'object'
        ? {
            sound: Boolean((obj.settings as Record<string, unknown>).sound),
            reduceMotion: Boolean((obj.settings as Record<string, unknown>).reduceMotion),
            liteMode: Boolean((obj.settings as Record<string, unknown>).liteMode),
          }
        : base.settings,
  };

  if (merged.daily.date !== today) {
    merged.daily.date = today;
    merged.daily.lessonsDone = 0;
  }

  merged.badges = evaluateBadges(merged);
  return merged;
}

export function touchActivityDate(state: ProgressV2, today = getIsoDate()): ProgressV2 {
  const next = {
    ...state,
    streak: { ...state.streak },
    daily: state.daily.date === today ? { ...state.daily } : { ...state.daily, date: today, lessonsDone: 0 },
  };
  const last = next.streak.lastActiveDate;
  if (!last) {
    next.streak.count = 1;
    next.streak.lastActiveDate = today;
    return next;
  }
  const diff = daysBetween(last, today);
  if (diff <= 0) return next;
  if (diff === 1) {
    next.streak.count += 1;
    next.streak.lastActiveDate = today;
    return next;
  }
  // Gentle weekly freeze: if gap is exactly 2 days and freeze wasn't used this week, keep streak!
  const currentWeek = getIsoWeek(new Date(`${today}T00:00:00Z`));
  if (diff === 2 && next.streak.freezeUsedWeek !== currentWeek) {
    next.streak.freezeUsedWeek = currentWeek;
    next.streak.count += 1;
    next.streak.lastActiveDate = today;
    return next;
  }
  next.streak.count = 1;
  next.streak.lastActiveDate = today;
  return next;
}

export function loadProgressFromStorage(): ProgressV2 {
  const today = getIsoDate();
  if (typeof window === 'undefined') return createInitialProgress(today);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_V2);
    if (raw) {
      return migrateProgress(JSON.parse(raw), today);
    }
    const legacy = window.localStorage.getItem('oyna_progress_v1');
    if (legacy) {
      return migrateProgress(JSON.parse(legacy), today);
    }
  } catch {
    // Ignore storage read errors in private browsing or full quota
  }
  return createInitialProgress(today);
}

export function saveProgressToStorage(state: ProgressV2): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_V2, JSON.stringify(state));
  } catch {
    // Ignore quota or privacy mode errors cleanly
  }
}

// --- Reactive Preact Signal Store ---

export const progress = signal<ProgressV2>(loadProgressFromStorage());

export const levelInfo = computed(() => computeLevel(progress.value.xp));
export const totalStars = computed(() => {
  let sum = 0;
  for (const g of Object.values(progress.value.games)) {
    for (const r of Object.values(g)) sum += r.stars;
  }
  return sum;
});

function commit(updater: (prev: ProgressV2) => ProgressV2): void {
  const nextRaw = updater(progress.value);
  const next: ProgressV2 = { ...nextRaw, badges: evaluateBadges(nextRaw) };
  progress.value = next;
  saveProgressToStorage(next);
}

export function completeOnboarding(name = ''): void {
  commit((prev) => ({
    ...prev,
    onboarded: true,
    profile: { name: name.trim().slice(0, 40) },
  }));
}

export function recordStepperStep(): void {
  commit((prev) => ({
    ...prev,
    stats: { ...prev.stats, stepperSteps: prev.stats.stepperSteps + 1 },
  }));
}

export function recordPredictCorrect(): void {
  commit((prev) => ({
    ...prev,
    stats: { ...prev.stats, correctPredicts: prev.stats.correctPredicts + 1 },
  }));
}

export function recordLessonResult(lessonId: string, scorePct: number, today = getIsoDate()): { mastered: boolean; xpAwarded: number } {
  const mastered = scorePct >= 80;
  let xpAwarded = 0;
  commit((prev) => {
    const existing = prev.lessons[lessonId];
    const firstTimeMaster = mastered && !existing?.completed;
    xpAwarded = firstTimeMaster ? 25 : mastered ? 10 : 5;
    const withStreak = touchActivityDate(prev, today);
    const updatedDaily = mastered
      ? { ...withStreak.daily, lessonsDone: withStreak.daily.lessonsDone + 1 }
      : withStreak.daily;

    const existingReview = prev.reviewQueue.find((r) => r.lessonId === lessonId);
    let nextQueue = prev.reviewQueue.filter((r) => r.lessonId !== lessonId);
    if (mastered) {
      const nextInterval = existingReview ? Math.min(14, existingReview.intervalDays * 2) : 1;
      nextQueue = [...nextQueue, { lessonId, dueDate: addDays(today, nextInterval), intervalDays: nextInterval }];
    }

    const wasReviewDue = Boolean(existingReview && existingReview.dueDate <= today && mastered);

    return {
      ...withStreak,
      xp: withStreak.xp + xpAwarded,
      daily: updatedDaily,
      stats: {
        ...withStreak.stats,
        reviewsDone: withStreak.stats.reviewsDone + (wasReviewDue ? 1 : 0),
      },
      lessons: {
        ...withStreak.lessons,
        [lessonId]: {
          completed: Boolean(existing?.completed) || mastered,
          masteryScore: Math.max(existing?.masteryScore ?? 0, scorePct),
          attempts: (existing?.attempts ?? 0) + 1,
          lastPracticedDate: today,
        },
      },
      reviewQueue: nextQueue,
    };
  });
  return { mastered, xpAwarded };
}

export function recordGameResult(
  gameId: string,
  levelId: string,
  stars: 1 | 2 | 3,
  steps: number,
  elapsedMs: number,
  options?: { isDailyChallenge?: boolean; today?: string }
): { xpAwarded: number } {
  const today = options?.today ?? getIsoDate();
  let xpAwarded = 0;
  commit((prev) => {
    const prevGame = prev.games[gameId] ?? {};
    const prevLevel = prevGame[levelId];
    const extraStars = prevLevel ? Math.max(0, stars - prevLevel.stars) : stars;
    xpAwarded = prevLevel ? extraStars * 10 + 5 : stars * 15 + 10;
    const withStreak = touchActivityDate(prev, today);
    const dailyChallengeDoneToday = options?.isDailyChallenge && withStreak.daily.dailyChallengeDate !== today;

    return {
      ...withStreak,
      xp: withStreak.xp + xpAwarded + (dailyChallengeDoneToday ? 20 : 0),
      daily: dailyChallengeDoneToday
        ? {
            ...withStreak.daily,
            dailyChallengeDate: today,
            dailyChallengesSolved: withStreak.daily.dailyChallengesSolved + 1,
          }
        : withStreak.daily,
      games: {
        ...withStreak.games,
        [gameId]: {
          ...prevGame,
          [levelId]: {
            stars: prevLevel ? (Math.max(prevLevel.stars, stars) as 1 | 2 | 3) : stars,
            bestSteps: prevLevel ? Math.min(prevLevel.bestSteps, steps) : steps,
            bestMs: prevLevel ? Math.min(prevLevel.bestMs, elapsedMs) : elapsedMs,
          },
        },
      },
    };
  });
  return { xpAwarded };
}

export function updateSettings(patch: Partial<ProgressV2['settings']>): void {
  commit((prev) => ({
    ...prev,
    settings: { ...prev.settings, ...patch },
  }));
}

export function updateProfileName(name: string): void {
  commit((prev) => ({
    ...prev,
    profile: { name: name.trim().slice(0, 40) },
  }));
}

export function exportProgressJson(): string {
  commit((prev) => ({
    ...prev,
    badges: Array.from(new Set([...prev.badges, 'zaxira-saqlandi'])),
  }));
  return JSON.stringify(progress.value, null, 2);
}

export function importProgressJson(rawText: string): { ok: boolean; error?: string } {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Fayl formati notoʻgʻri.' };
    }
    const migrated = migrateProgress(parsed);
    progress.value = migrated;
    saveProgressToStorage(migrated);
    return { ok: true };
  } catch {
    return { ok: false, error: 'JSON faylni oʻqib boʻlmadi.' };
  }
}

export function resetProgress(keepOnboarded = true): void {
  const fresh = createInitialProgress();
  fresh.onboarded = keepOnboarded;
  progress.value = fresh;
  saveProgressToStorage(fresh);
}

export function recordStationBossPass(trackId: string, today = getIsoDate()): { xpAwarded: number } {
  let xpAwarded = 0;
  commit((prev) => {
    const already = Boolean(prev.bosses?.[trackId]);
    xpAwarded = already ? 0 : 30;
    const withStreak = touchActivityDate(prev, today);
    return {
      ...withStreak,
      xp: withStreak.xp + xpAwarded,
      bosses: {
        ...(withStreak.bosses ?? {}),
        [trackId]: true,
      },
    };
  });
  return { xpAwarded };
}

export function devMutate(mutator: (prev: ProgressV2) => ProgressV2): void {
  commit(mutator);
}
