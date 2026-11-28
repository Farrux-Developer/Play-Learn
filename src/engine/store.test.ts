import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLevel,
  createInitialProgress,
  migrateProgress,
  touchActivityDate,
} from './store';

test('computeLevel computes level and remainder XP correctly', () => {
  assert.deepEqual(computeLevel(0), { level: 1, currentXp: 0, nextTarget: 120, pct: 0 });
  assert.deepEqual(computeLevel(135), { level: 2, currentXp: 15, nextTarget: 120, pct: 13 });
});

test('touchActivityDate increments consecutive days and preserves weekly freeze once', () => {
  let state = createInitialProgress('2026-11-20');
  state = touchActivityDate(state, '2026-11-20');
  assert.equal(state.streak.count, 1);

  state = touchActivityDate(state, '2026-11-21');
  assert.equal(state.streak.count, 2);

  // Missed 2026-11-22, returned 2026-11-23 -> freeze preserves streak
  state = touchActivityDate(state, '2026-11-23');
  assert.equal(state.streak.count, 3);
  assert.notEqual(state.streak.freezeUsedWeek, '');

  // Second gap in same week resets gently to 1
  state = touchActivityDate(state, '2026-11-25');
  assert.equal(state.streak.count, 1);
});

test('migrateProgress cleanly handles legacy payloads and strips unknown fields', () => {
  const migrated = migrateProgress(
    {
      xp: 150,
      legacyMood: 'happy',
      lessons: { 'qarshi-1': { completed: true, masteryScore: 90, attempts: 1, lastPracticedDate: '2026-11-27' } },
    },
    '2026-11-28'
  );
  assert.equal(migrated.version, 2);
  assert.equal(migrated.xp, 150);
  assert.equal(migrated.onboarded, true);
  assert.equal('legacyMood' in migrated, false);
  assert.ok(migrated.badges.includes('xp-100'));
  assert.ok(migrated.badges.includes('ilk-dars'));
});

test('evaluateBadges unlocks boss-ustasi and oyin-8 when criteria are met', () => {
  const state = createInitialProgress('2026-11-28');
  state.bosses = { samarqand: true };
  for (let i = 1; i <= 8; i++) {
    state.games[`game-${i}`] = { '1': { stars: 3, bestSteps: 5, bestMs: 1000 } };
  }
  const migrated = migrateProgress(state, '2026-11-28');
  assert.ok(migrated.badges.includes('boss-ustasi'));
  assert.ok(migrated.badges.includes('oyin-8'));
});
