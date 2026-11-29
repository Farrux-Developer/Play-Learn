import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  applySkillDemonstration,
  createInitialProgress,
  migrateProgress,
} from './store';

test('skill mastery requires 2 distinct unassisted tasks AND spaced confirmation >= 2 days later', () => {
  let skills = createInitialProgress().skills;
  const day0 = '2026-11-01';

  // 1st unassisted demonstration -> still practicing
  const r1 = applySkillDemonstration(skills, 'sikl-for', 'lesson:xiva-6', true, day0);
  skills = r1.nextSkills;
  assert.equal(skills['sikl-for']?.status, 'mashq');
  assert.equal(skills['sikl-for']?.firstDemonstratedDate, '');

  // 2nd distinct unassisted demonstration on day 0 -> ready for review confirmation, still mashq
  const r2 = applySkillDemonstration(skills, 'sikl-for', 'game:robot-labirint:5', true, day0);
  skills = r2.nextSkills;
  assert.equal(skills['sikl-for']?.status, 'mashq');
  assert.equal(skills['sikl-for']?.firstDemonstratedDate, day0);
  assert.equal(r2.scheduleReviewDays, 2);

  // Confirming only 1 day later does NOT promote to ozlashtirildi
  const rTooEarly = applySkillDemonstration(skills, 'sikl-for', 'review:1', true, addDays(day0, 1));
  skills = rTooEarly.nextSkills;
  assert.equal(skills['sikl-for']?.status, 'mashq');

  // Confirming >= 2 days later promotes to ozlashtirildi
  const rConfirmed = applySkillDemonstration(skills, 'sikl-for', 'review:2', true, addDays(day0, 2));
  skills = rConfirmed.nextSkills;
  assert.equal(skills['sikl-for']?.status, 'ozlashtirildi');
});

test('assisted solutions do not grant unassisted mastery count', () => {
  let skills = createInitialProgress().skills;
  const r1 = applySkillDemonstration(skills, 'shart-if', 'lesson:buxoro-4', false, '2026-11-01');
  skills = r1.nextSkills;
  assert.equal(skills['shart-if']?.status, 'mashq');
  assert.equal(skills['shart-if']?.unassistedTasks.length, 0);
});

test('migrateProgress strips legacy xp, streak, stars, and point badges cleanly', () => {
  const migrated = migrateProgress(
    {
      xp: 350,
      streak: { count: 9, lastActiveDate: '2026-11-28', freezeUsedWeek: '2026-W48' },
      badges: ['ilk-dars', 'xp-100', 'seriya-3', 'yulduz-15', 'daraja-3'],
      lessons: { 'samarqand-1': { completed: true, masteryScore: 95, attempts: 1, lastPracticedDate: '2026-11-27' } },
      games: { 'robot-labirint': { '1': { stars: 3, bestSteps: 3, bestMs: 1200 } } },
    },
    '2026-11-29'
  );
  assert.equal(migrated.version, 3);
  assert.equal('xp' in migrated, false);
  assert.equal('streak' in migrated, false);
  assert.equal(migrated.onboarded, true);
  assert.equal(migrated.lessons['samarqand-1']?.completed, true);
  assert.equal(migrated.games['robot-labirint']?.['1']?.solved, true);
  assert.equal('stars' in (migrated.games['robot-labirint']?.['1'] ?? {}), false);
  assert.ok(!migrated.badges.includes('xp-100'));
  assert.ok(!migrated.badges.includes('daraja-3'));
  assert.ok(migrated.badges.includes('ilk-dars'));
});
