import { computed, signal } from '@preact/signals';
import { get as idbGet, set as idbSet } from 'idb-keyval';

export const STORAGE_KEY_V3 = 'ol.v3';
const LEGACY_KEYS = ['ol.v2', 'oyna_progress_v1'];

export type Locale = 'uz' | 'ru' | 'en';
export type ThemePreference = 'system' | 'light' | 'dark';
export type SkillStatus = 'boshlanmagan' | 'mashq' | 'ozlashtirildi';

export interface LessonProgress {
  completed: boolean;
  unassistedCompleted: boolean;
  attempts: number;
  lastPracticedDate: string;
  savedCode?: string;
}

export interface GameLevelRecord {
  solved: boolean;
  unassisted: boolean;
  bestSteps: number;
  bestMs: number;
}

export interface SkillRecord {
  status: SkillStatus;
  unassistedTasks: string[];
  firstDemonstratedDate: string;
  confirmedAtReviewDate?: string;
}

export interface ReviewItem {
  id: string;
  kind: 'lesson' | 'skill';
  skillId: string;
  dueDate: string;
  intervalDays: number;
}

export interface SavedProject {
  id: string;
  stageId: string;
  title: string;
  fileName: string;
  mime: string;
  code: string;
  updatedDate: string;
}

export interface ProgressV3 {
  version: 3;
  onboarded: boolean;
  profile: {
    name: string;
  };
  placementStageOrder: number; // 1 = beginner default, higher unlocked via "Boshlash nuqtasi"
  stats: {
    stepperSteps: number;
    correctPredicts: number;
    reviewsDone: number;
  };
  skills: Record<string, SkillRecord>;
  lessons: Record<string, LessonProgress>;
  games: Record<string, Record<string, GameLevelRecord>>;
  checkpoints: Record<string, boolean>;
  projects: Record<string, SavedProject>;
  badges: string[];
  reviewQueue: ReviewItem[];
  settings: {
    sound: boolean;
    reduceMotion: boolean;
    liteMode: boolean;
    dyslexiaMode: boolean;
    theme: ThemePreference;
    locale: Locale;
  };
}

export function getIsoDate(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(isoDate: string, days: number): string {
  const dt = new Date(`${isoDate}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() + days);
  return dt.toISOString().slice(0, 10);
}

export function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(`${fromIso}T00:00:00Z`);
  const b = Date.parse(`${toIso}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86400000);
}

export function createInitialProgress(): ProgressV3 {
  return {
    version: 3,
    onboarded: false,
    profile: { name: '' },
    placementStageOrder: 1,
    stats: {
      stepperSteps: 0,
      correctPredicts: 0,
      reviewsDone: 0,
    },
    skills: {},
    lessons: {},
    games: {},
    checkpoints: {},
    projects: {},
    badges: [],
    reviewQueue: [],
    settings: {
      sound: false,
      reduceMotion: false,
      liteMode: false,
      dyslexiaMode: false,
      theme: 'system',
      locale: 'uz',
    },
  };
}

export function evaluateBadges(state: ProgressV3): string[] {
  const earned = new Set(state.badges);
  const completedLessons = Object.entries(state.lessons)
    .filter(([, l]) => l.completed)
    .map(([id]) => id);
  const hasUnassisted =
    Object.values(state.lessons).some((l) => l.unassistedCompleted) ||
    Object.values(state.games).some((g) => Object.values(g).some((r) => r.unassisted));
  const robotSolved = Object.keys(state.games['robot-labirint'] ?? {}).length;

  if (state.onboarded) earned.add('birinchi-qadam');
  if (completedLessons.length >= 1) earned.add('ilk-dars');
  if (hasUnassisted) earned.add('mustaqil-yechim');
  if (state.stats.correctPredicts >= 3) earned.add('taxmin-ustasi');
  if (state.stats.stepperSteps >= 20) earned.add('qadam-izlovchi');
  if (Object.values(state.skills).some((s) => s.status === 'ozlashtirildi')) {
    earned.add('takrorlash-tasdiq');
  }
  if (Object.keys(state.projects).length >= 1) earned.add('loyiha-muallifi');
  if (robotSolved >= 5) earned.add('robot-dunyo-1');
  if (robotSolved >= 18) earned.add('robot-usta');

  const playedGameCount = Object.values(state.games).filter((g) => Object.keys(g).length > 0).length;
  if (playedGameCount >= 5) earned.add('oyin-5');
  if (Object.values(state.checkpoints).some(Boolean)) earned.add('tekshiruv-ustasi');

  const stageCounts: Array<[string, number, string]> = [
    ['samarqand', 12, 'bosqich-1'],
    ['buxoro', 12, 'bosqich-2'],
    ['xiva', 12, 'bosqich-3'],
  ];
  for (const [prefix, target, badgeId] of stageCounts) {
    if (completedLessons.filter((id) => id.startsWith(`${prefix}-`)).length >= target) {
      earned.add(badgeId);
    }
  }

  const stageDonePrefixes = [
    'samarqand',
    'buxoro',
    'xiva',
    'shahrisabz',
    'termiz',
    'andijon',
    'namangan',
    'fargona',
    'nukus',
    'toshkent',
  ].filter((p) => completedLessons.some((id) => id.startsWith(`${p}-`)));
  if (stageDonePrefixes.length >= 5) earned.add('bosqich-5');
  if (stageDonePrefixes.length >= 10) earned.add('barcha-bosqichlar');

  return Array.from(earned);
}

/**
 * Pure skill mastery progression rule (R2):
 * - Unassisted demonstration in >= 2 distinct tasks qualifies for spaced review confirmation.
 * - Spaced confirmation >= 2 days after firstDemonstratedDate promotes skill to 'ozlashtirildi'.
 */
export function applySkillDemonstration(
  skills: Record<string, SkillRecord>,
  skillId: string,
  taskId: string,
  unassisted: boolean,
  today: string
): { nextSkills: Record<string, SkillRecord>; scheduleReviewDays: number } {
  const prev: SkillRecord = skills[skillId] ?? {
    status: 'boshlanmagan',
    unassistedTasks: [],
    firstDemonstratedDate: '',
  };

  if (prev.status === 'ozlashtirildi') {
    return { nextSkills: skills, scheduleReviewDays: 7 };
  }

  const tasks = new Set(prev.unassistedTasks);
  if (unassisted) tasks.add(taskId);
  const taskArr = Array.from(tasks);
  let firstDemo = prev.firstDemonstratedDate;
  if (!firstDemo && taskArr.length >= 2) {
    firstDemo = today;
  }

  let status: SkillStatus = prev.status === 'boshlanmagan' ? 'mashq' : prev.status;
  let confirmedDate = prev.confirmedAtReviewDate;

  if (firstDemo && unassisted && taskArr.length >= 2 && daysBetween(firstDemo, today) >= 2) {
    status = 'ozlashtirildi';
    confirmedDate = today;
  }

  const nextRecord: SkillRecord = {
    status,
    unassistedTasks: taskArr,
    firstDemonstratedDate: firstDemo,
    ...(confirmedDate ? { confirmedAtReviewDate: confirmedDate } : {}),
  };

  return {
    nextSkills: { ...skills, [skillId]: nextRecord },
    scheduleReviewDays: status === 'ozlashtirildi' ? 7 : firstDemo ? 2 : 1,
  };
}

export function migrateProgress(raw: unknown, today = getIsoDate()): ProgressV3 {
  const base = createInitialProgress();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const obj = raw as Record<string, unknown>;

  const rawLessons =
    obj.lessons && typeof obj.lessons === 'object' && !Array.isArray(obj.lessons)
      ? (obj.lessons as Record<string, Record<string, unknown>>)
      : {};
  const lessons: Record<string, LessonProgress> = {};
  for (const [id, val] of Object.entries(rawLessons)) {
    if (!val || typeof val !== 'object') continue;
    lessons[id] = {
      completed: Boolean(val.completed),
      unassistedCompleted: Boolean(val.unassistedCompleted),
      attempts: typeof val.attempts === 'number' && val.attempts > 0 ? Math.floor(val.attempts) : 1,
      lastPracticedDate: typeof val.lastPracticedDate === 'string' ? val.lastPracticedDate : today,
      ...(typeof val.savedCode === 'string' ? { savedCode: val.savedCode } : {}),
    };
  }

  const rawGames =
    obj.games && typeof obj.games === 'object' && !Array.isArray(obj.games)
      ? (obj.games as Record<string, Record<string, Record<string, unknown>>>)
      : {};
  const games: Record<string, Record<string, GameLevelRecord>> = {};
  for (const [gId, lvls] of Object.entries(rawGames)) {
    if (!lvls || typeof lvls !== 'object') continue;
    const cleanLvls: Record<string, GameLevelRecord> = {};
    for (const [lvlId, rec] of Object.entries(lvls)) {
      if (!rec || typeof rec !== 'object') continue;
      cleanLvls[lvlId] = {
        solved: true,
        unassisted: typeof rec.unassisted === 'boolean' ? rec.unassisted : true,
        bestSteps: typeof rec.bestSteps === 'number' ? rec.bestSteps : 1,
        bestMs: typeof rec.bestMs === 'number' ? rec.bestMs : 1000,
      };
    }
    games[gId] = cleanLvls;
  }

  const rawSettings =
    obj.settings && typeof obj.settings === 'object' ? (obj.settings as Record<string, unknown>) : {};
  const localeRaw = rawSettings.locale;
  const locale: Locale = localeRaw === 'ru' || localeRaw === 'en' ? localeRaw : 'uz';
  const themeRaw = rawSettings.theme;
  const theme: ThemePreference =
    themeRaw === 'light' || themeRaw === 'dark' ? themeRaw : 'system';

  const rawSkills =
    obj.skills && typeof obj.skills === 'object' && !Array.isArray(obj.skills)
      ? (obj.skills as Record<string, SkillRecord>)
      : {};

  const rawCheckpoints =
    (obj.checkpoints && typeof obj.checkpoints === 'object' && !Array.isArray(obj.checkpoints)
      ? obj.checkpoints
      : obj.bosses && typeof obj.bosses === 'object' && !Array.isArray(obj.bosses)
        ? obj.bosses
        : {}) as Record<string, boolean>;

  const rawProjects =
    obj.projects && typeof obj.projects === 'object' && !Array.isArray(obj.projects)
      ? (obj.projects as Record<string, SavedProject>)
      : {};

  const merged: ProgressV3 = {
    version: 3,
    onboarded: typeof obj.onboarded === 'boolean' ? obj.onboarded : Object.keys(lessons).length > 0,
    profile: {
      name:
        obj.profile &&
        typeof obj.profile === 'object' &&
        typeof (obj.profile as Record<string, unknown>).name === 'string'
          ? String((obj.profile as Record<string, unknown>).name).slice(0, 40)
          : '',
    },
    placementStageOrder:
      typeof obj.placementStageOrder === 'number' && obj.placementStageOrder >= 1
        ? Math.min(10, Math.floor(obj.placementStageOrder))
        : 1,
    stats:
      obj.stats && typeof obj.stats === 'object'
        ? {
            stepperSteps: Number((obj.stats as Record<string, unknown>).stepperSteps ?? 0) || 0,
            correctPredicts: Number((obj.stats as Record<string, unknown>).correctPredicts ?? 0) || 0,
            reviewsDone: Number((obj.stats as Record<string, unknown>).reviewsDone ?? 0) || 0,
          }
        : base.stats,
    skills: rawSkills,
    lessons,
    games,
    checkpoints: rawCheckpoints,
    projects: rawProjects,
    badges: Array.isArray(obj.badges)
      ? obj.badges.filter(
          (b): b is string =>
            typeof b === 'string' &&
            !b.startsWith('xp-') &&
            !b.startsWith('seriya-') &&
            !b.startsWith('yulduz-') &&
            !b.startsWith('daraja-')
        )
      : [],
    reviewQueue: Array.isArray(obj.reviewQueue) ? (obj.reviewQueue as ReviewItem[]) : [],
    settings: {
      sound: Boolean(rawSettings.sound),
      reduceMotion: Boolean(rawSettings.reduceMotion),
      liteMode: Boolean(rawSettings.liteMode),
      dyslexiaMode: Boolean(rawSettings.dyslexiaMode),
      theme,
      locale,
    },
  };

  merged.badges = evaluateBadges(merged);
  return merged;
}

export function loadProgressFromStorage(): ProgressV3 {
  const today = getIsoDate();
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const rawV3 = window.localStorage.getItem(STORAGE_KEY_V3);
    if (rawV3) {
      return migrateProgress(JSON.parse(rawV3), today);
    }
    for (const legacyKey of LEGACY_KEYS) {
      const legacy = window.localStorage.getItem(legacyKey);
      if (legacy) {
        const migrated = migrateProgress(JSON.parse(legacy), today);
        window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(migrated));
        window.localStorage.removeItem(legacyKey);
        return migrated;
      }
    }
  } catch {
    // Ignore storage read errors in private browsing
  }
  return createInitialProgress();
}

export function saveProgressToStorage(state: ProgressV3): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
  void idbSet(STORAGE_KEY_V3, state).catch(() => {
    // IndexedDB optional fallback
  });
}

// --- Reactive Preact Signal Store ---

export const progress = signal<ProgressV3>(loadProgressFromStorage());

export const completedLessonCount = computed(
  () => Object.values(progress.value.lessons).filter((l) => l.completed).length
);

export const masteredSkillCount = computed(
  () => Object.values(progress.value.skills).filter((s) => s.status === 'ozlashtirildi').length
);

export async function hydrateProgressFromIdb(): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    const fromIdb = await idbGet<ProgressV3>(STORAGE_KEY_V3);
    if (fromIdb && fromIdb.version === 3) {
      const idbLessons = Object.keys(fromIdb.lessons ?? {}).length;
      const localLessons = Object.keys(progress.value.lessons ?? {}).length;
      if (idbLessons > localLessons) {
        progress.value = migrateProgress(fromIdb);
        window.localStorage.setItem(STORAGE_KEY_V3, JSON.stringify(progress.value));
      }
    }
  } catch {
    // Ignore IDB unavailable
  }
}

function commit(updater: (prev: ProgressV3) => ProgressV3): void {
  const nextRaw = updater(progress.value);
  const next: ProgressV3 = { ...nextRaw, badges: evaluateBadges(nextRaw) };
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

export function applyPlacementStage(stageOrder: number): void {
  const clamped = Math.max(1, Math.min(10, Math.floor(stageOrder)));
  commit((prev) => ({
    ...prev,
    onboarded: true,
    placementStageOrder: Math.max(prev.placementStageOrder, clamped),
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

export function recordLessonResult(
  lessonId: string,
  options?: { unassisted?: boolean; skillId?: string; savedCode?: string; today?: string }
): { skillStatus: SkillStatus } {
  const today = options?.today ?? getIsoDate();
  const unassisted = options?.unassisted ?? true;
  const skillId = options?.skillId ?? lessonId;
  let resultStatus: SkillStatus = 'mashq';

  commit((prev) => {
    const existing = prev.lessons[lessonId];
    const { nextSkills, scheduleReviewDays } = applySkillDemonstration(
      prev.skills,
      skillId,
      `lesson:${lessonId}`,
      unassisted,
      today
    );
    resultStatus = nextSkills[skillId]?.status ?? 'mashq';

    const existingReview = prev.reviewQueue.find((r) => r.id === lessonId);
    const wasReviewDue = Boolean(existingReview && existingReview.dueDate <= today);
    const nextQueue = [
      ...prev.reviewQueue.filter((r) => r.id !== lessonId),
      {
        id: lessonId,
        kind: 'lesson' as const,
        skillId,
        dueDate: addDays(today, scheduleReviewDays),
        intervalDays: scheduleReviewDays,
      },
    ];

    return {
      ...prev,
      stats: {
        ...prev.stats,
        reviewsDone: prev.stats.reviewsDone + (wasReviewDue ? 1 : 0),
      },
      skills: nextSkills,
      lessons: {
        ...prev.lessons,
        [lessonId]: {
          completed: true,
          unassistedCompleted: Boolean(existing?.unassistedCompleted) || unassisted,
          attempts: (existing?.attempts ?? 0) + 1,
          lastPracticedDate: today,
          ...(options?.savedCode !== undefined
            ? { savedCode: options.savedCode }
            : existing?.savedCode !== undefined
              ? { savedCode: existing.savedCode }
              : {}),
        },
      },
      reviewQueue: nextQueue,
    };
  });

  return { skillStatus: resultStatus };
}

export function recordGameSolve(
  gameId: string,
  puzzleId: string,
  steps: number,
  elapsedMs: number,
  options?: { unassisted?: boolean; skillId?: string; today?: string }
): void {
  const today = options?.today ?? getIsoDate();
  const unassisted = options?.unassisted ?? true;
  commit((prev) => {
    const prevGame = prev.games[gameId] ?? {};
    const prevPuzzle = prevGame[puzzleId];
    const nextSkills = options?.skillId
      ? applySkillDemonstration(
          prev.skills,
          options.skillId,
          `game:${gameId}:${puzzleId}`,
          unassisted,
          today
        ).nextSkills
      : prev.skills;

    return {
      ...prev,
      skills: nextSkills,
      games: {
        ...prev.games,
        [gameId]: {
          ...prevGame,
          [puzzleId]: {
            solved: true,
            unassisted: Boolean(prevPuzzle?.unassisted) || unassisted,
            bestSteps: prevPuzzle ? Math.min(prevPuzzle.bestSteps, steps) : steps,
            bestMs: prevPuzzle ? Math.min(prevPuzzle.bestMs, elapsedMs) : elapsedMs,
          },
        },
      },
    };
  });
}

export function saveUserProject(project: Omit<SavedProject, 'updatedDate'>, today = getIsoDate()): void {
  commit((prev) => ({
    ...prev,
    projects: {
      ...prev.projects,
      [project.id]: { ...project, updatedDate: today },
    },
  }));
}

export function recordStageCheckpointPass(stageId: string): void {
  commit((prev) => ({
    ...prev,
    checkpoints: {
      ...prev.checkpoints,
      [stageId]: true,
    },
  }));
}

export function updateSettings(patch: Partial<ProgressV3['settings']>): void {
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

export function devMutate(mutator: (prev: ProgressV3) => ProgressV3): void {
  commit(mutator);
}
