import test from 'node:test';
import assert from 'node:assert/strict';
import { isRapidGoalMet } from './engine';
import { getTezkorLevels } from './levels';

test('all 12 tezkor-bit levels have valid answers and goal check', () => {
  const levels = getTezkorLevels('2026-11-28');
  assert.equal(levels.length, 12);
  for (const lvl of levels) {
    assert.ok(lvl.questions.length >= 4);
    for (const q of lvl.questions) {
      assert.ok(q.correctIdx >= 0 && q.correctIdx < q.options.length);
    }
  }
  assert.equal(isRapidGoalMet(4, 3), true);
  assert.equal(isRapidGoalMet(2, 3), false);
});
