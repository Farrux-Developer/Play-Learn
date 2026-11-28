import test from 'node:test';
import assert from 'node:assert/strict';
import { runRobotProgram } from './engine';
import { getRobotLevels } from './levels';

test('all 15 Robot labirint levels solve cleanly with reference solutions', () => {
  const levels = getRobotLevels('2026-11-28');
  assert.equal(levels.length, 15);
  for (const level of levels) {
    const res = runRobotProgram(level, level.referenceCode);
    assert.equal(res.solved, true, `Level ${level.id} failed: ${res.error ?? 'unknown'}`);
    assert.equal(res.crashed, false);
    assert.equal(res.collectedCoins, res.totalCoins);
    assert.equal(res.stars, 3, `Expected 3 stars on par for level ${level.id}`);
  }
});

test('robot detects wall collision cleanly', () => {
  const levels = getRobotLevels('2026-11-28');
  const lvl2 = levels[1]!;
  const res = runRobotProgram(lvl2, 'yur()\nyur()\nyur()\nyur()');
  assert.equal(res.solved, false);
  assert.equal(res.crashed, true);
  assert.match(res.error ?? '', /devor|cheti/i);
});
